const baseURL =
  import.meta.env.VITE_STUDENT_URL ||
  "http://localhost:5002/api/student";

export async function request(
  token,
  path = "",
  method = "GET",
  body,
) {
  const upload = body instanceof File;

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  if (upload) {
    if (body.size > 5 * 1024 * 1024) {
      throw new Error(
        "Choose a file smaller than 5 MB.",
      );
    }

    headers["Content-Type"] =
      "application/octet-stream";

    headers["X-File-Name"] = encodeURIComponent(
      body.name,
    );
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(baseURL + path, {
    method,

    headers,

    body: upload ? body : JSON.stringify(body),

    redirect: "error",

    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    const data = await response
      .json()
      .catch(() => null);

    const error = new Error(
      data?.message ||
        (response.status === 429
          ? "Please wait before trying again."
          : "Unable to complete your request."),
    );

    error.status = response.status;

    throw error;
  }

  if (response.status === 204) {
    return;
  }

  if (path.startsWith("/files/")) {
    return response.blob();
  }

  return response.json();
}

export function completeness(profile) {
  const fields = [
    profile.firstName,

    profile.lastName,

    profile.email,

    profile.phone,

    profile.location,

    profile.summary,

    profile.education.length,

    profile.experience.length,

    profile.skills.length,

    profile.documents.some(
      (file) => file.slot === "cv",
    ),
  ];

  return fields.filter(Boolean).length * 10;
}

export function shortDate(value) {
  return new Date(value).toLocaleDateString(
    "en-GB",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  );
}

export function describeError(error) {
  if (error instanceof TypeError) {
    return "Cannot connect to the student service.";
  }

  return error.message || "Something went wrong.";
}