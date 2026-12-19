import { randomUUID } from "node:crypto";

import bcrypt from "bcrypt";

import authRepository from "../repositories/auth.repository.js";

import sessions from "../repositories/session.repository.js";

import {
  signAccessToken,
} from "../utils/token.js";

import {
  createRefreshToken,
  hashRefreshToken,
} from "../utils/refreshToken.js";

// Register account

export async function registerAccount({
  email,
  password,
  role,
  firstName,
  lastName,
  organisationName,
  registrationNumber,
}) {
  const passwordHash = await bcrypt.hash(
    password,
    12
  );

  try {
    const account = await authRepository.createAccount({
      email,
      passwordHash,
      role,
      firstName,
      lastName,
      organisationName,
      registrationNumber,
      termsAcceptedAt: new Date(),
    });

    return {
      id: account.id,
      email: account.email,
      role: account.role,
      status: account.status,
    };
  } catch (error) {
    if (error.code === 11000) {
      return null;
    }

    throw error;
  }
}

const dummyHash = await bcrypt.hash(
  randomUUID(),
  12
);

// Login account

export async function loginAccount({
  email,
  password,
  role,
}) {
  const account =
    await authRepository.findForLogin(email, role);

  const matches = await bcrypt.compare(
    password,
    account?.passwordHash ?? dummyHash
  );

  if (
    !account ||
    !matches ||
    account.status !== "active"
  ) {
    return null;
  }

  const current =
    await authRepository.updateLastLogin(account);

  if (!current) {
    return null;
  }

  const fresh = createRefreshToken();

  const session = await sessions.create(
    current.id,
    current.canonicalRole,
    fresh
  );

  return buildResult(
    current,
    session,
    fresh.token
  );
}

// Prepare authentication result

function buildResult(account, session, token) {
  return {
    cookieValue: [
      session.id,
      account.role,
      token,
    ].join("."),

    expiresAt: session.expiresAt,

    accessToken: signAccessToken(
      account,
      session.id
    ),

    account: {
      id: account.id,
      email: account.email,
      role: account.role,
      lastLogin: account.lastLogin,
    },
  };
}

// Refresh session

export async function refreshSession({
  id,
  role,
  token,
}) {
  const fresh = createRefreshToken();

  const session = await sessions.rotate(
    id,
    hashRefreshToken(token),
    fresh.tokenHash
  );

  if (!session) {
    await sessions.revoke(id);

    return null;
  }

  const account = await authRepository.findById(
    session.accountId,
    role,
  );

  if (
    !account ||
    account.status !== "active" ||
    account.canonicalRole !== session.accountType
  ) {
    await sessions.revoke(id);

    return null;
  }

  return buildResult(
    account,
    session,
    fresh.token
  );
}

// Logout session

export async function logoutSession(id) {
  await sessions.revoke(id);
}
