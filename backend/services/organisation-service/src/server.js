import "dotenv/config";

import app from "./app.js";
import { connectDB } from "./db.js";

const port = Number(process.env.PORT || 5003);

try {
  await connectDB();
  app.listen(port, () => {
    console.log(`Organisation service running on http://localhost:${port}`);
  });
} catch (error) {
  console.error("Organisation startup failed:", error.name, error.code);
  process.exit(1);
}
