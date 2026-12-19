import { z } from "zod";

const job = z.looseObject({
  id: z.union([z.string(), z.number()]),
  title: z.string().trim().min(1).max(120),
  department: z.string().trim().max(120),
  deadline: z.string().trim().max(20),
  skills: z.string().trim().max(1000),
  status: z.enum(["Draft", "Published", "Closed"]),
  duration: z.string().trim().max(80),
  mode: z.enum(["Hybrid", "Remote", "On-site"]),
  location: z.string().trim().max(120),
  description: z.string().trim().max(3000),
});

const person = z.looseObject({
  id: z.string().regex(/^[a-f0-9]{24}$/i),
  status: z.enum([
    "Submitted",
    "In review",
    "Shortlisted",
    "Interview",
    "Selected",
    "Rejected",
  ]),
  interview: z.string().max(80).optional(),
  notes: z.string().max(2000).optional(),
});

const intern = z.looseObject({
  id: z.string().regex(/^[a-f0-9]{24}$/i),
  mentor: z.string().trim().max(120),
  progress: z.coerce.number().min(0).max(100),
  feedback: z.string().trim().max(3000).optional(),
});

const task = z.looseObject({
  id: z.union([z.string(), z.number()]),
  owner: z.string().regex(/^[a-f0-9]{24}$/i),
  title: z.string().trim().min(1).max(200),
  due: z.string().trim().max(30),
  status: z.string().trim().max(40),
  note: z.string().trim().max(3000).optional(),
  feedback: z.string().trim().max(3000).optional(),
});

export const statePatchSchema = z
  .strictObject({
    jobs: z.array(job).max(200).optional(),
    people: z.array(person).max(500).optional(),
    interns: z.array(intern).max(500).optional(),
    tasks: z.array(task).max(2000).optional(),
    team: z
      .array(
        z.strictObject({
          name: z.string().trim().min(1).max(120),
          role: z.enum(["Mentor", "Recruiter", "Manager"]),
        }),
      )
      .max(100)
      .optional(),
    company: z
      .strictObject({
        name: z.string().trim().min(2).max(120),
        industry: z.string().trim().max(120),
        size: z.string().trim().max(80),
        city: z.string().trim().max(120),
        website: z.string().trim().max(300),
        email: z.string().trim().email().max(254),
        about: z.string().trim().max(3000),
      })
      .optional(),
  })
  .refine((patch) => Object.keys(patch).length === 1, {
    message: "Submit one organisation state change at a time.",
  });
