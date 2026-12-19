import { z } from "zod";

const text = (max) =>
  z.string().trim().min(1).max(max);

const name = text(80)
  .min(2)
  .regex(/^[^\p{Cc}<>]+$/u);

const record = z.strictObject({
  title: text(120),
  detail: text(500),
});

export const profileSchema = z.strictObject({
  firstName: name,

  lastName: name,

  phone: z.string().trim().max(35),

  summary: z.string().trim().max(2000),

  location: z.string().trim().max(120),

  skills: z
    .array(text(50))
    .max(50)
    .refine(
      (skills) =>
        new Set(
          skills.map((skill) => skill.toLowerCase()),
        ).size === skills.length,

      "Remove duplicate skills.",
    ),

  education: z.array(record).max(20),

  experience: z.array(record).max(30),

  revision: z.number().int().nonnegative(),
});

export const objectIdSchema = z
  .string()
  .regex(/^[a-f0-9]{24}$/i);

export const idSchema = z
  .string()
  .regex(/^[a-zA-Z0-9_-]{1,64}$/);

export const applicationSchema = z.strictObject({
  note: z.string().trim().max(1500),

  shareCV: z.boolean(),
});

export const ticketSchema = z.strictObject({
  message: text(1500),
});

export const taskSchema = z.strictObject({
  note: text(1500),
});

export const roleSchema = z.strictObject({
  id: objectIdSchema,

  title: text(120),

  company: text(120),

  location: text(80),

  workType: z.enum([
    "Remote",
    "Hybrid",
    "On-site",
  ]),

  skills: z.array(text(50)).min(1).max(20),

  weeks: z.number().int().min(1).max(104),

  logoColor: z
    .string()
    .regex(/^#[a-f0-9]{6}$/i)
    .default("#2448d8"),

  description: text(2000),

  deadline: z.iso.datetime(),

  published: z.boolean().default(true),
});
