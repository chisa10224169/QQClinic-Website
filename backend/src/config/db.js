import pg from "pg";

import { env } from "./env.js";

const { Pool } = pg;

const MISSING_URL_MESSAGE =
  "DATABASE_URL belum diatur. Salin backend/.env.example menjadi backend/.env " +
  "lalu isi connection string PostgreSQL/Supabase.";

// Pool dibuat secara lazy agar server tetap dapat dijalankan (mis. untuk
// /api/health) sebelum kredensial basis data tersedia.
let pool = null;

function createPool() {
  if (!env.databaseUrl) {
    throw new Error(MISSING_URL_MESSAGE);
  }

  const instance = new Pool({
    connectionString: env.databaseUrl,
    ssl: env.dbSsl ? { rejectUnauthorized: false } : false,
    max: env.dbPoolMax,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

  // Kesalahan pada koneksi idle tidak boleh menjatuhkan proses Node.
  instance.on("error", (error) => {
    console.error(
      "[qqclinic] Kesalahan koneksi PostgreSQL (idle client):",
      error.message,
    );
  });

  return instance;
}

export function getPool() {
  if (!pool) {
    pool = createPool();
  }
  return pool;
}

/**
 * Menjalankan query menggunakan parameterized query ($1, $2, ...) untuk
 * mencegah SQL Injection (Subbab 7.2).
 */
export function query(text, params) {
  return getPool().query(text, params);
}

/** Mengambil client dari pool untuk transaksi (BEGIN/COMMIT/ROLLBACK). */
export function getClient() {
  return getPool().connect();
}

/** Memeriksa koneksi & mengembalikan informasi basis data aktif. */
export async function checkDatabaseConnection() {
  const { rows } = await query(
    'SELECT current_database() AS database, current_user AS "user", version() AS version',
  );
  return rows[0];
}

/** Menutup seluruh koneksi pool (dipakai saat graceful shutdown). */
export async function closeDatabase() {
  if (!pool) return;
  await pool.end();
  pool = null;
}
