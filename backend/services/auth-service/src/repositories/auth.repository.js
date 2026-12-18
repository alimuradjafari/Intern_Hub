import Account from "../models/account.model.js";

class AuthRepository {
  async createAccount({
    email,
    passwordHash,
    role,
    termsAcceptedAt,
  }) {
    return Account.create({
      email,
      passwordHash,
      role,
      termsAcceptedAt,
    });
  }

  async findByEmail(email) {
    return Account.findOne({ email });
  }

  async findForLogin(email) {
    return Account.findOne({ email }).select(
      "+passwordHash"
    );
  }

  async findById(accountId) {
    return Account.findById(accountId);
  }

  async updateLastLogin(account) {
    return Account.findOneAndUpdate(
      {
        _id: account.id,
        role: account.role,
        status: "active",
        passwordHash: account.passwordHash,
      },
      {
        $set: {
          lastLogin: new Date(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );
  }
}

export default new AuthRepository();