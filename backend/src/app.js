import express from "express";
import cors from "cors";
import helmet from "helmet";

import { env } from "./config/env.js";
import healthRoutes from "./routes/health.routes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app = express();

// Header keamanan dasar (Subbab 7.2).
app.disable("x-powered-by");
app.use(helmet());

// Pembatasan origin: hanya domain Frontend QQ Clinic yang sah.
app.use(
  cors({
    origin(origin, callback) {
      // Permintaan tanpa Origin (curl, health check internal) tetap diizinkan.
      if (!origin || env.corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      const error = new Error("Origin tidak diizinkan oleh kebijakan CORS.");
      error.status = 403;
      callback(error);
    },
    credentials: true,
  }),
);

// Parser body JSON & form-urlencoded dengan batas ukuran wajar.
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// ---------- Routing ----------
// Modul fitur (auth, patients, doctors, schedules, queues, medical-records,
// admin) didaftarkan di sini pada tahap pengembangan berikutnya.
app.use("/api", healthRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
