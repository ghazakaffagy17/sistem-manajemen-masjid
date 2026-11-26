# Panduan Instalasi & Deployment — IMARUNA

**Tanggal Pembaruan:** 21 November 2026

---

## 1. Prasyarat Sistem

- **Node.js:** v20+ atau v22 LTS (terverifikasi berjalan di Node `v22.12.0`, npm `10.9.0`)
- **Database:** MySQL 8.x dengan database `IMARUNA_db`

---

## 2. Menjalankan Backend (`backend/`)

```bash
cd backend
npm install
# Pastikan file .env telah dikonfigurasi (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME=IMARUNA_db, PORT=3001, JWT_SECRET)
npm run migrate   # Membuat 14 tabel bila database masih kosong
npm run seed      # Mengisi data awal masjid, pengguna, dan modul sistem
npm run dev       # Menjalankan server di http://localhost:3001
```

Verifikasi backend berjalan:
```bash
curl -s http://localhost:3001/api/health
# Output yang diharapkan: {"status":"OK","env":"development"}
```

---

## 3. Menjalankan Frontend React (`frontend/`)

### Variabel Environment (`frontend/.env`)
```env
VITE_API_URL=http://localhost:3001/api
```

### Mode Development
```bash
cd frontend
npm install
npm run dev
# Aplikasi aktif pada http://localhost:5173
```

### Build Produksi & Pratinjau
```bash
cd frontend
npm run build     # Menghasilkan berkas statis teroptimasi di frontend/dist/
npm run preview   # Pratinjau build produksi secara lokal
```

---

## 4. Deployment Produksi

1. Jalankan `npm run build` di direktori `frontend/` dengan nilai `VITE_API_URL` mengarah ke domain API HTTPS produksi (mis. `https://api.imaruna.id/api`).
2. Sajikan isi direktori `frontend/dist/` melalui Nginx, Vercel, Netlify, atau Cloudflare Pages dengan fallback SPA ke `index.html` (`try_files $uri $uri/ /index.html;`) agar rute React Router bekerja pada reload halaman langsung.
3. Pada server backend `backend/`, atur `NODE_ENV=production` dan pastikan daftar `CORS` di `.env` mencantumkan origin domain frontend produksi.

