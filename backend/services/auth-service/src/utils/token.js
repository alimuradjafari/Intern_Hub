import { randomUUID } from "node:crypto";
import "dotenv/config";
import jwt from "jsonwebtoken";

const secret = process.env.JWT_ACCESS_SECRET;

if (!/^[a-f0-9]{64}$/i.test(secret ?? "")) {
  throw new Error(
    "JWT_ACCESS_SECRET must be a 64-character hex key"
  );
}

const key = Buffer.from(secret, "hex");

const issuer = "internhub-auth";
const audience = "internhub-api";

export function signAccessToken(account, sessionId) {
  return jwt.sign(
    {
      role: account.role,
      sid: sessionId,
    },
    key,
    {
      algorithm: "HS256",
      jwtid: randomUUID(),
      subject: account.id,
      issuer,
      audience,
      expiresIn: "15m",
    }
  );
}

export function verifyAccessToken(token) {
  const payload = jwt.verify(token, key, {
    algorithms: ["HS256"],
    issuer,
    audience,
  });

  if (
    typeof payload.sid !== "string" ||
    !/^[a-f0-9]{24}$/i.test(payload.sid) ||
    typeof payload.sub !== "string" ||
    !/^[a-f0-9]{24}$/i.test(payload.sub) ||
    !Number.isInteger(payload.exp)
  ) {
    throw new Error("Invalid access token");
  }

  return payload;
}