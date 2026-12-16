import { Link } from "react-router";
import { ShieldCheck } from "lucide-react";

import AuthHeader from "../components/AuthHeader";
import FormInput from "../components/FormInput";
import PasswordInput from "../components/PasswordInput";
import AuthButton from "../components/AuthButton";

export default function AdminSignInPage() {
  function handleSubmit(event) {
    event.preventDefault();

    // Administrator authentication API will be connected later.
  }

  return (
    <div>
      <AuthHeader
        subtitle="Administration"
        title="Administrator sign in"
        description="Enter your administrator credentials to access the management portal."
      />

      {/* Administrator access notice */}
      <div
        className="mb-4 flex items-start gap-3
        rounded-lg border border-[#dce3fa]
        bg-[#f1f4ff] p-3.5
        lg:gap-2.5 lg:p-2.75"
      >
        <ShieldCheck
          strokeWidth={1.7}
          className="size-5 shrink-0 text-[#2448d8]
            lg:size-4.25"
        />

        <div>
          <p
            className="text-xs font-bold text-[#2448d8]
            lg:text-[9px]"
          >
            Restricted access
          </p>

          <p
            className="mt-1 text-xs leading-relaxed
            text-[#68789e] lg:text-[8px] lg:leading-normal"
          >
            This portal is reserved for authorised InternHub administrators.
          </p>
        </div>
      </div>

      {/* Administrator preview */}
      {import.meta.env.DEV && (
        <Link
          to="/admin"
          className="mb-4 block text-center text-xs font-bold text-[#2448d8] hover:underline"
        >
          Preview administration portal
        </Link>
      )}

      {/* Administrator login form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <FormInput
          label="Administrator email"
          type="email"
          name="email"
          placeholder="admin@internhub.com"
          autoComplete="username"
          required
        />

        <PasswordInput
          name="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        {/* Forgot password */}
        <div className="flex justify-end">
          <Link
            className="inline-flex min-h-11 items-center
            text-xs font-bold text-[#2448d8]
            transition-colors hover:text-[#1936ad]
            hover:underline lg:min-h-0 lg:text-[8px]"
          >
            Forgot password?
          </Link>
        </div>

        {/* Sign in button */}
        <AuthButton>Sign in as administrator</AuthButton>
      </form>

      {/* Regular sign in */}
      <p
        className="mt-5 text-center text-sm text-[#8a91a0]
        lg:mt-4.25 lg:text-[9px]"
      >
        Student or organisation?{" "}
        <Link
          to="/login"
          className="font-bold text-[#2448d8]
          transition-colors hover:text-[#1936ad]
          hover:underline"
        >
          Sign in here
        </Link>
      </p>
    </div>
  );
}
