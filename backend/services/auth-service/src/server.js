import "dotenv/config";

import app from "./app.js";

import {
  connectDatabase,
} from "./config/database.js";

import {
  initialiseAuthModels,
} from "./models/index.js";

const PORT = process.env.PORT || 5001;

async function startServer() {
  try {
    const database = await connectDatabase();

    console.log(
      `MongoDB connected: ${database.name}`,
    );

    await initialiseAuthModels();

    console.log(
      "Authentication models initialised",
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
