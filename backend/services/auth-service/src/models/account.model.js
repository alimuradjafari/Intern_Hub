import mongoose from "mongoose";

const accountSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false,
    },

    role: {
      type: String,
      required: [true, "Account role is required"],
      enum: ["student", "organisation", "admin"],
    },

    status: {
      type: String,

      enum: [
        "pending",
        "active",
        "suspended",
        "rejected",
      ],

      default: function () {
        return this.role === "student"
          ? "active"
          : "pending";
      },
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    termsAcceptedAt: {
        type: Date,
        default: null,
    },

    lastLogin: {
      type: Date,
      default: null,
    },
  },

  {
    timestamps: true,

    toJSON: {
      transform(_document, result) {
        delete result.passwordHash;
        return result;
      },
    },
  },
);

const Account = mongoose.model(
  "Account",
  accountSchema,
);

export default Account;