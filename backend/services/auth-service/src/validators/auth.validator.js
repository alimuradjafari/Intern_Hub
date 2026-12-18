import { z } from "zod";

export const registerSchema = z.strictObject({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .pipe(z.email()),

  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .refine(
      (value) => Buffer.byteLength(value, "utf8") <= 72,
      "Password exceeds the 72-byte limit."
    ),

  role: z.enum(["student", "organisation"]),

  acceptTerms: z.literal(true, {
    error: "You must accept the terms.",
  }),
});

export const loginSchema = registerSchema
  .pick({
    email: true,
    password: true,
  })
  .extend({
    role: z.enum([
      "student",
      "organisation",
      "admin",
    ]),
  });