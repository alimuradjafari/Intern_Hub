import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    company_name: { type: String, required: true, trim: true },
    industry: { type: String, default: "", trim: true },
    location: { type: String, default: "", trim: true },
    website: { type: String, default: "", trim: true },
    contact_email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    registration_number: { type: String, trim: true },
    password_hash: { type: String, required: true, select: false },
    verified: { type: Boolean, default: false },
    status: { type: String, enum: ["ACTIVE", "SUSPENDED", "REJECTED"], default: "ACTIVE" },
    terms_accepted_at: Date,
    last_login_at: Date,
    created_at: { type: Date, default: Date.now },
  },
  { collection: "company", versionKey: false },
);

export default mongoose.model("Company", companySchema);
