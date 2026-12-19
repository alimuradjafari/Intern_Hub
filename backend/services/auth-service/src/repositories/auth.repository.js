import {
  Company,
  Management,
  Student,
} from "../models/index.js";

import {
  canonicalRole,
  toAccount,
} from "../utils/account.js";

const definitions = {
  student: { Model: Student, emailField: "email" },
  organisation: {
    Model: Company,
    emailField: "contact_email",
  },
  admin: { Model: Management, emailField: "email" },
};

function definition(role) {
  const value = definitions[role];

  if (!value) {
    throw new TypeError("Unsupported account role.");
  }

  return value;
}

class AuthRepository {
  async createAccount({
    email,
    passwordHash,
    role,
    firstName,
    lastName,
    organisationName,
    registrationNumber,
    termsAcceptedAt,
  }) {
    const { Model } = definition(role);
    const shared = {
      password_hash: passwordHash,
      terms_accepted_at: termsAcceptedAt,
      created_at: new Date(),
    };

    const document =
      role === "student"
        ? await Model.create({
            ...shared,
            first_name: firstName,
            last_name: lastName,
            email,
          })
        : await Model.create({
            ...shared,
            company_name: organisationName,
            contact_email: email,
            registration_number: registrationNumber,
            verified: false,
          });

    return toAccount(role, document);
  }

  async findByEmail(email, role, includePassword = false) {
    const { Model, emailField } = definition(role);
    const query = Model.findOne({ [emailField]: email });

    if (includePassword) query.select("+password_hash");

    return toAccount(role, await query);
  }

  findForLogin(email, role) {
    return this.findByEmail(email, role, true);
  }

  async findById(accountId, role) {
    const { Model } = definition(role);
    return toAccount(role, await Model.findById(accountId));
  }

  async updateLastLogin(account) {
    const { Model } = definition(account.role);
    const document = await Model.findByIdAndUpdate(
      account.id,
      { $set: { last_login_at: new Date() } },
      { returnDocument: "after", runValidators: true },
    );

    return toAccount(account.role, document);
  }

  accountType(role) {
    return canonicalRole(role);
  }
}

export default new AuthRepository();
