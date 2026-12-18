import assert from "node:assert/strict";

const base = "http://localhost:5001/api/auth";

const student = {
  email: "student@example.com",
  password: "ExamplePass123!",
  role: "student",
};

function post(path, cookie, body = {}) {
  return fetch(base + path, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",

      ...(cookie
        ? {
            Cookie: cookie,
          }
        : {}),
    },

    body: JSON.stringify(body),
  });
}

async function readSession(response) {
  assert.equal(response.status, 200);

  const header =
    response.headers.get("set-cookie");

  assert.match(header, /^ih_refresh=/);
  assert.match(header, /HttpOnly/i);
  assert.match(header, /SameSite=Strict/i);

  const data = await response.json();

  assert.ok(data.accessToken);

  assert.equal(
    data.cookieValue,
    undefined
  );

  return {
    cookie: header.split(";")[0],
    token: data.accessToken,
  };
}

async function me(token) {
  const res = await fetch(base + "/me", {
    headers: {
      Authorization: "Bearer " + token,
    },
  });

  return res.status;
}

// Test 1 — Login

const first = await readSession(
  await post("/login", null, student)
);

// Test 2 — Refresh

const second = await readSession(
  await post("/refresh", first.cookie)
);

assert.notEqual(
  first.cookie,
  second.cookie
);

assert.notEqual(
  first.token,
  second.token
);

assert.equal(
  await me(second.token),
  200
);

console.log("PASS login and refresh");

// Test 3 — Logout

const logout = await post(
  "/logout",
  second.cookie
);

assert.equal(logout.status, 204);

assert.match(
  logout.headers.get("set-cookie"),
  /1970/
);

// Test 4 — Old access tokens must fail

assert.equal(
  await me(first.token),
  401
);

assert.equal(
  await me(second.token),
  401
);

// Test 5 — Refresh after logout must fail

assert.equal(
  (await post("/refresh", second.cookie)).status,
  401
);

console.log(
  "PASS logout revokes access and refresh"
);

// Test 6 — Reuse an old refresh token

const a = await readSession(
  await post("/login", null, student)
);

const b = await readSession(
  await post("/refresh", a.cookie)
);

assert.equal(
  (await post("/refresh", a.cookie)).status,
  401
);

assert.equal(
  await me(b.token),
  401
);

console.log(
  "PASS reused cookie revokes session"
);