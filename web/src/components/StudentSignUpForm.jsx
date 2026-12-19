import FormInput from "./FormInput";
import PasswordInput from "./PasswordInput";
import AuthButton from "./AuthButton";
import TermsCheckbox from "./TermsCheckbox";

import { useState } from "react";
import { CircleCheck } from "lucide-react";

import { validateRegistration } from "../utils/validation";
import { postAuth } from "../auth/api";

export default function StudentSignUpForm() {
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    if (!validateRegistration(form)) {
      return;
    }

    const formData = new FormData(form);

    formData.set("firstName", formData.get("firstName").trim());
    formData.set("lastName", formData.get("lastName").trim());
    formData.set("email", formData.get("email").trim());

    setBusy(true);
    setError("");

    try {
      await postAuth("/register", {
        role: "student",
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
        password: formData.get("password"),
        acceptTerms: formData.has("acceptTerms"),
      });

      form.reset();
      setSuccess(true);
    } catch (registrationError) {
      setError(registrationError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      onChange={() => setSuccess(false)}
      className="flex flex-col gap-3.5"
    >
      {/* First name and last name */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormInput
          label="First name"
          name="firstName"
          placeholder="Ali"
          autoComplete="given-name"
          minLength={2}
          required
        />

        <FormInput
          label="Last name"
          name="lastName"
          placeholder="jafari"
          autoComplete="family-name"
          minLength={2}
          required
        />
      </div>

      {/* Email address */}
      <FormInput
        label="Email address"
        type="email"
        name="email"
        placeholder="you@university.edu"
        autoComplete="email"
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

      {/* Registration button */}
      <AuthButton disabled={busy}>
        {busy ? "Creating account..." : "Create student account"}
      </AuthButton>
      {error && (
        <p role="alert" className="text-xs font-medium text-[#dc4343]">
          {error}
        </p>
      )}
      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg
          border border-[#cce9df] bg-[#effaf5]
          p-2.75 text-[#158063]"
        >
          <CircleCheck size={15} className="shrink-0" />

          <p className="text-[10px] font-medium">
            Account created. You can now sign in.
          </p>
        </div>
      )}
      
    </form>
  );
}
