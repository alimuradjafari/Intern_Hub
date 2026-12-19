import assert from "node:assert/strict";
import test from "node:test";

import {
  accountStatus,
  canonicalRole,
  toAccount,
} from "../src/utils/account.js";

import {
  loginSchema,
  registerSchema,
} from "../src/validators/auth.validator.js";

test("maps frontend roles to the shared contract", () => {
  assert.equal(canonicalRole("student"), "STUDENT");
  assert.equal(canonicalRole("organisation"), "COMPANY");
  assert.equal(canonicalRole("admin"), "MANAGEMENT");
  assert.equal(canonicalRole("unknown"), null);
});

test("requires company verification for active access", () => {
  assert.equal(
    accountStatus("organisation", { verified: false }),
    "pending",
  );
  assert.equal(
    accountStatus("organisation", { verified: true }),
    "active",
  );
});

test("maps canonical company fields to the API account", () => {
  const account = toAccount("organisation", {
    id: "507f1f77bcf86cd799439011",
    contact_email: "company@example.test",
    password_hash: "hash",
    verified: true,
    last_login_at: null,
  });

  assert.deepEqual(account, {
    id: "507f1f77bcf86cd799439011",
    email: "company@example.test",
    passwordHash: "hash",
    role: "organisation",
    canonicalRole: "COMPANY",
    status: "active",
    lastLogin: null,
  });
});

test("validates role-specific registration fields", () => {
  const common = {
    email: "person@example.test",
    password: "correct horse battery staple",
    acceptTerms: true,
  };

  assert.equal(
    registerSchema.safeParse({
      ...common,
      role: "student",
      firstName: "Test",
      lastName: "Student",
    }).success,
    true,
  );

  assert.equal(
    registerSchema.safeParse({
      ...common,
      role: "organisation",
    }).success,
    false,
  );
});

test("accepts explicit portal selection during login", () => {
  assert.equal(
    loginSchema.safeParse({
      email: "admin@example.test",
      password: "correct horse battery staple",
      role: "admin",
    }).success,
    true,
  );
});
