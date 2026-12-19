import { ObjectId } from "mongodb";

import { files } from "./db.js";
import { fail } from "./security.js";

export async function matchStudentCv(studentId, consent) {
  if (consent !== true) {
    fail(400, "Student consent is required for AI processing.");
  }

  const { AI_AGENT_URL, AI_SERVICE_KEY } = process.env;

  if (!AI_AGENT_URL || !AI_SERVICE_KEY) {
    fail(503, "AI matching service is not configured.");
  }

  const cv = await files.findOne({
    student_id: ObjectId.createFromHexString(studentId),
    slot: "cv",
  });

  if (!cv) fail(404, "Upload a CV first.");
  if (cv.mime_type !== "application/octet-stream" || !/\.pdf$/i.test(cv.original_filename)) {
    fail(415, "AI matching currently supports PDF CVs only.");
  }

  const form = new FormData();
  form.set("student_id", studentId);
  form.set("consent", "true");
  form.set(
    "file",
    new Blob([Buffer.from(cv.data.buffer)], {
      type: "application/pdf",
    }),
    cv.original_filename,
  );

  let response;

  try {
    response = await fetch(
      `${AI_AGENT_URL.replace(/\/$/, "")}/api/v1/student/match-pdf`,
      {
        method: "POST",
        headers: { "X-Service-Key": AI_SERVICE_KEY },
        body: form,
        signal: AbortSignal.timeout(45000),
      },
    );
  } catch {
    fail(503, "AI matching service is unavailable.");
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = body?.detail;
    const message =
      typeof detail === "string"
        ? detail
        : detail?.errors?.join(" ");

    fail(response.status, message || "AI matching failed.");
  }

  return body;
}
