import dotenv from "dotenv";

// Memuat variabel lingkungan dari berkas .env (tidak di-commit — lihat .gitignore).
dotenv.config({ quiet: true });

const parseOrigins = (value) =>
  value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number.parseInt(process.env.PORT ?? "5000", 10),
  // Subbab 7.2: CORS hanya menerima permintaan dari domain Frontend yang sah.
  corsOrigins: parseOrigins(
    process.env.CORS_ORIGIN ?? "http://localhost:5173",
  ),
  serviceName: "qqclinic-backend",
});

export const isProduction = env.nodeEnv === "production";
