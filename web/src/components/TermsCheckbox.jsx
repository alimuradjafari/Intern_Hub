import { useId, useState } from "react";
import { Link } from "react-router";
import { CircleAlert } from "lucide-react";

import { validateTerms } from "../utils/validation";

export default function TermsCheckbox() {
  const id = useId();

  const [error, setError] = useState("");

  function handleChange(event) {
    const message = validateTerms(event.target.checked);

    setError(message);
  }

  function handleInvalid(event) {
    event.preventDefault();

    const input = event.target;

    setError(validateTerms(input.checked));

    if (input === input.form?.querySelector(":invalid")) {
      input.focus();
    }
  }

  return (
    <div className="flex flex-col gap-1.75">
      <div
        className="flex items-center gap-2
        text-xs leading-relaxed font-medium text-[#707989]
        lg:gap-1.75 lg:text-[8px]"
      >
        <input
          id={id}
          type="checkbox"
          name="acceptTerms"
          required
          onChange={handleChange}
          onInvalid={handleInvalid}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          aria-label="I agree to the Terms of Service and Privacy Policy"
          className={`size-4.5 shrink-0 cursor-pointer
            accent-[#2448d8] lg:size-3.5
            ${
                error
                ? "outline-1 outline-offset-1 outline-[#dc4343]"
                : ""
            }`}
        />

        <div>
          <label htmlFor={id} className="cursor-pointer">
            I agree to the{" "}
          </label>

          <Link
            to="/terms"
            className="font-semibold text-[#2448d8]
            hover:underline"
          >
            Terms of Service
          </Link>

          {" "}and{" "}

          <Link
            to="/privacy"
            className="font-semibold text-[#2448d8]
            hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </div>
      </div>

      {/* Validation message */}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center gap-1.25
            text-xs font-medium text-[#dc4343]
            lg:text-[9px]"
        >
          <CircleAlert size={12} className="shrink-0" />

          {error}
        </p>
      )}
    </div>
  );
}