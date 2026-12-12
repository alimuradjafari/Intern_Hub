import { ShieldCheck } from "lucide-react";

import FormInput from "./FormInput";
import PasswordInput from "./PasswordInput";
import TermsCheckbox from "./TermsCheckbox";
import AuthButton from "./AuthButton";
import { useNavigate } from "react-router";
import { validateRegistration } from "../utils/validation";

export default function OrganisationSignUpForm() {
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    if (!validateRegistration(form)) {
      return;
    }

    const formData = new FormData(form);

    const organisationName = formData.get("organisationName").trim();

    formData.set("organisationName", organisationName);
    formData.set("email", formData.get("email").trim());

    formData.set(
      "registrationNumber",
      formData.get("registrationNumber").trim(),
    );

    // Organisation registration API will be connected here.

    navigate("/approval-pending", {
      state: {
        organisationName,
      },
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      {/* Administrator approval notice */}
      <div
        className="flex items-start gap-3
        rounded-lg border border-[#efdfb9]
        bg-[#fff8e5] p-3.5
        lg:gap-2.5 lg:p-2.75"
      >
        <ShieldCheck
          strokeWidth={1.7}
          className="size-5 shrink-0 text-[#946200]
            lg:size-4.25"
        />

        <div>
          <p
            className="text-xs font-bold text-[#8c620a]
            lg:text-[9px]"
          >
            Administrator approval required
          </p>

          <p
            className="mt-1 text-xs leading-relaxed
            text-[#937846] lg:text-[8px] lg:leading-normal"
          >
            Your organisation will be reviewed before you can sign in.
          </p>
        </div>
      </div>

      {/* Organisation name */}
      <FormInput
        label="Organisation name"
        name="organisationName"
        placeholder="e.g. Nexora Labs"
        autoComplete="organization"
        required
      />

      {/* Work email */}
      <FormInput
        label="Work email"
        type="email"
        name="email"
        placeholder="you@company.com"
        autoComplete="email"
        required
      />

      {/* Registration number */}
      <FormInput
        label="Registration number"
        name="registrationNumber"
        placeholder="Company or registration ID"
        required
      />

      {/* Password */}
      <PasswordInput
        name="password"
        placeholder="At least 8 characters"
        autoComplete="new-password"
        minLength={8}
        required
      />

      {/* Terms and conditions */}
      <TermsCheckbox />

      {/* Submit button */}
      <AuthButton>Submit for approval</AuthButton>
    </form>
  );
}
