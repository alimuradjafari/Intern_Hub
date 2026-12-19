import "dotenv/config";
import { MongoClient } from "mongodb";

const { MONGODB_URI, DB_NAME } = process.env;

if (!MONGODB_URI || !DB_NAME) {
  throw new Error("MONGODB_URI and DB_NAME are required.");
}

export const client = new MongoClient(MONGODB_URI, {
  serverSelectionTimeoutMS: 10000,
});

const db = client.db(DB_NAME);

export const companies = db.collection("company");
export const internships = db.collection("internship");
export const applications = db.collection("applications");
export const students = db.collection("student");
export const resumes = db.collection("resume");

export async function connectDB() {
  await client.connect();
  console.log(`Organisation MongoDB connected: ${DB_NAME}`);
}
