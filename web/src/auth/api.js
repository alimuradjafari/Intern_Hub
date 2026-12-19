const base = import.meta.env.VITE_AUTH_URL;

export async function postAuth(path, body = {}) {
  if (!base) {
    throw new Error(
      "Set VITE_AUTH_URL and restart Vite."
    );
  }

  if (!navigator.locks) {
    throw new Error(
      "Use a modern browser on localhost or HTTPS."
    );
  }

  return navigator.locks.request(
    "internhub-auth",
    async () => {
      const res = await fetch(base + path, {
        method: "POST",

        credentials: "include",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(body),

        signal: AbortSignal.timeout(12000),
      });

      if (res.status === 204) {
        return null;
      }

      if (
        path === "/refresh" &&
        res.status === 401
      ) {
        return null;
      }

      const data = await res.json().catch(
        () => null
      );

      if (!res.ok) {
        throw new Error(
          data?.message ||
            data?.errors?.[0]?.message ||
            "Authentication failed. Please try again."
        );
      }

      const expectsSession = [
        "/login",
        "/refresh",
      ].includes(path);

      if (
        expectsSession &&
        (!data?.accessToken ||
          ![
            "student",
            "organisation",
            "admin",
          ].includes(data.account?.role))
      ) {
        throw new Error(
          "Unexpected login response. Check VITE_AUTH_URL."
        );
      }

      return data;
    }
  );
}

let pending;

export function refresh() {
  pending ??= postAuth("/refresh").finally(() => {
    pending = null;
  });

  return pending;
}
