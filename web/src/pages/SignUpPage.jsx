import { Link, useSearchParams } from "react-router";

import AuthHeader from "../components/AuthHeader";
import RoleSelector from "../components/RoleSelector";
import StudentSignUpForm from "../components/StudentSignUpForm";
import OrganisationSignUpForm from "../components/OrganisationSignUpForm";

export default function SignUpPage() {
  const [searchParams] = useSearchParams();

  const isOrganisation =
    searchParams.get("role") === "organisation";

  const role = isOrganisation ? "organisation" : "student";

  return (
    <div>
      <AuthHeader
        subtitle="Create your account"
        title="Join InternHub"
        description="Create your account to get started."
      />

      <RoleSelector />

      {/* Registration form */}
      {isOrganisation ? (
        <OrganisationSignUpForm />
      ) : (
        <StudentSignUpForm />
      )}

      {/* Sign in link */}
      <p
        className="mt-5 text-center text-sm text-[#8a91a0]
        lg:mt-4.25 lg:text-[9px]"
      >
        Already have an account?{" "}

        <Link
          to={`/login?role=${role}`}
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