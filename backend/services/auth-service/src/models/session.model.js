import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    account_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    account_type: {
      type: String,
      enum: ["STUDENT", "COMPANY", "MANAGEMENT"],
      required: true,
    },

    token_hash: {
      type: String,
      required: true,
      unique: true,
      select: false,
      match: /^[a-f0-9]{64}$/,
    },

    expires_at: {
      type: Date,
      required: true,
      expires: 0,
    },

    revoked_at: {
      type: Date,
      default: null,
    },
  },
  {
    collection: "sessions",
    versionKey: false,
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },

    toJSON: {
      transform(_doc, result) {
        delete result.token_hash;
        return result;
      },
    },
  }
);

const Session = mongoose.model(
  "Session",
  sessionSchema
);

export default Session;
