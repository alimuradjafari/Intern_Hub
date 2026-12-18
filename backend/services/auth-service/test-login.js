import assert from "node:assert/strict";

const base = "http://127.0.0.1:5001/api/auth";

async function login(
  email,
  role,
  password = "ExamplePass123!"
) {
  return fetch(base + "/login", {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      email,
      password,
      role,
    }),
  });
}

// Test 1 — Student login

const res = await login(
  "student@example.com",
  "student"
);

assert.equal(
  res.status,
  200,
  "Check the Step 10 student account"
);

const { account, accessToken } = await res.json();

assert.ok(accessToken);
assert.equal(account.role, "student");
assert.ok(account.lastLogin);

console.log("PASS student login");

// Test 2 — Get authenticated account

const headers = {
  Authorization: "Bearer " + accessToken,
};

const me = await fetch(base + "/me", {
  headers,
});

assert.equal(me.status, 200);

assert.equal(
  (await me.json()).account.id,
  account.id
);

console.log("PASS verified account");

// Test 3 — Student cannot access admin endpoint

const admin = await fetch(
  base + "/admin/check",
  {
    headers,
  }
);

assert.equal(admin.status, 403);

// Test 4 — Access without token

assert.equal(
  (await fetch(base + "/me")).status,
  401
);

console.log("PASS protected routes");

// Test 5 — Incorrect password

const wrong = await login(
  "student@example.com",
  "student",
  "WrongPass123!"
);

assert.equal(wrong.status, 401);

// Test 6 — Pending organisation

const pending = await login(
  "careers@example.com",
  "organisation"
);

assert.equal(pending.status, 401);

console.log(
  "PASS wrong password and blocked login"
);