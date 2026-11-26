# Rencana Migrasi Teknis (Flutter Web ke React.js) — IMARUNA

**Tanggal Pembuatan:** 21 November 2026  
**Target Direktori Frontend Baru:** `frontend/`

---

## 1. Tumpukan Teknologi Target (`frontend/`)

| Lapisan | Teknologi Pilihan | Fungsi |
| :--- | :--- | :--- |
| Build & Runtime | React 18/19 + Vite + TypeScript | Performa build cepat dan keamanan tipe statis |
| Styling & UI | Tailwind CSS + shadcn/ui conventions + `lucide-react` | Utilitas desain konsisten dengan token warna IMARUNA |
| Routing | `react-router-dom` | Navigasi deklaratif dengan proteksi role (`ProtectedRoute`) |
| Server State | `@tanstack/react-query` | Caching API, invalidasi otomatis setelah mutasi, status loading/error |
| Client State | `zustand` | Session autentikasi JWT, `selectedMosqueId`, toast notifikasi, request akses lokal |
| HTTP Client | `axios` | Base URL `VITE_API_URL`, injeksi otomatis JWT Bearer, penanganan `401` |
| Formulir & Validasi | `react-hook-form` + `zod` + HTML5 deferred validation | Validasi skema + pola `:user-invalid` Modern Web Guidance |
| Visualisasi Data | `recharts` | Grafik analitik Dashboard Platform, Performa Sistem, dan Keuangan Masjid |
| Pengujian | `vitest` + `@testing-library/react` + `jsdom` | Uji unit formatter, komponen `<dialog>`/QRIS/tabel, store, dan rute |

---

## 2. Tahapan Pelaksanaan Migrasi

```mermaid
flowchart TD
    F1[Fase 1: Audit & 17 Dokumen docs/] --> F2[Fase 2: Inisialisasi Proyek Vite + Tailwind]
    F2 --> F3[Fase 3: Types, Formatters, Axios & 13 Service Endpoint + Stores]
    F3 --> F4[Fase 4: Komponen UI Standar, Modal dialog, Tabel Full-Width, QRIS, Shell Admin]
    F4 --> F5[Fase 5: Landing, 5 Auth Flow, Portal Publik]
    F5 --> F6[Fase 6: 7 Halaman Admin Platform]
    F6 --> F7[Fase 7: 9 Modul Admin Masjid]
    F7 --> F8[Fase 8: Portal Jemaah 7 Tab + Eksplorasi Masjid + AppRouter]
    F8 --> F9[Fase 9: Vitest + Build + Cek Regresi Backend & Flutter]
    F9 --> F10[Fase 10: Finalisasi Dokumentasi & Serah Terima]
```

---

## 3. Aturan Kepatuhan Web Modern & Penjaga Kualitas

1. **Modal Aksesibel Native:** Seluruh modal dan dialog konfirmasi menggunakan tag `<dialog>` dibuka via `.showModal()` dengan CSS `overscroll-behavior: contain` dan `autofocus` pada tombol Batal untuk aksi destruktif.
2. **Tabel Penuh & Responsif:** Seluruh daftar tabel menggunakan komponen wrapper `.table-wrapper` (`w-full`, `overflow-auto`, `tabIndex={0}`, `role="region"`, sticky `thead`), memastikan nol ruang kosong tidak terpakai di tepi kanan.
3. **Validasi Formulir Bertahap:** Pesan kesalahan validasi hanya tampil setelah blur/submit (`:user-invalid` / `.user-invalid-fallback`) dengan petunjuk format di atas input.
4. **Paritas Penuh & Tanpa Regresi:** Seluruh fitur aplikasi lama dipertahankan; kode Flutter `lib/` serta backend `backend/` dan MySQL tetap utuh.

