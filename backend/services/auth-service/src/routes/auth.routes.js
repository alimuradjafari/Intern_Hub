import "dotenv/config";

import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import cors from "cors";
import cookieParser from "cookie-parser";

import {
  validate,
} from "../middleware/validate.js";

import {
  authenticate,
  authorize,
} from "../middleware/auth.middleware.js";

import {
  registerSchema,
  loginSchema,
} from "../validators/auth.validator.js";

import {
  register,
  login,
  refresh,
  logout,
} from "../controllers/auth.controller.js";

const router = Router();

const {
  COOKIE_SECRET,
  WEB_ORIGIN,
} = process.env;

if (
  !/^[a-f0-9]{64}$/i.test(COOKIE_SECRET ?? "") ||
  COOKIE_SECRET === process.env.JWT_ACCESS_SECRET ||
  !WEB_ORIGIN
) {
  throw new Error(
    "Set WEB_ORIGIN and a separate 64-hex COOKIE_SECRET"
  );
}

// Configure CORS

router.use(
  cors({
    origin: WEB_ORIGIN,
    credentials: true,
  })
);

// Read signed cookies

router.use(
  cookieParser(COOKIE_SECRET)
);

// Validate request origin and content type

router.use((req, res, next) => {
  if (req.method !== "POST") {
    return next();
  }

  const origin = req.get("Origin");

  if (
    origin !== undefined &&
    origin !== WEB_ORIGIN
  ) {
    return res.sendStatus(403);
  }

  if (!req.is("application/json")) {
    return res.sendStatus(415);
  }

  res.set("Cache-Control", "no-store");

  next();
});

// Login rate limiter

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 10,

  skipSuccessfulRequests: true,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many attempts. Try again later.",
  },
});

// Register

router.post(
  "/register",
  validate(registerSchema),
  register
);

// Login

router.post(
  "/login",
  loginLimit,
  validate(loginSchema),
  login
);

// Refresh access token

router.post(
  "/refresh",
  rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
  }),
  refresh
);

// Logout

router.post(
  "/logout",
  logout
);

// Current account

router.get(
  "/me",
  authenticate,
  (req, res) => {
    res.set("Cache-Control", "no-store");

    res.json({
      success: true,
      account: req.user,
    });
  }
);

// Administrator access

router.get(
  "/admin/check",
  authenticate,
  authorize("admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Administrator access confirmed.",
    });
  }
);

export default router;