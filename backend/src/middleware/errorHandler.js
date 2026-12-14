import { isProduction } from "../config/env.js";

// Menangani permintaan ke endpoint yang belum terdaftar.
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
}

// Penanganan error terpusat agar respons API selalu konsisten (Subbab 6.4).
// Express mengenali middleware error dari jumlah parameter (4).
export function errorHandler(err, req, res, _next) {
  const status = Number.isInteger(err.status) ? err.status : 500;

  if (status >= 500) {
    console.error("[qqclinic] Unhandled error:", err);
  }

  res.status(status).json({
    success: false,
    message:
      status >= 500 && isProduction
        ? "Terjadi kesalahan pada server."
        : err.message || "Terjadi kesalahan pada server.",
  });
}
