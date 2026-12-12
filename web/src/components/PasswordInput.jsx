import { useId, useState } from "react";
import { CircleAlert } from "lucide-react";

import { validatePassword } from "../utils/validation";

export default function PasswordInput({
  label = "Password",
  name = "password",
  placeholder = "At least 8 characters",
  externalError = "",
  onChange,
  onBlur,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const id = useId();

  const errorMessage = error || externalError;

  function handleBlur(event) {
    const message = validatePassword(event.target, label);

    setError(message);

    onBlur?.(event);
  }

  function handleChange(event) {
    if (error) {
      const message = validatePassword(event.target, label);

      setError(message);
    }

    onChange?.(event);
  }

  function handleInvalid(event) {
    event.preventDefault();

    const input = event.target;

    const message = validatePassword(input, label);

    setError(message || input.validationMessage);

    if (input === input.form?.querySelector(":invalid")) {
      input.focus();
    }
  }

  return (
    <div className="flex flex-col gap-1.75">
      {/* Password label */}
      <label
        htmlFor={id}
        className="text-xs font-bold text-[#586171] lg:text-[9px]"
      >
        {label}
      </label>

      {/* Password container */}
      <div
        className={`flex h-12 items-center overflow-hidden
        rounded-lg border bg-white
        transition-all duration-200
        focus-within:ring-2
        lg:h-10.75 lg:rounded-[7px]
        ${
            errorMessage
            ? "border-[#dc4343] focus-within:ring-red-100"
            : "border-[#dfe2e8] focus-within:border-[#2448d8] focus-within:ring-[#2448d8]/10"
        }`}
      >
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          name={name}
          placeholder={placeholder}
          onBlur={handleBlur}
          onChange={handleChange}
          onInvalid={handleInvalid}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={
            errorMessage ? `${id}-error` : undefined
          }
          className="h-full min-w-0 flex-1 bg-transparent
          px-3.5 text-base font-semibold text-[#293244]
        placeholder:text-[#9197a1] outline-none
          lg:px-2.75 lg:text-[10px]"
          {...props}
        />

        {/* Show and hide password */}
        <button
          type="button"
          aria-controls={id}
          onClick={() =>
            setShowPassword((previous) => !previous)
          }
          className="h-full cursor-pointer px-3.5
            text-xs font-bold text-[#2448d8]
            hover:underline lg:px-3 lg:text-[8px]"
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>

      {/* Validation error */}
      {errorMessage && (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center gap-1.25
            text-xs font-medium text-[#dc4343]
            lg:text-[9px]"
        >
          <CircleAlert size={12} className="shrink-0" />

          {errorMessage}
        </p>
      )}
    </div>
  );
}