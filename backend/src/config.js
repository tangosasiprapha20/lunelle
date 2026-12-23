import "dotenv/config";
import path from "node:path";

function required(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export const config = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 3001),
  frontendOrigins: (process.env.FRONTEND_ORIGINS ?? "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  database: {
    host: required("DB_HOST"),
    port: Number(process.env.DB_PORT ?? 3306),
    name: required("DB_NAME"),
    user: required("DB_USER"),
    password: process.env.DB_PASSWORD ?? "",
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT ?? 10),
  },
  sessionCookieKey: process.env.SESSION_COOKIE_KEY ?? "carecheck_session",
  sessionHours: Number(process.env.SESSION_HOURS ?? 8),
  uploadDirectory: path.resolve(process.cwd(), process.env.UPLOAD_DIR ?? "./private-uploads"),
  maxImageBytes: Number(process.env.MAX_IMAGE_BYTES ?? 409600),
  get secureCookies() {
    return this.nodeEnv === "production";
  },
};

if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
  throw new Error("PORT must be a valid TCP port");
}
if (!Number.isInteger(config.sessionHours) || config.sessionHours < 1 || config.sessionHours > 720) {
  throw new Error("SESSION_HOURS must be an integer between 1 and 720");
}
if (!Number.isInteger(config.maxImageBytes) || config.maxImageBytes < 1) {
  throw new Error("MAX_IMAGE_BYTES must be a positive integer");
}
