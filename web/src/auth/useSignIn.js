import { useState } from "react";

import {
  useAuth,
} from "./AuthProvider";

export default function useSignIn(role) {
  const { signIn } = useAuth();

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const key = "internhub.email." + role;

  let savedEmail = "";

  try {
    savedEmail =
      localStorage.getItem(key) || "";
  } catch {
    // Storage may be disabled.
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (busy) return;

    const form = new FormData(
      event.currentTarget
    );

    const email = form.get("email").trim();

    setBusy(true);

    setError("");

    try {
      await signIn({
        email,
        password: form.get("password"),
        role,
      });

      try {
        if (form.has("rememberMe")) {
          localStorage.setItem(key, email);
        } else {
          localStorage.removeItem(key);
        }
      } catch {
        // Saving email is optional.
      }
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Cannot reach the authentication service."
          : err.message
      );
    } finally {
      setBusy(false);
    }
  }

  return {
    busy,
    error,
    handleSubmit,
    savedEmail,
  };
}