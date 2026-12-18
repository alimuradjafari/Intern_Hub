import "dotenv/config";

import app from "./app.js";

import {
  connectDatabase,
} from "./config/database.js";

import Account from "./models/account.model.js";

const PORT = process.env.PORT || 5001;

async function startServer() {
  try {
    const database = await connectDatabase();

    console.log(
      `MongoDB connected: ${database.name}`,
    );

    // Wait for account indexes
    await Account.init();

    console.log(
      "Account model initialised",
    );

    app.listen(PORT, () => {
      console.log(
        `Authentication service running on http://localhost:${PORT}`,
      );
    });
  } catch (error) {
    console.error(
      "Service startup failed:",
      error.name,
      error.code,
    );

    process.exit(1);
  }
}

startServer();