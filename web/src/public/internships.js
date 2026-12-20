const organisationBase =
  import.meta.env.VITE_ORGANISATION_URL ||
  "http://localhost:5003/api/organisation";

const publicURL = new URL(
  "/api/public/internships",
  new URL(organisationBase, window.location.origin),
).toString();

export async function loadPublicInternships() {
  const response = await fetch(publicURL, {
    signal: AbortSignal.timeout(12000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !Array.isArray(data)) {
    throw new Error(data?.message || "Unable to load internships.");
  }
  return data;
}
