import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.STUDENT_MONGODB_URI;

if (!uri) {
  throw new Error("STUDENT_MONGODB_URI is missing.");
}

export const client = new MongoClient(uri, {
  serverSelectionTimeoutMS: 10000,
});

const db = client.db();

export const profiles = db.collection("student_profiles");

export const roles = db.collection("student_roles");

export const applications = db.collection(
  "student_applications",
);

export const files = db.collection("student_files");

export const tickets = db.collection("student_tickets");

export async function connectDB() {
  await client.connect();

  await Promise.all([
    applications.createIndex(
      { owner: 1, roleId: 1 },
      { unique: true },
    ),

    applications.createIndex({
      owner: 1,
      updatedAt: -1,
    }),

    files.createIndex(
      { owner: 1, slot: 1 },
      { unique: true },
    ),

    tickets.createIndex({
      owner: 1,
      updatedAt: -1,
    }),

    roles.createIndex({
      published: 1,
      deadline: 1,
    }),
  ]);

  console.log("Student MongoDB connected");
  console.log("Student database indexes initialised");
}