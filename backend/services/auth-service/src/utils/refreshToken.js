import {
  randomBytes,
  createHash,
} from "node:crypto";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function hashRefreshToken(token) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

export function createRefreshToken() {
  const token = randomBytes(32).toString("base64url");

  return {
    token,

    tokenHash: hashRefreshToken(token),

    expiresAt: new Date(
      Date.now() + SESSION_TTL_MS
    ),
  };
}