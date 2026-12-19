import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email());

const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Password exceeds the 72-byte limit.",
  );

export const registerSchema = z
  .strictObject({
    email,
    password,
    role: z.enum(["student", "organisation"]),
    firstName: z.string().trim().min(2).max(80).optional(),
    lastName: z.string().trim().min(2).max(80).optional(),
    organisationName: z
      .string()
      .trim()
      .min(2)
      .max(120)
      .optional(),
    registrationNumber: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .optional(),
    acceptTerms: z.literal(true, {
      error: "You must accept the terms.",
    }),
  })
  .superRefine((value, context) => {
    const required =
      value.role === "student"
        ? ["firstName", "lastName"]
        : ["organisationName", "registrationNumber"];

    for (const field of required) {
      if (!value[field]) {
        context.addIssue({
          code: "custom",
          path: [field],
          message: `${field} is required.`,
        });
      }
    }
  });

export const loginSchema = z.strictObject({
  email,
  password,
  role: z.enum(["student", "organisation", "admin"]),
});
