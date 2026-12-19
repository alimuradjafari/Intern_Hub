import assert from "node:assert/strict";
import test from "node:test";

import { ObjectId } from "mongodb";

import {
  applicationDto,
  durationWeeks,
  profileDto,
  roleDto,
} from "../src/repository.js";

test("normalizes canonical internship durations", () => {
  assert.equal(durationWeeks("8 Weeks"), 8);
  assert.equal(durationWeeks("3 Months"), 12);
  assert.equal(durationWeeks("1 Year"), 52);
});

test("maps canonical student and resume fields", () => {
  const profile = profileDto(
    {
      first_name: "Test",
      last_name: "Student",
      email: "student@example.test",
      created_at: new Date("2026-01-01"),
    },
    {
      phone_number: "",
      skills: ["React"],
      education: "BS Computer Science",
      institute: "Example University",
    },
    [],
  );

  assert.equal(profile.firstName, "Test");
  assert.equal(profile.education[0].title, "BS Computer Science");
  assert.deepEqual(profile.skills, ["React"]);
});

test("maps canonical internship fields to the existing UI", () => {
  const id = new ObjectId();
  const companyId = new ObjectId();
  const role = roleDto(
    {
      _id: id,
      company_id: companyId,
      title: "Software Intern",
      duration: "3 Months",
      internship_mode: "Onsite",
      required_skills: ["Node.js"],
      status: "OPEN",
    },
    {
      company_name: "Example Company",
      location: "Islamabad",
    },
  );

  assert.equal(role._id, id.toString());
  assert.equal(role.company, "Example Company");
  assert.equal(role.workType, "On-site");
  assert.equal(role.weeks, 12);
});

test("keeps AI recommendations distinct from explicit applications", () => {
  const record = {
    _id: new ObjectId(),
    student_id: new ObjectId(),
    job_id: new ObjectId(),
    status: "APPLIED",
    created_at: new Date(),
    tasks: [],
  };

  const application = applicationDto(record, null, null);
  assert.equal(application.status, "Submitted");
});
