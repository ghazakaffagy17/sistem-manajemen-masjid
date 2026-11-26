# IMARUNA — Terhubung dalam Kebaikan

**Tagline Utama:** *"Memakmurkan Masjid, Menguatkan Umat."*  
**Tagline Sekunder:** *"One Ecosystem. Endless Goodness."*  
**Tanggal Pembaruan Dokumentasi:** 21 November 2026

Selamat datang di pusat dokumentasi teknis proyek **IMARUNA** (Sistem Manajemen Masjid Multi-Tenant). Proyek ini telah berhasil dimigrasikan penuh dari antarmuka Flutter Web menuju arsitektur modern **React.js + Vite + TypeScript + Tailwind CSS** di direktori `frontend/`, sambil mempertahankan backend **Node.js + Express.js** (`backend/`) dan database **MySQL (`IMARUNA_db`)** secara utuh. File legacy Flutter Web telah dibersihkan agar struktur repositori tetap rapi pada tiga direktori inti: `frontend/`, `backend/`, dan `docs/`.

---

## Ringkasan Arsitektur Sistem

- **Frontend Modern (`frontend/`):** React.js + TypeScript, Vite, Tailwind CSS, shadcn/ui conventions, React Router, TanStack Query, Zustand, React Hook Form + Zod, Axios, Lucide React, dan Recharts.
- **Status Legacy Flutter:** Berkas Flutter Web legacy (`lib/`, `web/`, `test/`, `pubspec.yaml`, dkk.) telah dibersihkan setelah migrasi penuh React.js terverifikasi selesai.
- **Backend (`backend/`):** Node.js + Express.js (`^4.19.2`), REST API berbasis JSON pada `http://localhost:3001/api`, autentikasi JWT (`jsonwebtoken`), validasi (`express-validator`), keamanan HTTP (`helmet`, `cors`), dan enkripsi kata sandi (`bcryptjs`).
- **Database:** MySQL 14 tabel (`IMARUNA_db`), didefinisikan pada `backend/migrations/001_initial_schema.sql`.

---

## Indeks Dokumentasi Lengkap (`docs/`)

Seluruh 17 dokumen teknis proyek tersimpan terpusat di direktori `docs/`:

| No | Dokumen | Deskripsi Singkat |
| :--- | :--- | :--- |
| 1 | [README.md](./README.md) | Indeks utama dan panduan navigasi dokumentasi proyek IMARUNA |
| 2 | [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) | Visi produk, filosofi merek IMARUNA, peran pengguna, dan tujuan migrasi |
| 3 | [PROJECT_AUDIT.md](./PROJECT_AUDIT.md) | Hasil audit menyeluruh struktur proyek, file Flutter (`lib/`), backend (`backend/`), dan gap API |
| 4 | [FEATURE_INVENTORY.md](./FEATURE_INVENTORY.md) | Inventaris lengkap fitur seluruh modul dan status paritas Flutter -> React |
| 5 | [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) | Spesifikasi kontrak REST API backend (`/api/*`), format respons, dan autentikasi |
| 6 | [DATABASE_OVERVIEW.md](./DATABASE_OVERVIEW.md) | Deskripsi 14 tabel MySQL, relasi antar-entitas, dan catatan skema `qris_image` |
| 7 | [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md) | Arsitektur sistem menyeluruh, isolasi multi-tenant, dan diagram alur data |
| 8 | [MIGRATION_PLAN.md](./MIGRATION_PLAN.md) | Peta jalan teknis migrasi bertahap dari Flutter Web ke React.js |
| 9 | [MIGRATION_PROGRESS.md](./MIGRATION_PROGRESS.md) | Pelacakan status progres migrasi per modul secara real-time |
| 10 | [FRONTEND_ARCHITECTURE.md](./FRONTEND_ARCHITECTURE.md) | Struktur direktori `frontend/src/`, pola state, routing, dan pemisahan layer |
| 11 | [UI_UX_GUIDELINES.md](./UI_UX_GUIDELINES.md) | Sistem desain IMARUNA, palet warna, tipografi, standar aksesibilitas, dan layout penuh |
| 12 | [AUTHENTICATION_AUTHORIZATION.md](./AUTHENTICATION_AUTHORIZATION.md) | Alur 5 jalur login/registrasi, RBAC (`ADMIN_PLATFORM`, `ADMIN_MASJID`, `JEMAAH`), dan `tenantIsolation` |
| 13 | [COMPONENT_DOCUMENTATION.md](./COMPONENT_DOCUMENTATION.md) | Spesifikasi komponen reusable (`<dialog>`, `DataTableWrapper`, `QrisDisplayWidget`, dll.) |
| 14 | [TESTING_REPORT.md](./TESTING_REPORT.md) | Rencana dan hasil pengujian build, Vitest, backend Jest/Supertest, dan Flutter |
| 15 | [BUG_TRACKING.md](./BUG_TRACKING.md) | Daftar ketidaksesuaian API, gap backend-frontend, dan anomali yang terdokumentasi |
| 16 | [DEPENDENCY_DOCUMENTATION.md](./DEPENDENCY_DOCUMENTATION.md) | Daftar dependensi frontend React, backend Express, dan frontend Flutter |
| 17 | [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) | Panduan instalasi lokal, variabel environment, dan langkah deployment produksi |

---

## Panduan Cepat Memulai (Development)

```bash
# 1. Jalankan Backend Express (port 3001)
cd backend
npm install
npm run dev

# 2. Jalankan Frontend React Vite (port 5173)
cd frontend
npm install
npm run dev
```

Pastikan layanan MySQL aktif dengan database `IMARUNA_db` telah dimigrasi dan di-seed melalui skrip yang tersedia di `backend/`.

