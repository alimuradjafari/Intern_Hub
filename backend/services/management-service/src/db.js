import "dotenv/config";
import { MongoClient } from "mongodb";
const { MONGODB_URI, DB_NAME } = process.env;
if (!MONGODB_URI || !DB_NAME) throw new Error("MONGODB_URI and DB_NAME are required.");
export const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
export const db = client.db(DB_NAME);
export const students = db.collection("student");
export const companies = db.collection("company");
export const managers = db.collection("management");
export const internships = db.collection("internship");
export const applications = db.collection("applications");
export const settings = db.collection("platform_settings");
export const reports = db.collection("moderation_reports");
export async function connectDB() { await client.connect(); console.log(`Management MongoDB connected: ${DB_NAME}`); }
