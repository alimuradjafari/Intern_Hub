import {
  registerAccount,
} from "../services/auth.service.js";

export async function register(
  req,
  res,
  next,
) {
  try {
    const account = await registerAccount(
      req.validated,
    );

    // Generic response outside development
    if (
      process.env.NODE_ENV !== "development"
    ) {
      return res.status(200).json({
        message:
          "Registration request processed.",
      });
    }

    // Duplicate email during development
    if (!account) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    // Successful registration
    return res.status(201).json({
      success: true,
      account,
    });
  } catch (error) {
    next(error);
  }
}