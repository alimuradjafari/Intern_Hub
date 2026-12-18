import bcrypt from "bcrypt";

import authRepository from "../repositories/auth.repository.js";

export async function registerAccount({
  email,
  password,
  role,
}) {
  // Hash the password
  const passwordHash = await bcrypt.hash(
    password,
    12,
  );

  try {
    // Create the account
    const account =
      await authRepository.createAccount({
        email,
        passwordHash,
        role,
        termsAcceptedAt: new Date(),
      });

    // Return safe account information
    return {
      id: account.id,
      email: account.email,
      role: account.role,
      status: account.status,
    };
  } catch (error) {
    // Handle duplicate email addresses
    if (
      error.code === 11000 &&
      error.keyPattern?.email
    ) {
      return null;
    }

    throw error;
  }
}