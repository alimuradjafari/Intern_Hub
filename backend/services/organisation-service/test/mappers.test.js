import assert from "node:assert/strict";
import test from "node:test";
import { ObjectId } from "mongodb";

import {
  apiToApplication,
  applicationToPerson,
  jobToApi,
} from "../src/mappers.js";

test("maps published internships to the existing portal", () => {
  const job = jobToApi({
    _id: new ObjectId(),
    title: "Developer Intern",
    status: "OPEN",
    required_skills: ["React", "Node.js"],
    internship_mode: "Onsite",
  });

  assert.equal(job.status, "Published");
  assert.equal(job.mode, "On-site");
  assert.equal(job.skills, "React, Node.js");
});

test("keeps recommendation and application stages distinct", () => {
  const recommendation = applicationToPerson(
    {
      _id: new ObjectId(),
      job_id: new ObjectId(),
      status: "MATCHED",
      match_score: 87,
    },
    { first_name: "Test", last_name: "Student" },
    null,
  );

  assert.equal(recommendation.status, "In review");
  assert.equal(apiToApplication.Submitted, "APPLIED");
});
