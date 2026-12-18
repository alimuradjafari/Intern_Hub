import {
  registerAccount,
  loginAccount,
  refreshSession,
  logoutSession,
} from "../services/auth.service.js";

const cookieName = "ih_refresh";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV !== "development",
  sameSite: "strict",
  path: "/api/auth",
};

// Register

export async function register(req, res, next) {
  try {
    const account = await registerAccount(
      req.validated
    );

    if (process.env.NODE_ENV !== "development") {
      return res.status(200).json({
        message: "Registration request processed.",
      });
    }

    if (!account) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    return res.status(201).json({
      success: true,
      account,
    });
  } catch (error) {
    next(error);
  }
}

// Send authentication response

function sendSession(res, result) {
  res.set("Cache-Control", "no-store");

  res.cookie(cookieName, result.cookieValue, {
    ...cookieOptions,
    signed: true,
    expires: result.expiresAt,
  });

  return res.status(200).json({
    success: true,
    accessToken: result.accessToken,
    account: result.account,
  });
}

// Read signed refresh cookie

function readCookie(req) {
  const value = req.signedCookies[cookieName];

  if (typeof value !== "string") {
    return null;
  }

  const match =
    /^([a-f0-9]{24})\.(student|organisation|admin)\.([A-Za-z0-9_-]{43})$/.exec(
      value
    );

  if (!match) {
    return null;
  }

  return {
    id: match[1],
    role: match[2],
    token: match[3],
  };
}

// Login

export async function login(req, res, next) {
  try {
    const result = await loginAccount(
      req.validated
    );

    if (!result) {
      return res.status(401).json({
        success: false,
        message: "Unable to sign in with these details.",
      });
    }

    return sendSession(res, result);
  } catch (error) {
    next(error);
  }
}

// Refresh access token

export async function refresh(req, res, next) {
  try {
    const cookie = readCookie(req);

    const result =
      cookie && (await refreshSession(cookie));

    if (!result) {
      res.clearCookie(
        cookieName,
        cookieOptions
      );

      return res.status(401).json({
        success: false,
        message: "Please sign in again.",
      });
    }

    return sendSession(res, result);
  } catch (error) {
    next(error);
  }
}

// Logout

export async function logout(req, res, next) {
  try {
    const cookie = readCookie(req);

    if (cookie) {
      await logoutSession(cookie.id);
    }

    res.clearCookie(
      cookieName,
      cookieOptions
    );

    return res.sendStatus(204);
  } catch (error) {
    next(error);
  }
}