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

export const students = db.collection("student");
export const resumes = db.collection("resume");
export const companies = db.collection("company");
export const internships = db.collection("internship");
export const applications = db.collection("applications");
export const notificationLogs = db.collection("notification_logs");
export const platformSettings = db.collection("platform_settings");

export const savedInternships = db.collection(
  "saved_internships",
);
export const files = db.collection("student_documents");
export const tickets = db.collection("support_tickets");

export async function connectDB() {
  await client.connect();

  await Promise.all([
    savedInternships.createIndex(
      { student_id: 1, job_id: 1 },
      { unique: true },
    ),
    files.createIndex(
      { student_id: 1, slot: 1 },
      { unique: true },
    ),
    tickets.createIndex({
      account_id: 1,
      account_type: 1,
      updated_at: -1,
    }),
  ]);

  console.log(`Student MongoDB connected: ${DB_NAME}`);
  console.log("Student extension indexes initialised");
}
