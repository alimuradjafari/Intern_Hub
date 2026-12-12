import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { MailCheck } from "lucide-react";

import AuthHeader from "../components/AuthHeader";
import FormInput from "../components/FormInput";
import AuthButton from "../components/AuthButton";

export default function ForgotPasswordPage() {
  const [searchParams] = useSearchParams();

  const [submitted, setSubmitted] = useState(false);

  const role = searchParams.get("role");

  const isOrganisation = role === "organisation";
  const isAdmin = role === "admin";

  const emailLabel = isAdmin
    ? "Administrator email"
    : isOrganisation
      ? "Work email"
      : "Email address";

  const emailPlaceholder = isAdmin
    ? "admin@internhub.com"
    : isOrganisation
      ? "you@company.com"
      : "you@university.edu";

  const loginPath = isAdmin
    ? "/admin/login"
    : isOrganisation
      ? "/login?role=organisation"
      : "/login?role=student";

  function handleSubmit(event) {
    event.preventDefault();

    // Password recovery API will be connected later.
    setSubmitted(true);
  }

  return (
    <div>
      <AuthHeader
        subtitle="Account recovery"
        title="Forgot password?"
        description="Enter your registered email address to receive a password reset link."
      />

      {!submitted ? (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3.5"
        >
          <FormInput
            label={emailLabel}
            type="email"
            name="email"
            placeholder={emailPlaceholder}
            autoComplete="email"
            required
          />

          <AuthButton>
            Send reset link
          </AuthButton>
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
            <MailCheck size={20} strokeWidth={1.7} />
          </div>

          <h2 className="font-heading text-sm font-bold text-[#172033]">
            Check your email
          </h2>

          <p className="mt-1.5 text-[10px] leading-4 text-[#687085]">
            If an account exists with this email address,
            you will receive a password reset link.
          </p>

          <p className="mt-2 text-[9px] text-[#687085]">
            Preview only — no email has been sent.
          </p>

          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-3 cursor-pointer text-[10px]
            font-bold text-[#2448d8] hover:underline"
          >
            Try another email
          </button>
        </div>
      )}

      {/* Return to sign in */}
      <p
        className="mt-4.25 text-center text-[9px]
        text-[#8a91a0]"
      >
        Remember your password?{" "}

        <Link
          to={loginPath}
          className="font-bold text-[#2448d8]
          transition-colors hover:text-[#1936ad]
          hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}