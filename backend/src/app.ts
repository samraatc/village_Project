import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import mongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";
// @ts-expect-error xss-clean lacks types
import xssClean from "xss-clean";

import { env } from "./config/env";
import { morganStream } from "./config/logger";
import { apiLimiter } from "./middleware/rateLimit.middleware";
import { errorHandler, notFound } from "./middleware/error.middleware";
import apiRoutes from "./routes";

export function createApp(): Application {
  const app = express();

  // Behind a proxy (NGINX) — trust X-Forwarded-* headers
  app.set("trust proxy", 1);

  // Security & infra middleware
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
      contentSecurityPolicy: env.NODE_ENV === "production" ? undefined : false,
    })
  );
  app.use(
    cors({
      origin: env.FRONTEND_URL.split(",").map((s) => s.trim()),
      credentials: true,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: "5mb" }));
  app.use(express.urlencoded({ extended: true, limit: "5mb" }));
  app.use(cookieParser(env.COOKIE_SECRET));
  app.use(mongoSanitize());
  app.use(xssClean());
  app.use(hpp());

  if (env.NODE_ENV !== "test") {
    app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev", { stream: morganStream }));
  }

  // Root
  app.get("/", (_req, res) =>
    res.json({
      success: true,
      service: "Village Development Management Platform API",
      version: "1.0.0",
      docs: `${env.API_PREFIX}/health`,
    })
  );

  // API routes (versioned)
  app.use(env.API_PREFIX, apiLimiter, apiRoutes);

  // 404 + error handling
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
