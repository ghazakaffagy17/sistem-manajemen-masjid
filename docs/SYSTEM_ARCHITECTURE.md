# Arsitektur Sistem Menyeluruh — IMARUNA

**Tanggal Pembaruan:** 21 November 2026

---

## 1. Diagram Arsitektur Aplikasi Multi-Tenant

```mermaid
flowchart LR
    U1[Publik / Tamu] --> FE
    U2[Jemaah Terdaftar] --> FE
    U3[Admin Masjid] --> FE
    U4[Admin Platform] --> FE

    subgraph Frontend React ["frontend/ (React + Vite + TS)"]
        FE[React Router & UI Shell]
        TQ[TanStack Query Cache]
        ZS[Zustand Auth & App Store]
        AX[Axios Client + Interceptor]
        FE --> TQ --> AX
        FE --> ZS --> AX
    end

    AX -->|HTTP JSON + Bearer JWT| API

    subgraph Backend ["backend/ (Node.js + Express.js :3001)"]
        API["/api Routes & Validators"]
        MW["authenticate + authorize + tenantIsolation"]
        CTRL[13 Domain Controllers]
        API --> MW --> CTRL
    end

    CTRL -->|mysql2 Pool| DB[(MySQL IMARUNA_db)]
```

---

## 2. Prinsip Isolasi Multi-Tenant

1. **Pemisahan Data Antar-Masjid:**
   - Setiap entitas operasional masjid (`activities`, `announcements`, `finances`, `prayer_schedules`, `study_sessions`, `mosque_module_configs`) wajib merujuk `mosque_id`.
   - Pada sisi backend, middleware `tenantIsolation` memvalidasi bahwa pengguna berstatus `ADMIN_MASJID` hanya dapat membaca dan mengubah sumber daya pada `mosque_id` yang tercatat di token JWT miliknya.
2. **Konteks Masjid Aktif untuk Admin Platform:**
   - `ADMIN_PLATFORM` dapat menukar konteks masjid aktif melalui dropdown pada header (`AdminHeader`) untuk meninjau operasional masjid tertentu, sementara endpoint platform seperti `/api/dashboard/platform` dan `/api/users` menampilkan data lintas masjid.
3. **Portal Publik Terpisah (`/api/public`):**
   - Data yang bersifat non-sensitif (daftar masjid, profil masjid + QRIS donasi, kegiatan, pengumuman, jadwal imam, kajian) disajikan oleh endpoint `/api/public/*` tanpa perlu token autentikasi. Data keuangan kas internal tidak diekspos di rute publik tanpa izin.

---

## 3. Alur Penyimpanan & Pengelolaan QRIS Masjid

1. Admin Masjid membuka `/masjid/profile` (atau Admin Platform mengedit masjid di `/platform/mosques`).
2. Gambar barcode QRIS dapat diinput lewat tiga metode: unggah berkas gambar lokal (dikonversi menjadi Data URI Base64 di browser), memasukkan URL gambar HTTPS, atau menggunakan preset pratinjau QRIS untuk pengujian cepat.
3. Payload dikirim lewat `PUT /api/mosques/:mosqueId` (mendukung hingga `10mb` JSON di `backend/src/app.js`) dan disimpan ke kolom `mosques.qris_image`.
4. Di sisi konsumsi (`/portal-publik`, `/jemaah`, dan dialog detail masjid `/platform/mosques`), komponen `QrisDisplayWidget` merender QRIS secara responsif beserta modal zoom `<dialog>` dan tombol salin nomor rekening bank.

