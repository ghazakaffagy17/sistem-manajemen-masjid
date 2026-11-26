# Dokumentasi Dependensi — IMARUNA

**Tanggal Pembaruan:** 21 November 2026

---

## 1. Dependensi Frontend React (`frontend/package.json`)

| Paket | Kategori | Fungsi Utama |
| :--- | :--- | :--- |
| `react`, `react-dom` | Runtime | Library inti antarmuka React |
| `react-router-dom` | Routing | Manajemen rute deklaratif & proteksi akses per role |
| `axios` | HTTP Client | Komunikasi REST API ke backend Express dengan interceptor JWT |
| `@tanstack/react-query` | Server State | Caching, refetch otomatis, dan sinkronisasi data API |
| `zustand` | Client State | State sesi autentikasi & state antarmuka ringan |
| `react-hook-form`, `zod`, `@hookform/resolvers` | Formulir | Pengelolaan form kompleks & validasi skema terstruktur |
| `lucide-react` | Ikonografi | Koleksi ikon vektor konsisten dan ringan |
| `recharts` | Visualisasi | Grafik batang/area/pie untuk Dashboard Platform, Performa, dan Keuangan |
| `clsx`, `tailwind-merge`, `class-variance-authority` | Styling Utility | Pembantu kelas Tailwind CSS dan varian komponen |
| `vite`, `@vitejs/plugin-react`, `typescript`, `tailwindcss` | Dev & Build | Bundler, kompiler TS, dan utility CSS |
| `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom` | Testing | Pengujian otomatis komponen, utilitas, dan store |

---

## 2. Dependensi Backend Express (`backend/package.json` — Dipertahankan Utuh)

| Paket | Versi Terpasang | Fungsi |
| :--- | :--- | :--- |
| `express` | `^4.19.2` | Framework server REST API |
| `mysql2` | `^3.9.7` | Driver koneksi pool MySQL |
| `bcryptjs` | `^2.4.3` | Hashing & verifikasi kata sandi (12 rounds default) |
| `jsonwebtoken` | `^9.0.2` | Penerbitan & verifikasi token Bearer JWT (`7d`) |
| `express-validator` | `^7.1.0` | Validasi payload request HTTP |
| `helmet` | `^7.1.0` | Header keamanan HTTP |
| `cors` | `^2.8.5` | Cross-Origin Resource Sharing untuk frontend web |
| `dotenv` | `^16.4.5` | Pembacaan konfigurasi `.env` |
| `uuid` | `^9.0.1` | Pembuatan ID unik entitas UUID |
| `jest`, `supertest` (dev) | `^29.7.0` / `^7.0.0` | Pengujian endpoint REST API backend |

---

## 3. Catatan Dependensi Frontend Flutter Legacy (Sudah Dihapus)

Setelah migrasi ke React.js selesai dan lulus pengujian, berkas dependensi Flutter Web legacy (`pubspec.yaml`, `pubspec.lock`, `lib/`, `web/`, `test/`) telah dihapus untuk merapikan repositori. Sebelum dihapus, aplikasi Flutter tercatat menggunakan SDK Dart/Flutter `^3.9.2` dengan paket `http: ^1.6.0`, `shared_preferences: ^2.5.5`, dan `flutter_lints: ^5.0.0`.

