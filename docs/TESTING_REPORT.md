# Laporan Pengujian & Verifikasi — IMARUNA

**Tanggal Pembaruan:** 21 November 2026  
**Status Pengujian Keseluruhan:** `PASSED / COMPLETED`

---

## 1. Ringkasan Hasil Eksekusi Otomatis Teraktual

Seluruh pemeriksaan berikut dijalankan setelah penyelesaian implementasi frontend React (`frontend/`) serta sebelum dan sesudah pembersihan berkas Flutter Web legacy:

| No | Lapisan / Jenis Uji | Perintah Eksekusi | Hasil Teramati | Status |
| :--- | :--- | :--- | :--- | :--- |
| 1 | TypeScript Type-Check & Build Produksi React | `cd frontend && npm run build` (`tsc -b && vite build`) | `2188` modul ditransformasi, output bundling `dist/` berhasil, **0 error** | `PASSED` |
| 2 | Suite Pengujian Otomatis Frontend (Vitest) | `cd frontend && npm test -- --run` | **3 test files passed (3)**, **11 tests passed (11)** (`formatters.test.ts`: 5/5, `components.test.tsx`: 4/4, `storesAndRouting.test.tsx`: 2/2) | `PASSED` |
| 3 | Linting Frontend ESLint | `cd frontend && npm run lint` | **0 error, 0 warning** (`Exit Code 0`) | `PASSED` |
| 4 | Regresi Backend Node.js / Express (Jest + Supertest) | `cd backend && npm test` | **3 test suites passed, 3 total**, **29 tests passed, 29 total** (`auth.test.js`, `tenant_security.test.js`, `mosque_deletion_isolation.test.js`) | `PASSED` |
| 5 | Verifikasi Pra-Hapus Flutter Web Legacy | `flutter analyze` & `flutter test` | `No issues found!` & **34 tests passed** *(dijalankan sebelum direktori `lib/` & `test/` dibersihkan)* | `PASSED (ARCHIVED)` |

---

## 2. Cakupan Pengujian Unit & Komponen Frontend (`frontend/src/__tests__/`)

1. **[formatters.test.ts](../frontend/src/__tests__/formatters.test.ts) (5 tests):**
   - Normalisasi boolean `TINYINT(1)` & string (`toBool`).
   - Konversi `DECIMAL(15,2)` string MySQL menjadi angka (`toNumber`).
   - Format mata uang Rupiah penuh & ringkas (`formatCurrencyIDR`, `formatShortCurrencyIDR`).
   - Konversi input tanggal `YYYY-MM-DD` (`toInputDateValue`).
   - Pengayaan katalog modul (`enrichSystemModule`).
2. **[components.test.tsx](../frontend/src/__tests__/components.test.tsx) (4 tests):**
   - `ModalDialog`: elemen native `<dialog>` terbuka via `.showModal()`, memakai `aria-labelledby`, tanpa duplikasi `role="dialog"`/`aria-modal`.
   - `ConfirmationDialog`: penekanan tombol **Batal** untuk aksi berbahaya.
   - `DataTableWrapper`: tabel semantik terbungkus `.table-wrapper` (`tabIndex={0}`, `role="region"`).
   - `QrisDisplayWidget`: fallback `"Belum ada Barcode"` saat kosong serta pratinjau + modal zoom ketika `qrisImage` tersedia.
3. **[storesAndRouting.test.tsx](../frontend/src/__tests__/storesAndRouting.test.tsx) (2 tests):**
   - `LandingPage`: verifikasi merek **IMARUNA**, header pojok kanan atas hanya menampilkan **"Portal Tamu"**, dan kartu **Publik / Jamaah** tidak memuat tautan **"Jelajahi sebagai Tamu"**.
   - `useAuthStore`: penyimpanan sesi JWT, normalisasi role, dan pembersihan sesi (`clearSession`).

---

## 3. Verifikasi Koneksi Live REST API (`http://localhost:3001/api`)

Selama sesi integrasi, endpoint live backend telah diperiksa langsung terhadap database `IMARUNA_db`:
- `GET /api/health` -> `{"status":"OK","env":"development"}`
- `POST /api/auth/login` -> mengembalikan `{ token, user }` valid
- `GET /api/dashboard/platform` & `GET /api/dashboard/mosque/:id` -> bentuk amplop `data.stats` terpetakan 100% di `dashboardService.ts`
- `GET /api/modules` & `GET /api/mosques/:id/modules` -> kode modul `FINANCE`, `ACTIVITIES`, `PUBLIC_INFO`, `SCHEDULES`, `STUDY`, `ZAKAT`, `INVENTORY`, `TPQ_QURAN`, `LIBRARY` terpetakan akurat
- `GET /api/notifications`, `/api/follows/my-mosques`, `/api/follows/feed`, dan `/api/public/*` -> terpetakan sesuai struktur JSON server live.

---

## 4. Referensi Akun Seeder untuk Pengujian QA Lanjutan

Berdasarkan `backend/seeds/run_seeds.js`:
- **Admin Platform:** `admin.platform@masjidhub.id` (Password seeder: `Demo@12345`)
- **Admin Masjid Al-Falah:** `takmir.alfalah@gmail.com` (Password seeder: `Demo@12345`)
- **Admin Masjid Ulul Albab:** `takmir.kampus@ululalbab.ac.id` (Password seeder: `Demo@12345`)
- **Admin Masjid Darul Huda:** `zaim@darulhuda.sch.id` (Password seeder: `Demo@12345`)
- **Jemaah Terdaftar:** `jemaah@masjidhub.id`, `siti@masjidhub.id` (Password seeder: `Demo@12345`)
