import express from "express";

import cors from "cors";

import { rateLimit } from "express-rate-limit";

import { ZodError } from "zod";

import { studentOnly } from "./security.js";

import repo from "./repository.js";

import {
  idSchema,
  objectIdSchema,
  profileSchema,
  applicationSchema,
  ticketSchema,
  taskSchema,
} from "./validation.js";

import {
  upload,
  download,
  remove,
} from "./documents.js";

import { rank } from "./matches.js";
import { matchStudentCv } from "./ai.js";

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
  cors({
    origin:
      process.env.WEB_ORIGIN ||
      "http://localhost:5173",
  }),
);

app.get("/health", (req, res) => {
  res.json({
    service: "student-service",
    ok: true,
  });
});

const router = express.Router();

app.use("/api/student", router);

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");

  next();
});

router.use(
  rateLimit({
    windowMs: 60000,
    limit: 180,
  }),

  studentOnly,

  express.json({
    limit: "80kb",
  }),
);

// Load portal data

router.get("/", async (req, res) => {
  const data = await repo.overview(req.student);

  data.roles = await rank(
    data.profile.skills,
    data.roles,
  );

  res.json(data);
});

// Reusable mutation handler

const change = (operation) => async (req, res) => {
  const id =
    req.params.id && objectIdSchema.parse(req.params.id);

  await operation(req.student.id, id, req);

  res.sendStatus(204);
};

// Profile

router.put(
  "/profile",

  change((owner, _, req) =>
    repo.saveProfile(
      owner,
      profileSchema.parse(req.body),
    ),
  ),
);

// Saved internships

router.put(
  "/saved/:id",

  change((owner, id) =>
    repo.bookmark(owner, id, true),
  ),
);

router.delete(
  "/saved/:id",

  change((owner, id) =>
    repo.bookmark(owner, id, false),
  ),
);

// Applications

router.post(
  "/applications/:id",

  change((_, id, req) =>
    repo.apply(
      req.student,
      id,
      applicationSchema.parse(req.body),
    ),
  ),
);

router.delete(
  "/applications/:id",

  change((owner, id) => repo.withdraw(owner, id)),
);

// Workspace

router.post(
  "/workspace/:id/tasks/:task",

  change((owner, id, req) =>
    repo.submit(
      owner,
      id,

      idSchema.parse(req.params.task),

      taskSchema.parse(req.body).note,
    ),
  ),
);

// Support

router.post(
  "/tickets",

  rateLimit({
    limit: 10,
    windowMs: 60000,
  }),

  change((owner, _, req) =>
    repo.ticket(
      owner,
      ticketSchema.parse(req.body).message,
    ),
  ),
);

router.post(
  "/tickets/:id/close",

  change((owner, id) => repo.close(owner, id)),
);

// Notifications

router.put(
  "/notifications/read",

  change((owner) => repo.read(owner)),
);

// Documents

router.put(
  "/files/:slot",

  rateLimit({
    limit: 15,
    windowMs: 60000,
  }),

  express.raw({
    type: "application/octet-stream",
    limit: "5mb",
    inflate: false,
  }),

  upload,
);

router.get("/files/:slot", download);

router.delete("/files/:slot", remove);

// Consent-gated AI matching

router.post(
  "/ai/match-cv",
  rateLimit({ limit: 5, windowMs: 60000 }),
  async (req, res) => {
    const result = await matchStudentCv(
      req.student.id,
      req.body?.consent,
    );

    res.json(result);
  },
);

// Error handling

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof ZodError) {
    const issue = error.issues[0];

    return res.status(400).json({
      message:
        issue.path.join(".") + " " + issue.message,
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      message: "This record already exists.",
    });
  }

  if (error.status === 413) {
    return res.status(413).json({
      message: "Maximum upload size is 5 MB.",
    });
  }

  if (error.httpStatus) {
    return res.status(error.httpStatus).json({
      message: error.message,
    });
  }

  if (error.status === 400) {
    return res.status(400).json({
      message: "Invalid request.",
    });
  }

  console.error(
    "Student service error:",
    error.name,
    error.code,
  );

  res.status(500).json({
    message: "Internal server error.",
  });
});

export default app;
