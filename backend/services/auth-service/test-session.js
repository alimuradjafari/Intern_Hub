import assert from "node:assert/strict";
import mongoose from "mongoose";

import Session from "./src/models/session.model.js";

import {
  createRefreshToken,
  hashRefreshToken,
} from "./src/utils/refreshToken.js";

// Test 1 — Generate refresh token

const {
  token,
  tokenHash,
  expiresAt,
} = createRefreshToken();

assert.ok(token);

console.log("PASS refresh token generated");

// Test 2 — Verify token uniqueness

const secondToken = createRefreshToken();

assert.notEqual(token, secondToken.token);

console.log("PASS unique tokens");

// Test 3 — Verify hashing

assert.equal(
  hashRefreshToken(token),
  tokenHash
);

console.log("PASS token hashing");

// Test 4 — Create session

const session = new Session({
  accountId: new mongoose.Types.ObjectId(),
  tokenHash,
  expiresAt,
});

await session.validate();

console.log("PASS session validation");

// Test 5 — Check session status

assert.equal(session.revokedAt, null);

console.log("PASS active session");

// Test 6 — Check expiration

assert.ok(session.expiresAt > new Date());

console.log("PASS session expiration");

// Test 7 — Check hidden token hash

assert.equal(
  "tokenHash" in session.toJSON(),
  false
);

console.log("PASS hidden token hash");

// Test 8 — Check TTL index configuration

assert.ok(
  Session.schema.indexes().some(
    ([fields, options]) =>
      fields.expiresAt === 1 &&
      options.expireAfterSeconds === 0
  )
);

console.log("PASS TTL index configuration");

console.log("\nAll session tests passed.");