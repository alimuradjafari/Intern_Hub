import authRepository from "../repositories/auth.repository.js";

import sessions from "../repositories/session.repository.js";

import {
  verifyAccessToken,
} from "../utils/token.js";

function unauthorized(res) {
  res.set("WWW-Authenticate", "Bearer");

  return res.status(401).json({
    success: false,
    message: "Please sign in again.",
  });
}

export async function authenticate(req, res, next) {
  const header = req.get("Authorization") ?? "";

  const token =
    /^Bearer ([^\s]+)$/i.exec(header)?.[1];

  if (!token) {
    return unauthorized(res);
  }

  let payload;

  try {
    payload = verifyAccessToken(token);
  } catch {
    return unauthorized(res);
  }

  try {
    const activeSession = await sessions.isActive(
      payload.sid,
      payload.sub,
      authRepository.accountType(payload.role),
    );

    if (!activeSession) {
      return unauthorized(res);
    }

    const account = await authRepository.findById(
      payload.sub,
      payload.role,
    );

    if (
      !account ||
      account.status !== "active" ||
      account.role !== payload.role
    ) {
      return unauthorized(res);
    }

    req.user = {
      id: account.id,
      email: account.email,
      role: account.role,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return unauthorized(res);
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    next();
  };
}
