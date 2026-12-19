const baseURL =
  import.meta.env.VITE_ORGANISATION_URL ||
  "http://localhost:5003/api/organisation";

export async function organisationRequest(
  token,
  path = "",
  method = "GET",
  body,
) {
  const response = await fetch(baseURL + path, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body === undefined
        ? {}
        : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });

  const data =
    response.status === 204
      ? null
      : await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      data?.message || "Unable to complete the organisation request.",
    );
    error.status = response.status;
    throw error;
  }

  return data;
}
