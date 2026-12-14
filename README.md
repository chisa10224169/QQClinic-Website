# QQ Clinic — Aplikasi Antrean & Manajemen Klinik

Sistem informasi berbasis web untuk pengelolaan antrean dan administrasi klinik
(Pasien, Admin/Petugas Klinik, Dokter, Super Admin).

Seluruh keputusan desain, arsitektur, skema data, dan keamanan mengacu pada
dokumen **`Perancangan Sistem Informasi Antrean [QQ Clinic].pdf`** di direktori
utama proyek.

## Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Frontend | React 19 + Vite + Tailwind CSS v4 |
| Backend | Node.js + Express.js 5 (REST API) |
| Database | PostgreSQL 15+ (Supabase) via driver `pg` |
| Keamanan | Bcrypt (hash kata sandi), CORS, Helmet — JWT menyusul pada Tahap 3 |

## Struktur Proyek

```
.
├── frontend/                  # React + Vite + Tailwind CSS
│   ├── public/                # Aset statis (favicon)
│   ├── src/
│   │   ├── App.jsx            # Placeholder Tahap 1 (pratinjau tema)
│   │   ├── main.jsx
│   │   └── index.css          # Design token & komponen dasar (Bab V)
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── backend/                   # Node.js + Express.js
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.js         # Pembacaan & validasi variabel lingkungan
│   │   │   └── db.js          # Pool koneksi PostgreSQL (Subbab 6.2)
│   │   ├── middleware/        # Handler 404 & error terpusat
│   │   ├── routes/            # Health check (endpoint fitur menyusul)
│   │   ├── scripts/           # Utilitas `db:check`
│   │   ├── app.js             # Konfigurasi Express (CORS, Helmet, parser)
│   │   └── server.js          # Entry point, cek DB & graceful shutdown
│   ├── .env.example
│   └── package.json
├── database/
│   ├── schema.sql             # 8 tabel + ENUM, PK/FK, index (Tabel 6.2)
│   └── seed.sql               # Data dummy (akun, profil, jadwal, antrean)
├── .gitignore
└── README.md
```

## Menjalankan Proyek

Prasyarat: Node.js 20.19+ (disarankan 22+) dan npm.

### 1. Backend (port 5000)

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Cek: `GET http://localhost:5000/api/health`

### 2. Frontend (port 5173)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Buka `http://localhost:5173`. Permintaan `/api/*` di-proxy ke Backend lokal
sehingga tidak terkena CORS saat development.

## Design Token (Bab V, Subbab 5.3)

Didefinisikan di `frontend/src/index.css` melalui `@theme` Tailwind:

- **Primary** — `brand-50 … brand-900` (biru, `#2563EB` sebagai warna utama)
- **Secondary** — `accent-50 … accent-300` (biru muda)
- **Netral** — `surface` (putih/abu muda), `line`, `ink`, `ink-muted`
- **Tipografi** — Inter (sans-serif)
- **Komponen** — `.btn`, `.btn-primary`, `.btn-secondary`, `.card`, `.input-field`,
  `.form-label`, `.form-hint`, `.form-error`, `.badge-*`, `.table-base`,
  `.nav-link`, `.nav-link-active`

## Status Pengembangan

- [x] **Tahap 1** — Struktur proyek, tema & komponen dasar, konfigurasi lingkungan
- [ ] Tahap 2 — Skema database PostgreSQL (Supabase)
- [ ] Tahap 3 — Backend: autentikasi JWT, RBAC, master data
- [ ] Tahap 4 — Backend: antrean, rekam medis, audit log
- [ ] Tahap 5 — Frontend: landing page & autentikasi
- [ ] Tahap 6 — Frontend: dashboard Pasien, Admin, Dokter, Super Admin
- [ ] Tahap 7 — Pengujian (TC-01…TC-08) & deployment
