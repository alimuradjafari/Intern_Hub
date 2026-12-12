
export function validateField(input, label) {
  const value = input.value.trim();

  // Required field validation
  if (input.required && !value) {
    return `${label} is required.`;
  }

  // Skip optional empty fields
  if (!value) {
    return "";
  }

  // Email validation
  if (input.type === "email" && input.validity.typeMismatch) {
    return "Please enter a valid email address.";
  }

  // Minimum length validation
  if (input.minLength > 0 && value.length < input.minLength) {
    return `${label} must contain at least ${input.minLength} characters.`;
  }

  // Other browser validation constraints
  if (!input.validity.valid) {
    return input.validationMessage;
  }

  return "";
}

export function validatePassword(input, label = "Password") {
  const value = input.value;

  // Required password validation
  if (input.required && !value) {
    return `${label} is required.`;
  }

  // Minimum password length validation
  if (input.minLength > 0 && value.length < input.minLength) {
    return `${label} must contain at least ${input.minLength} characters.`;
  }

  return "";
}   

export function validatePasswordMatch(password, confirmPassword) {
  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }

  return "";
}

export function validateTerms(checked) {
  if (!checked) {
    return "You must agree to the Terms of Service and Privacy Policy.";
  }

  return "";
}

export function validateRegistration(form) {
  const textFields = [
    "firstName",
    "lastName",
    "organisationName",
    "registrationNumber",
    "email",
  ];

  for (const name of textFields) {
    const input = form.elements.namedItem(name);

    if (!input) continue;

    const label = input.labels[0].textContent.trim();

    input.setCustomValidity("");

    const message = validateField(input, label);

    input.setCustomValidity(message);
  }

  return form.checkValidity();
}