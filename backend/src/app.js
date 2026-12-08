import express from "express";
import cors from "cors";
import helmet from "helmet";
import githubRoutes from "./routes/github.routes.js";
import authRoutes from "./routes/auth.routes.js";
import portfolioRoutes from "./routes/portfolio.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import connectDB from "./config/db.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middlewares/error.middleware.js";

const app = express();

export function sanitizeMongoConnectionError(error) {
  const message =
    error instanceof Error ? error.message : "Unknown MongoDB error";

  return {
    code: Number.isInteger(error?.code) ? error.code : undefined,
    codeName: typeof error?.codeName === "string" ? error.codeName : undefined,
    message: message.replace(
      /mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi,
      "[REDACTED_MONGODB_URI]",
    ),
  };
}

app.use(helmet());

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use("/api/portfolio", express.json({ limit: "8mb" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PortfolioGenie API is running",
  });
});

app.use("/api/auth", async (req, res, next) => {
  const missing = ["MONGODB_URI", "JWT_SECRET"].filter(
    (name) => !process.env[name],
  );
  if (missing.length > 0) {
    return res.status(503).json({
      success: false,
      error: {
        message: `Authentication is not configured: ${missing.join(", ")}`,
      },
    });
  }

  try {
    await connectDB();
    return next();
  } catch (error) {
    console.error(
      "Authentication database connection failed:",
      JSON.stringify(sanitizeMongoConnectionError(error)),
    );
    return res.status(503).json({
      success: false,
      error: { message: "Authentication database is unavailable" },
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/github", githubRoutes);
app.use("/api/ai", aiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
