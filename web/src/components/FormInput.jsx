import { useId, useState } from "react";
import { CircleAlert } from "lucide-react";

import { validateField } from "../utils/validation";

export default function FormInput({
  label,
  type = "text",
  placeholder,
  name,
  required = false,
  onChange,
  onBlur,
  ...props
}) {
  const id = useId();

  const [error, setError] = useState("");

  function handleBlur(event) {
    const message = validateField(event.target, label);

    setError(message);

    onBlur?.(event);
  }

  function handleChange(event) {
    const input = event.target;

    input.setCustomValidity("");

    if (error) {
      const message = validateField(input, label);

      setError(message);
    }

    onChange?.(event);
  }

  function handleInvalid(event) {
    event.preventDefault();

    const input = event.target;

    const message = validateField(input, label);

    setError(message);

    if (input === input.form?.querySelector(":invalid")) {
      input.focus();
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.75">
      {/* Label */}
      <label htmlFor={id} className="text-xs font-bold text-[#586171] lg:text-[9px]">
        {label}
      </label>

      {/* Input */}
      <input
        id={id}
        type={type}
        name={name}
        placeholder={placeholder}
        required={required}
        pattern={type === "text" && required ? ".*\\S.*" : undefined}
        onBlur={handleBlur}
        onChange={handleChange}
        onInvalid={handleInvalid}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-12 w-full rounded-lg
            border bg-white px-3.5
            text-base font-semibold text-[#293244]
            placeholder:text-[#9197a1]
            transition-all duration-200
            focus:ring-2 focus:outline-none
            lg:h-10.25 lg:rounded-[7px]
            lg:px-2.75 lg:text-[10px]
            ${
                error
                ? "border-[#dc4343] focus:border-[#dc4343] focus:ring-red-100"
                : "border-[#dfe2e8] focus:border-[#2448d8] focus:ring-[#2448d8]/10"
            }`}
        {...props}
      />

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
