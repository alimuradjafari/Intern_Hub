import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true, trim: true },
    last_name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true, select: false },
    status: { type: String, enum: ["ACTIVE", "SUSPENDED"], default: "ACTIVE" },
    is_email_verified: { type: Boolean, default: false },
    terms_accepted_at: Date,
    last_login_at: Date,
    created_at: { type: Date, default: Date.now },
  },
  { collection: "student", versionKey: false },
);

export default mongoose.model("Student", studentSchema);
