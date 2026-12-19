import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./db.js";
const port = Number(process.env.PORT || 5004);
try { await connectDB(); app.listen(port, () => console.log(`Management service running on http://localhost:${port}`)); }
catch (error) { console.error("Management startup failed:", error.name, error.code); process.exit(1); }
