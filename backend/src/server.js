import app from "./app.js";
import { env } from "./config/env.js";

const server = app.listen(env.port, () => {
  console.log(
    `[qqclinic] Backend berjalan di http://localhost:${env.port} (${env.nodeEnv})`,
  );
});

// Penghentian server yang rapi agar koneksi tidak menggantung saat restart.
const shutdown = (signal) => {
  console.log(`[qqclinic] Menerima ${signal}, menghentikan server...`);
  server.close(() => {
    console.log("[qqclinic] Server dihentikan.");
    process.exit(0);
  });

  // Batas waktu darurat bila koneksi tidak kunjung selesai.
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
