import Session from "../models/session.model.js";

function active(id) {
  return {
    _id: id,
    revoked_at: null,
    expires_at: {
      $gt: new Date(),
    },
  };
}

function toSession(document) {
  if (!document) return null;

  return {
    id: document.id,
    accountId: document.account_id.toString(),
    accountType: document.account_type,
    expiresAt: document.expires_at,
  };
}

class SessionRepository {
  async create(accountId, accountType, { tokenHash, expiresAt }) {
    return toSession(await Session.create({
      account_id: accountId,
      account_type: accountType,
      token_hash: tokenHash,
      expires_at: expiresAt,
    }));
  }

  isActive(id, accountId, accountType) {
    return Session.exists({
      ...active(id),
      account_id: accountId,
      account_type: accountType,
    });
  }

  async rotate(id, oldHash, newHash) {
    return toSession(await Session.findOneAndUpdate(
      {
        ...active(id),
        token_hash: oldHash,
      },
      {
        $set: {
          token_hash: newHash,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    ));
  }

  revoke(id) {
    return Session.updateOne(
      {
        _id: id,
        revoked_at: null,
      },
      {
        $set: {
          revoked_at: new Date(),
        },
      }
    );
  }
}

export default new SessionRepository();
