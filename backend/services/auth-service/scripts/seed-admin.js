import "dotenv/config";

import mongoose from "mongoose";

import bcrypt from "bcrypt";

import {
  input,
  password,
  confirm,
} from "@inquirer/prompts";

import Management from "../src/models/management.model.js";

import {
  loginSchema,
} from "../src/validators/auth.validator.js";

async function seedAdmin() {
  // Read MongoDB connection string

  const uri = process.env.MONGODB_URI;
  const databaseName = process.env.DB_NAME;

  if (!uri || !databaseName) {
    console.error(
      "Check the MongoDB URI variable in the auth-service .env file."
    );

    process.exitCode = 1;

    return;
  }

  // Connect to MongoDB

  await mongoose.connect(uri, {
    dbName: databaseName,
    autoIndex: false,
    autoCreate: false,
    serverSelectionTimeoutMS: 10000,
  });

  console.log(
    "Database:",
    mongoose.connection.name
  );

  // Check whether an administrator already exists

  if (await Management.exists({})) {
    console.log(
      "An administrator already exists. Nothing changed."
    );

    return;
  }

  // Enter administrator email

  const email = (
    await input({
      message: "Administrator email",

      validate: (value) =>
        loginSchema.shape.email.safeParse(value)
          .success || "Enter a valid email.",
    })
  )
    .trim()
    .toLowerCase();

  // Prevent duplicate accounts

  if (await Management.exists({ email })) {
    console.log(
      "That email already has an account. Nothing changed."
    );

    return;
  }

  // Enter administrator password

  const secret = await password({
    message: "New admin password",

    mask: "*",

    validate: (value) =>
      (value.trim().length >= 15 &&
        Buffer.byteLength(value) <= 72) ||
      "Use at least 15 characters and at most 72 UTF-8 bytes.",
  });

  // Confirm password

  const repeat = await password({
    message: "Repeat password",

    mask: "*",
  });

  if (secret !== repeat) {
    console.log(
      "Passwords do not match. Nothing changed."
    );

    return;
  }

  // Confirm administrator creation

  const proceed = await confirm({
    message: `Create active admin ${email} in ${mongoose.connection.name}?`,

    default: false,
  });

  if (!proceed) {
    return;
  }

  // Hash administrator password

  const passwordHash = await bcrypt.hash(
    secret,
    12
  );

  // Create administrator account

  const name = email.split("@", 1)[0];

  await Management.create({
    first_name: name,
    last_name: "Administrator",
    email,
    password_hash: passwordHash,
    status: "ACTIVE",
  });

  console.log(
    "Administrator created:",
    email
  );
}

try {
  await seedAdmin();
} catch (error) {
  if (error.code === 11000) {
    console.error(
      "Duplicate account. Nothing overwritten."
    );
  } else if (error.name === "ExitPromptError") {
    console.error("Setup cancelled.");
  } else {
    console.error(
      "Admin setup failed:",
      error.name,
      error.code ?? ""
    );
  }

  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
