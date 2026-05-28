import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(5000),
  API_PREFIX: z.string().default("/api/v1"),
  FRONTEND_URL: z.string().default("http://localhost:5173"),

  // Village identity
  VILLAGE_NAME: z.string().default("Greenfield Village"),
  VILLAGE_TAGLINE: z.string().default("Building Tomorrow, Together"),
  VILLAGE_DISTRICT: z.string().default(""),
  VILLAGE_STATE: z.string().default(""),
  VILLAGE_COUNTRY: z.string().default("India"),
  VILLAGE_PINCODE: z.string().default(""),
  VILLAGE_CONTACT_EMAIL: z.string().default("office@villageportal.org"),
  VILLAGE_CONTACT_PHONE: z.string().default(""),
  VILLAGE_OFFICE_ADDRESS: z.string().default(""),
  VILLAGE_LATITUDE: z.string().default(""),
  VILLAGE_LONGITUDE: z.string().default(""),

  // Database
  MONGO_URI: z.string().min(10, "MONGO_URI is required"),

  // JWT
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 chars"),
  JWT_REFRESH_SECRET: z.string().min(16, "JWT_REFRESH_SECRET must be at least 16 chars"),
  JWT_ACCESS_EXPIRES: z.string().default("15m"),
  JWT_REFRESH_EXPIRES: z.string().default("7d"),
  COOKIE_SECRET: z.string().min(8).default("change-me-cookie-secret"),

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(""),
  CLOUDINARY_API_KEY: z.string().optional().default(""),
  CLOUDINARY_API_SECRET: z.string().optional().default(""),
  CLOUDINARY_UPLOAD_FOLDER: z.string().default("vdmp"),

  // SMTP
  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().optional().default(587),
  SMTP_SECURE: z
    .union([z.string(), z.boolean()])
    .transform((v) => v === true || v === "true")
    .optional()
    .default(false),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  SMTP_FROM: z.string().optional().default(""),

  // Facebook Page integration
  FACEBOOK_PAGE_ID: z.string().optional().default(""),
  FACEBOOK_PAGE_ACCESS_TOKEN: z.string().optional().default(""),
  FACEBOOK_API_VERSION: z.string().optional().default("v21.0"),

  // AI extraction (receipts / contribution documents → structured fields)
  AI_PROVIDER: z.enum(["disabled", "anthropic", "openai"]).default("disabled"),
  AI_MODEL: z.string().optional().default(""),
  ANTHROPIC_API_KEY: z.string().optional().default(""),
  OPENAI_API_KEY: z.string().optional().default(""),

  // Contribution threshold — amounts below this are "small" and accepted with
  // defaults during bulk/Excel import; amounts >= this require full details.
  CONTRIBUTION_LARGE_AMOUNT_THRESHOLD: z.coerce.number().default(10_000),

  // Bootstrap
  BOOTSTRAP_SUPERADMIN_EMAIL: z.string().optional().default(""),

  // Rate-limit
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().default(300),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error("[ENV] Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
