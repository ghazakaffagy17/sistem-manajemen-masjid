# IMARUNA — Terhubung dalam Kebaikan

**Tagline Utama:** *"Memakmurkan Masjid, Menguatkan Umat."*  
**Tagline Sekunder:** *"One Ecosystem. Endless Goodness."*

Platform tata kelola masjid multi-tenant berbasis web yang mengintegrasikan pengelolaan **Admin Platform**, operasional **Admin Masjid (Takmir)**, layanan personalisasi **Jamaah Terdaftar (KTA Digital)**, serta **Portal Tamu / Publik** secara terbuka.

---

## Struktur Direktori Utama

Setelah migrasi penuh dari Flutter Web ke React.js selesai dan file legacy dibersihkan, struktur proyek terdiri dari 3 direktori inti:

```text
sistem-manajemen-masjid/
├── frontend/    # Aplikasi Web React.js + TypeScript + Vite + Tailwind CSS
├── backend/     # REST API Node.js + Express.js + MySQL (IMARUNA_db)
└── docs/        # Dokumentasi teknis & arsitektur lengkap (17 file Markdown)
```

---

## Tumpukan Teknologi

| Lapisan | Teknologi |
| :--- | :--- |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, React Router, Axios, TanStack Query, Zustand, React Hook Form, Zod, Lucide React, Recharts, Vitest |
| **Backend** | Node.js, Express.js `^4.19.2`, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, Jest & Supertest |
| **Database** | MySQL (`IMARUNA_db` — 14 tabel terisolasi multi-tenant) |

---

## Menjalankan Aplikasi Secara Lokal

### 1. Backend API (`http://localhost:3001/api`)
```bash
cd backend
npm install
npm run migrate   # Opsional jika database belum dimigrasi
npm run seed      # Opsional untuk mengisi data awal
npm run dev
```

### 2. Frontend React (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

---

## Dokumentasi Lengkap

Silakan merujuk ke [docs/README.md](./docs/README.md) untuk mengakses seluruh **17 dokumen teknis** mulai dari audit sistem, kontrak REST API, skema database, pedoman UI/UX, hingga laporan hasil pengujian otomatis.
