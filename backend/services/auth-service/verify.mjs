import { randomBytes } from "node:crypto";
import { once } from "node:events";
import assert from "node:assert/strict";

import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

import Account from "./src/models/account.model.js";

// Temporary test configuration

const key = randomBytes(32);

process.env.JWT_ACCESS_SECRET = key.toString("hex");
process.env.NODE_ENV = "development";

process.env.COOKIE_SECRET = randomBytes(32).toString("hex");

process.env.WEB_ORIGIN = "http://localhost:5173";

const { default: sessions } =
  await import("./src/repositories/session.repository.js");

const owners = new Map();

sessions.create = async (accountId, { expiresAt }) => {
  const id = randomBytes(12).toString("hex");

  owners.set(id, accountId);

  return {
    id,
    expiresAt,
  };
};

sessions.isActive = async (id, accountId) => {
  return owners.get(id) === accountId;
};

const { default: app } = await import("./src/app.js");

const records = new Map();

// Simulate database insertion

Account.collection.insertOne = async (doc) => {
  if (records.has(doc.email)) {
    throw Object.assign(new Error("duplicate"), {
      code: 11000,
      keyPattern: {
        email: 1,
      },
    });
  }

  records.set(doc.email, doc);

  return {
    acknowledged: true,
    insertedId: doc._id,
  };
};

// Simulate database search

const find = (query) =>
  [...records.values()].find((row) =>
    Object.keys(query).every((key) => String(row[key]) === String(query[key])),
  );

function project(doc, options) {
  if (!doc) {
    return null;
  }

  const copy = { ...doc };

  if (options.projection?.passwordHash === 0) {
    delete copy.passwordHash;
  }

  return copy;
}

Account.collection.findOne = async (query, options) => {
  return project(find(query), options);
};

// Simulate database update

Account.collection.findOneAndUpdate = async (query, patch, options) => {
  const doc = find(query);

  assert.equal(options.returnDocument, "after");

  if (!doc) {
    return null;
  }

  Object.assign(doc, patch.$set);

  return project(doc, options);
};

// Start temporary test server

const server = app.listen(0, "127.0.0.1");

await once(server, "listening");

try {
  const base = "http://127.0.0.1:" + server.address().port + "/api/auth";

  async function request(route, expected, body, token) {
    const response = await fetch(base + route, {
      method: body ? "POST" : "GET",

      headers: {
        "Content-Type": "application/json",

        ...(token
          ? {
              Authorization: "Bearer " + token,
            }
          : {}),
      },

      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();

    assert.equal(response.status, expected, route + " " + data.message);

    assert(!JSON.stringify(data).includes("passwordHash"));

    return data;
  }

  // Create test account data

  const student = {
    email: "student@example.com",
    password: "ExamplePass123!",
    role: "student",
  };

  const org = {
    ...student,
    email: "careers@example.com",
    role: "organisation",
  };

  const admin = {
    ...student,
    email: "admin@example.com",
    role: "admin",
  };

  // Test registration

  for (const account of [student, org]) {
    await request("/register", 201, {
      ...account,
      acceptTerms: true,
    });
  }

  // Prevent public administrator registration

  await request("/register", 400, {
    ...admin,
    acceptTerms: true,
  });

  // Prevent duplicate registration

  await request("/register", 409, {
    ...student,
    acceptTerms: true,
  });

  // Create temporary administrator for testing

  await Account.create({
    email: admin.email,
    role: admin.role,
    passwordHash: await bcrypt.hash(admin.password, 12),
    status: "active",
  });

  console.log("registration passed");

  // Pending organisation login

  const fail = await request("/login", 401, org);

  // Invalid login scenarios

  for (const entry of [
    {
      ...student,
      role: "admin",
    },
    {
      ...student,
      password: "BadExamplePass",
    },
    {
      ...student,
      email: "nobody@example.com",
    },
  ]) {
    assert.deepEqual(await request("/login", 401, entry), fail);
  }

  // Unexpected fields

  await request("/login", 400, {
    ...student,
    status: "active",
  });

  // Excessive password byte length

  await request("/login", 400, {
    ...student,
    password: "😄".repeat(19),
  });

  assert.equal(records.get(student.email).lastLogin, null);

  assert.equal(records.get(org.email).lastLogin, null);

  // Block rejected and suspended accounts

  for (const status of ["rejected", "suspended"]) {
    records.get(org.email).status = status;

    assert.deepEqual(await request("/login", 401, org), fail);
  }

  console.log(
    "all blocked statuses, portal mismatch, invalid password, unknown email, strict fields, size passed",
  );

  // Approve organisation

  records.get(org.email).status = "active";

  let access;

  // Test login for all three roles

  for (const account of [student, org, admin]) {
    const data = await request("/login", 200, {
      ...account,

      email: " " + account.email.toUpperCase() + " ",
    });

    assert(data.account.lastLogin);

    const claims = jwt.verify(data.accessToken, key);

    // Check 15-minute expiration

    assert.equal(claims.exp - claims.iat, 900);

    const me = await request("/me", 200, null, data.accessToken);

    assert.equal(me.account.email, account.email);

    await request(
      "/admin/check",
      account === admin ? 200 : 403,
      null,
      data.accessToken,
    );

    if (account === student) {
      access = data.accessToken;
    }
  }

  console.log("login and role checks passed");

  // Missing and invalid tokens

  await request("/me", 401);

  await request("/me", 401, null, access + "invalid");

  const options = {
    subject: records.get(student.email)._id.toString(),

    issuer: "internhub-auth",
    audience: "internhub-api",
    expiresIn: 900,
  };

  // Invalid JWT claims

  for (const patch of [
    { issuer: "wrong" },
    { audience: "other" },
    { algorithm: "HS384" },
    { expiresIn: -1 },
    { subject: "bad" },
  ]) {
    await request(
      "/me",
      401,
      null,
      jwt.sign(
        {
          role: "student",
          sid: jwt.decode(access).sid,
        },
        key,
        {
          ...options,
          ...patch,
        },
      ),
    );
  }

  // Token without expiration

  const { expiresIn, ...other } = options;

  await request("/me", 401, null, jwt.sign({ role: "student" }, key, other));

  // Suspend account after successful login

  records.get(student.email).status = "suspended";

  await request("/me", 401, null, access);

  // Change role after successful login

  records.get(student.email).status = "active";
  records.get(student.email).role = "admin";

  await request("/me", 401, null, access);

  // Delete account after successful login

  records.delete(student.email);

  await request("/me", 401, null, access);

  console.log(
    "missing, malformed, invalid issuer, invalid audience, algorithm, subject, expiration, post-login changes passed",
  );

  // Rate limiting

  await request("/login", 400, {});
  await request("/login", 400, {});
  await request("/login", 429, {});

  console.log("rate limit passed");
} finally {
  server.close();
}
