import { z } from "zod";
export const decisionSchema = z.object({ status: z.string().trim().min(1).max(30), notes: z.string().trim().max(2000).optional().default("") });
export const settingsSchema = z.record(z.string(), z.union([z.string().max(300), z.number(), z.boolean()]));
