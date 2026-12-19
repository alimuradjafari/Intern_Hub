import "dotenv/config";

import app from "./app.js";

import { connectDB, client } from "./db.js";

const PORT = Number(process.env.PORT || 5002);
const HOST = process.env.HOST || "127.0.0.1";

try {
  await connectDB();

  const server = app.listen(
    PORT,
    HOST,
    () => {
      console.log(
        `Student service running on http://localhost:${PORT}`,
      );
    },
  );

  async function shutdown() {
    server.close(async () => {
      await client.close();

      process.exit(0);
    });
  }

  process.once("SIGINT", shutdown);

  process.once("SIGTERM", shutdown);
} catch (error) {
  console.error(
    "Student service startup failed:",
    error.name,
    error.code || "Check MongoDB configuration.",
  );

  await client.close();

  process.exitCode = 1;
}
