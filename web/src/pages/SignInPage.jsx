import { Link, useSearchParams } from "react-router";
import { ShieldCheck } from "lucide-react";

import AuthHeader from "../components/AuthHeader";
import RoleSelector from "../components/RoleSelector";
import FormInput from "../components/FormInput";
import PasswordInput from "../components/PasswordInput";
import AuthButton from "../components/AuthButton";
import useSignIn from "../auth/useSignIn";

export default function SignInPage() {
  const [searchParams] = useSearchParams();

  const isOrganisation = searchParams.get("role") === "organisation";

  const role = isOrganisation ? "organisation" : "student";

  const { handleSubmit, busy, error, savedEmail } = useSignIn(role);

  return (
    <div>
      <AuthHeader
        subtitle="Welcome back"
        title="Sign in to InternHub"
        description="Enter your details to access your workspace."
      />

      <RoleSelector />

      <form
        key={role}
        onSubmit={handleSubmit}
        className="flex flex-col gap-3.5"
      >
        {/* Email */}
        <FormInput
          label={isOrganisation ? "Work email" : "Email address"}
          type="email"
          name="email"
          defaultValue={savedEmail}
          placeholder={
            isOrganisation ? "you@company.com" : "you@university.edu"
          }
          autoComplete="username"
          required
        />

        {/* Password */}
        <PasswordInput
          name="password"
          autoComplete="current-password"
          minLength={8}
          required
        />

        {/* Remember me and forgot password */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            className="flex min-h-11 cursor-pointer items-center
            gap-2 text-xs font-medium text-[#707989]
            lg:min-h-0 lg:gap-1.75 lg:text-[8px]"
          >
            <input
              type="checkbox"
              name="rememberMe"
              defaultChecked={Boolean(savedEmail)}
              className="size-4.5 cursor-pointer
                accent-[#2448d8] lg:size-3.5"
            />
            Remember email
          </label>

          <Link
            to={`/forgot-password?role=${role}`}
            className="inline-flex min-h-11 items-center
            text-xs font-bold text-[#2448d8]
            transition-colors hover:text-[#1936ad]
            hover:underline lg:min-h-0 lg:text-[8px]"
          >
            Forgot password?
          </Link>
        </div>

        {/* Sign in button */}
        {error && (
          <p role="alert" className="text-xs text-red-700">
            {error}
          </p>
        )}

        <AuthButton disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </AuthButton>
      </form>

      {/* Create account */}
      <p
        className="mt-5 text-center text-sm text-[#8a91a0]
        lg:mt-4.25 lg:text-[9px]"
      >
        New to InternHub?{" "}
        <Link
          to={`/register?role=${role}`}
          className="font-bold text-[#2448d8]
        transition-colors hover:text-[#1936ad]
        hover:underline"
        >
          Create account
        </Link>
      </p>

      {/* Administrator sign in */}
      {/* Administrator sign in */}
      <Link
        to="/admin/login"
        className="mt-4.5 flex min-h-11 items-center
        justify-center gap-2 text-xs text-[#7b8494]
        transition-colors duration-200
        hover:text-[#2448d8]
        lg:min-h-0 lg:gap-1.75 lg:text-[9px]"
      >
        <ShieldCheck className="size-4.5 lg:size-3.75" strokeWidth={1.6} />
        Sign in as administrator
      </Link>
    </div>
  );
}
