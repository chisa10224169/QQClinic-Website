/**
 * Placeholder Tahap 1 — pratinjau design token.
 *
 * BELUM berisi halaman fitur. File ini hanya memverifikasi bahwa Tailwind CSS,
 * palet warna biru-putih, tipografi Inter, dan gaya komponen dasar (Subbab 5.3)
 * sudah terpasang dengan benar. Akan digantikan oleh layout & routing
 * (Landing Page, Autentikasi, dan dashboard per peran) pada tahap slicing.
 */
const colorSwatches = [
  { name: "Primary 600", className: "bg-brand-600", hex: "#2563EB" },
  { name: "Primary 50", className: "bg-brand-50", hex: "#EFF6FF" },
  { name: "Secondary 200", className: "bg-accent-200", hex: "#BAE6FD" },
  { name: "Surface", className: "bg-surface", hex: "#F8FAFC" },
  { name: "Ink", className: "bg-ink", hex: "#0F172A" },
];

const queueBadges = [
  { label: "Menunggu", className: "badge-waiting" },
  { label: "Dipanggil", className: "badge-called" },
  { label: "Diperiksa", className: "badge-examining" },
  { label: "Dilewati", className: "badge-skipped" },
  { label: "Selesai", className: "badge-done" },
];

export default function App() {
  return (
    <div className="min-h-dvh">
      <a href="#konten" className="skip-link">
        Lewati ke konten utama
      </a>

      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-btn bg-brand-600 text-sm font-bold text-white">
              QQ
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">QQ Clinic</p>
              <p className="text-xs text-ink-muted">
                Aplikasi Antrean &amp; Manajemen Klinik
              </p>
            </div>
          </div>
          <span className="badge badge-called">Tahap 1</span>
        </div>
      </header>

      <main id="konten" className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <h1 className="text-2xl sm:text-3xl">Fondasi antarmuka siap</h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted sm:text-base">
          Halaman ini hanya pratinjau tema. Belum ada halaman fitur maupun
          endpoint API — keduanya dibangun pada tahap berikutnya.
        </p>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <section className="card">
            <div className="card-body">
              <h2 className="text-base">Palet warna</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Primary biru, secondary biru muda, dasar putih dan abu muda.
              </p>
              <ul className="mt-5 space-y-3">
                {colorSwatches.map((swatch) => (
                  <li key={swatch.name} className="flex items-center gap-3">
                    <span
                      className={`size-8 shrink-0 rounded-field border border-line ${swatch.className}`}
                    />
                    <span className="text-sm text-ink">{swatch.name}</span>
                    <span className="ml-auto font-mono text-xs text-ink-muted">
                      {swatch.hex}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="card">
            <div className="card-body">
              <h2 className="text-base">Komponen dasar</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Tombol, input, dan badge status antrean.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary">
                  Daftar Antrean
                </button>
                <button type="button" className="btn btn-secondary">
                  Lihat Jadwal
                </button>
              </div>

              <div className="mt-5">
                <label className="form-label" htmlFor="contoh-email">
                  Email
                </label>
                <input
                  id="contoh-email"
                  type="email"
                  className="input-field"
                  placeholder="nama@email.com"
                />
                <p className="form-hint">
                  Contoh gaya input; validasi diterapkan pada tahap formulir.
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {queueBadges.map((badge) => (
                  <span key={badge.label} className={`badge ${badge.className}`}>
                    {badge.label}
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>

        <p className="mt-8 text-xs text-ink-muted">
          Tipografi: Inter · Warna &amp; komponen mengikuti Bab V Subbab 5.3.
        </p>
      </main>
    </div>
  );
}
