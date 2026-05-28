import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "./logger";

mongoose.set("strictQuery", true);

export async function connectDB(): Promise<void> {
  try {
    const conn = await mongoose.connect(env.MONGO_URI, {
      autoIndex: env.NODE_ENV !== "production",
      serverSelectionTimeoutMS: 10_000,
      maxPoolSize: 50,
    });
    logger.info(`[DB] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);

    mongoose.connection.on("error", (err) => logger.error("[DB] error", err));
    mongoose.connection.on("disconnected", () => logger.warn("[DB] disconnected"));
  } catch (err) {
    logger.error("[DB] connection failed", err);
    process.exit(1);
  }
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  logger.info("[DB] disconnected gracefully");
}
