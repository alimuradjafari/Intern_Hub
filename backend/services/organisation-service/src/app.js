import express from "express";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import { ZodError } from "zod";

import repo from "./repository.js";
import { organisationOnly } from "./security.js";
import { statePatchSchema } from "./validation.js";

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
  cors({
    origin: process.env.WEB_ORIGIN || "http://localhost:5173",
  }),
);

app.get("/health", (_req, res) => {
  res.json({ service: "organisation-service", ok: true });
});

app.get(
  "/api/public/internships",
  rateLimit({ windowMs: 60000, limit: 120 }),
  async (_req, res) => {
    res.set("Cache-Control", "public, max-age=30");
    res.json(await repo.publicInternships());
  },
);

const router = express.Router();
app.use("/api/organisation", router);

router.use(
  rateLimit({ windowMs: 60000, limit: 180 }),
  organisationOnly,
  express.json({ limit: "200kb" }),
);

router.get("/", async (req, res) => {
  res.json(await repo.overview(req.organisation.id));
});

router.patch("/state", async (req, res) => {
  const patch = statePatchSchema.parse(req.body);
  res.json(await repo.updateState(req.organisation.id, patch));
});

router.post("/internships/:id/match", async (req, res) => {
  const { AI_AGENT_URL, AI_SERVICE_KEY } = process.env;
  if (!AI_AGENT_URL || !AI_SERVICE_KEY) {
    return res.status(503).json({ message: "AI service is not configured." });
  }

  const form = new FormData();
  form.set("company_id", req.organisation.id);

  const response = await fetch(
    `${AI_AGENT_URL.replace(/\/$/, "")}/api/v1/company/match-internship/${req.params.id}`,
    {
      method: "POST",
      headers: { "X-Service-Key": AI_SERVICE_KEY },
      body: form,
      signal: AbortSignal.timeout(45000),
    },
  );

  const body = await response.json().catch(() => null);
  res.status(response.status).json(body ?? { message: "AI matching failed." });
});

app.use((error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: error.issues[0]?.message ?? "Invalid request.",
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: "This record already exists." });
  }

  console.error("Organisation service error:", error.name, error.code);
  return res.status(error.httpStatus ?? 500).json({
    message: error.httpStatus ? error.message : "Internal server error.",
  });
});

export default app;
