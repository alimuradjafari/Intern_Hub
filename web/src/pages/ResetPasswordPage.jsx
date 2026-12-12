import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { validatePasswordMatch } from "../utils/validation";

import AuthHeader from "../components/AuthHeader";
import PasswordInput from "../components/PasswordInput";
import AuthButton from "../components/AuthButton";
import { CircleCheck } from "lucide-react";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const role = searchParams.get("role");

  const loginPath =
    role === "admin"
      ? "/admin/login"
      : role === "organisation"
        ? "/login?role=organisation"
        : "/login?role=student";

  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const password = formData.get("password");

    const confirmPassword = formData.get("confirmPassword");

    const message = validatePasswordMatch(password, confirmPassword);

    if (message) {
      setError(message);
      event.currentTarget.elements.confirmPassword.focus();
      return;
    }

    setError("");

    // Temporary frontend success state.
    // Connect the password reset API later.
    setSuccess(true);
  }
  return (
    <div>
      <AuthHeader
        subtitle="Account recovery"
        title="Reset password"
        description="Create a new password for your InternHub account."
      />

      {!success ? (
        <form
          onSubmit={handleSubmit}
          onChange={() => setError("")}
          className="flex flex-col gap-3.5"
        >
          {/* New password */}
          <PasswordInput
            label="New password"
            name="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            minLength={8}
            required
          />

          {/* Confirm password */}
          <PasswordInput
            label="Confirm password"
            name="confirmPassword"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            minLength={8}
            externalError={error}
            required
          />

          {/* Submit button */}
          <AuthButton>Reset password</AuthButton>
        </form>
      ) : (
        <div
          role="status"
          className="rounded-xl border border-[#cce9df]
          bg-[#effaf5] p-5"
        >
          <div
            className="mb-3 grid size-10 place-items-center
            rounded-full bg-[#d9f3e7] text-[#158063]"
          >
            <CircleCheck size={20} strokeWidth={1.7} />
          </div>

          <h2 className="font-heading text-sm font-bold text-[#172033]">
            Password validation successful
          </h2>

          <p className="mt-1.5 text-[10px] leading-4 text-[#687085]">
            Your passwords match and meet the minimum requirements.
          </p>

          <p className="mt-2 text-[9px] text-[#687085]">
            Preview only — your password has not been changed.
          </p>
        </div>
      )}

      {/* Return to sign in */}
      <div className="mt-4.25 text-center">
        <Link
          to={loginPath}
          className="text-[9px] font-bold text-[#2448d8]
          transition-colors hover:text-[#1936ad]
          hover:underline"
        >
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
