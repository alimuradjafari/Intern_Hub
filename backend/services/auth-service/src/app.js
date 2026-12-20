import express from "express";

import authRoutes from "./routes/auth.routes.js";

const app = express();
app.set("trust proxy", 1);

// Parse incoming JSON
app.use(
  express.json({
    limit: "16kb",
  }),
);

// Health check
app.get("/health", (req, res) => {
  res.json({
    success: true,
    service: "auth-service",
    message:
      "Authentication service is running",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Global error handling middleware
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  // Invalid JSON
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON.",
    });
  }

  // Request exceeds size limit
  if (error.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request too large.",
    });
  }

  // Unexpected server errors
  console.error(
    "Auth error:",
    error.name,
    error.code,
  );

  return res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
});

export default app;