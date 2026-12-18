import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const url =
  "http://localhost:5001/api/auth/register";

const id = randomUUID();

async function test(
  label,
  body,
  expected,
  status,
) {
  const res = await fetch(url, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify(body),
  });

  const data = await res.json();

  // Check HTTP status
  assert.equal(
    res.status,
    expected,
    label,
  );

  // Check account status
  if (status) {
    assert.equal(
      data.account.status,
      status,
    );
  }

  // Ensure passwords are never returned
  assert.ok(
    !JSON.stringify(data).includes(
      "passwordHash",
    ),
  );

  assert.ok(
    !JSON.stringify(data).includes(
      body.password,
    ),
  );

  console.log(
    "PASS",
    label,
    res.status,
    status ?? "",
  );
}

const student = {
  email: "student-" + id + "@example.com",
  password: randomUUID(),
  role: "student",
  acceptTerms: true,
};

const org = {
  ...student,
  email: "org-" + id + "@example.com",
  role: "organisation",
};

await test(
  "Student",
  student,
  201,
  "active",
);

await test(
  "Organisation",
  org,
  201,
  "pending",
);

await test(
  "Duplicate",
  student,
  409,
);

await test(
  "Admin blocked",
  {
    ...student,
    role: "admin",
  },
  400,
);

await test(
  "Status blocked",
  {
    ...org,
    status: "active",
  },
  400,
);

await test(
  "Terms required",
  {
    ...student,
    acceptTerms: false,
  },
  400,
);

await test(
  "Short password",
  {
    ...student,
    password: "tiny",
  },
  400,
);

console.log("Test account suffix:", id);