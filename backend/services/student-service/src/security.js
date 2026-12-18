import "dotenv/config";

export function fail(status, message) {
  const error = new Error(message);

  error.httpStatus = status;

  throw error;
}

export async function studentOnly(req, res, next) {
  const authorization = req.get("authorization") || "";

  if (!/^Bearer [^\s]+$/i.test(authorization)) {
    fail(401, "Please sign in.");
  }

  const authURL =
    process.env.AUTH_URL ||
    "http://localhost:5001/api/auth";

  let response;

  try {
    response = await fetch(`${authURL}/me`, {
      headers: {
        Authorization: authorization,
      },

      redirect: "error",

      signal: AbortSignal.timeout(6000),
    });
  } catch {
    fail(503, "Authentication service is unavailable.");
  }

  if (response.status === 401) {
    fail(401, "Your session has expired.");
  }

  if (!response.ok) {
    fail(503, "Unable to verify your account.");
  }

  const { account } = await response.json();

  if (
    account?.role !== "student" ||
    !/^[a-f0-9]{24}$/.test(account.id)
  ) {
    fail(403, "Student access required.");
  }

  req.student = account;

  next();
}