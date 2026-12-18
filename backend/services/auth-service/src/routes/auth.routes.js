import { Router } from "express";

import {
  validate,
} from "../middleware/validate.js";

import {
  registerSchema,
} from "../validators/auth.validator.js";

import {
  register,
} from "../controllers/auth.controller.js";

const router = Router();

// Register a student or organisation
router.post(
  "/register",
  validate(registerSchema),
  register,
);

export default router;  