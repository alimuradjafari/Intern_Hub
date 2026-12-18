import Session from "../models/session.model.js";

function active(id) {
  return {
    _id: id,
    revokedAt: null,
    expiresAt: {
      $gt: new Date(),
    },
  };
}

class SessionRepository {
  create(accountId, { tokenHash, expiresAt }) {
    return Session.create({
      accountId,
      tokenHash,
      expiresAt,
    });
  }

  isActive(id, accountId) {
    return Session.exists({
      ...active(id),
      accountId,
    });
  }

  rotate(id, oldHash, newHash) {
    return Session.findOneAndUpdate(
      {
        ...active(id),
        tokenHash: oldHash,
      },
      {
        $set: {
          tokenHash: newHash,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );
  }

  revoke(id) {
    return Session.updateOne(
      {
        _id: id,
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      }
    );
  }
}

export default new SessionRepository();