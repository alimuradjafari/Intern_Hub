import Account from "../models/account.model.js";

class AuthRepository {
  // Create a new account
  async createAccount({ email, passwordHash, role, termsAcceptedAt }) {
    return Account.create({
      email,
      passwordHash,
      role,
      termsAcceptedAt,
    });
  }

  // Find an account by email
  async findByEmail(email) {
    return Account.findOne({ email });
  }

  // Find an account for login
  async findForLogin(email) {
    return Account.findOne({ email }).select("+passwordHash");
  }

  // Find an account by ID
  async findById(accountId) {
    return Account.findById(accountId);
  }

  // Update the last successful login
  async updateLastLogin(accountId) {
    return Account.findByIdAndUpdate(
      accountId,
      {
        $set: {
          lastLogin: new Date(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );
  }
}

export default new AuthRepository();
