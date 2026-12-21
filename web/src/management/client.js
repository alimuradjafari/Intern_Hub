const base = import.meta.env.VITE_MANAGEMENT_URL || "http://localhost:5004/api/management";
export async function managementRequest(token, path = "", method = "GET", body) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) { const error = new Error(data?.message || "Management request failed."); error.status = response.status; throw error; }
  return data;
}
