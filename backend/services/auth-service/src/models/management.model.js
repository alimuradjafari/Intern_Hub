import mongoose from "mongoose";

const managementSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true, trim: true },
    last_name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true, select: false },
    status: { type: String, enum: ["ACTIVE", "SUSPENDED"], default: "ACTIVE" },
    last_login_at: Date,
    created_at: { type: Date, default: Date.now },
  },
  { collection: "management", versionKey: false },
);

export default mongoose.model("Management", managementSchema);
