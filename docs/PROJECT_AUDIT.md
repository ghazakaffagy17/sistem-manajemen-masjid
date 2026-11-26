# Audit Proyek Menyeluruh — IMARUNA

**Tanggal Audit:** 21 November 2026  
**Objek Audit:** Backend (`backend/`), Frontend Flutter Web (`lib/`), Konfigurasi Proyek (`pubspec.yaml`, `backend/package.json`).

---

## 1. Struktur Direktori Proyek Saat Ini

```text
sistem-manajemen-masjid/
├── backend/                          # Backend Node.js + Express.js (TIDAK DIUBAH)
│   ├── migrations/
│   │   └── 001_initial_schema.sql    # Definisi 14 tabel MySQL IMARUNA_db
│   ├── seeds/
│   │   └── run_seeds.js              # Seeder 3 masjid, 6 akun demo, 9 modul sistem
│   ├── src/
│   │   ├── app.js                    # Konfigurasi Helmet, CORS, JSON 10mb, routing /api
│   │   ├── server.js                 # Entry point server Express
│   │   ├── config/index.js           # Konfigurasi env, DB, JWT, rate limit
│   │   ├── database/                 # Koneksi mysql2 pool & runner migrasi
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js    # authenticate, authorize, tenantIsolation
│   │   │   └── validate.middleware.js
│   │   ├── modules/                  # 13 modul domain REST API
│   │   └── utils/response.js         # Helper format JSON standar
│   └── package.json
├── lib/                              # Frontend Flutter Web Lama (DIPERTAHANKAN UTUH)
│   ├── app.dart
│   ├── main.dart
│   ├── core/                         # constants, theme, utils, widgets (10 widget)
│   ├── features/
│   │   ├── landing/landing_page.dart
│   │   ├── auth/                     # 5 layar login/registrasi
│   │   ├── navigation/               # admin_shell_layout, admin_sidebar, admin_header
│   │   ├── platform_admin/           # 7 layar + 3 dialog
│   │   ├── mosque_admin/             # 9 modul layar + 4 dialog
│   │   ├── public_portal/public_portal_screen.dart
│   │   └── jemaah_portal/            # jemaah_portal_screen, mosque_explorer_screen
│   ├── models/                       # 9 file model Dart
│   ├── repositories/                 # dummy_data + repo abstrak + 4 http repo
│   └── services/                     # api_service, api_app_state, app_state
├── docs/                             # Dokumentasi proyek (17 file Markdown)
├── frontend/                         # Target Frontend Baru React.js + Vite + TS
└── pubspec.yaml                      # Konfigurasi Flutter SDK ^3.9.2
```

---

## 2. Hasil Audit Backend (`backend/`)

### 2.1 Konfigurasi & Middleware
- **Port & Environment:** Default port `5000` di `backend/src/config/index.js`, dioverride ke port `3001` via `.env` (terverifikasi aktif pada `http://localhost:3001/api/health` yang mengembalikan `{"status":"OK","env":"development"}`).
- **Keamanan & Payload:** `helmet`, `cors` (mengizinkan seluruh origin pada `env === 'development'`), dan `express.json({ limit: '10mb' })` pada `backend/src/app.js` — memungkinkan pengiriman `qris_image` Base64 via `PUT /api/mosques/:mosqueId`.
- **Autentikasi & Multi-Tenant (`backend/src/middlewares/auth.middleware.js`):**
  - `authenticate`: Memverifikasi Bearer JWT dan memeriksa baris di tabel `users` (`is_active` dan `deleted_at IS NULL`).
  - `authorize(...roles)`: Membatasi akses berdasarkan `ADMIN_PLATFORM`, `ADMIN_MASJID`, `JEMAAH`.
  - `tenantIsolation`: Mengizinkan `ADMIN_PLATFORM` mengakses seluruh masjid; membatasi `ADMIN_MASJID` hanya ke `mosque_id` di JWT-nya; mendukung alias ID lama (`msq_01`, `msq_02`, `msq_03`); memastikan masjid aktif (`is_active` & `deleted_at IS NULL`); menyuntikkan `req.verifiedMosqueId`.

### 2.2 Inventaris Modul API Backend (13 Modul)
Seluruh endpoint terpasang di bawah awalan `/api`:
1. `auth` (`/api/auth`): login, me, register jemaah, register-mosque, change-password, update profile (`ADMIN_MASJID` sekaligus menyinkronkan `takmir_leader` pada tabel `mosques`).
2. `mosques` (`/api/mosques`): daftar & detail masjid, buat masjid, ubah profil masjid (termasuk `qris_image`), soft-delete masjid secara cascade ke user/entitas terkait, serta konfigurasi modul per masjid.
3. `users` (`/api/users`): khusus `ADMIN_PLATFORM`; daftar pengguna, `GET /login-history`, detail, tambah, ubah, dan soft-delete pengguna tanpa menghapus masjidnya.
4. `modules` (`/api/modules`): daftar & detail `system_modules` (9 baris di MySQL).
5. `activities` (`/api/mosques/:mosqueId/activities`): CRUD kegiatan + registrasi/batal registrasi jemaah + pemicu notifikasi follower (`_notifyFollowers`).
6. `announcements` (`/api/mosques/:mosqueId/announcements`): CRUD pengumuman + pemicu notifikasi follower.
7. `finances` (`/api/mosques/:mosqueId/finances`): `GET /`, `GET /summary`, `POST /`, dan `DELETE /:financeId`. *(Catatan: Belum tersedia endpoint `PUT /:financeId` untuk pembaruan entri keuangan).*
8. `schedules` (`/api/mosques/:mosqueId/schedules`): CRUD jadwal imam/muazin/khatib + pengecekan konflik duplikasi (HTTP `409`) + pemicu notifikasi follower.
9. `study_sessions` (`/api/mosques/:mosqueId/study-sessions`): CRUD jadwal kajian + pemicu notifikasi follower.
10. `follows` (`/api/follows`): khusus `JEMAAH`; follow/unfollow masjid, daftar masjid diikuti, cek status follow, dan feed aktivitas gabungan.
11. `notifications` (`/api/notifications`): daftar notifikasi jemaah, hitung belum dibaca, tandai satu/semua sudah dibaca.
12. `dashboard` (`/api/dashboard`): ringkasan agregasi `GET /platform` dan `GET /mosque/:mosqueId`.
13. `public` (`/api/public`): endpoint publik tanpa autentikasi untuk masjid (termasuk `qris_image`, `bank_account`, `bank_name`), kegiatan, pengumuman, jadwal sholat, dan kajian.

---

## 3. Hasil Audit Frontend Flutter Web (`lib/`)

### 3.1 Konfigurasi & State Global
- **Dependensi (`pubspec.yaml`):** Menggunakan `http: ^1.6.0`, `shared_preferences: ^2.5.5`, dan `flutter_lints: ^5.0.0`.
- **State Manager (`lib/services/api_app_state.dart` & `lib/services/api_service.dart`):** Mengelola token JWT (`SharedPreferences`), user login, pemilihan masjid aktif (`selectedMosqueId`), data daftar per entitas, notifikasi, dan fallback saat respons offline.

### 3.2 Modul Halaman & Dialog Teridentifikasi
- **Landing & Publik:** `landing_page.dart`, `public_portal_screen.dart`
- **Autentikasi & Registrasi (5 Alur):** `platform_admin_login_screen.dart`, `mosque_admin_login_screen.dart`, `jemaah_login_screen.dart`, `jemaah_register_screen.dart`, `mosque_registration_screen.dart`
- **Navigasi Shell:** `admin_shell_layout.dart`, `admin_sidebar.dart`, `admin_header.dart`
- **Admin Platform (7 Layar + 3 Dialog):** `platform_dashboard_screen.dart`, `mosque_management_screen.dart` (`mosque_form_dialog.dart`, `mosque_detail_dialog.dart`), `user_management_screen.dart` (`user_form_dialog.dart`), `system_modules_screen.dart`, `platform_module_config_screen.dart`, `platform_performance_screen.dart`, `platform_settings_screen.dart`
- **Admin Masjid (9 Layar + 4 Dialog):** `mosque_dashboard_screen.dart`, `mosque_profile_screen.dart`, `activity_management_screen.dart` (`activity_form_dialog.dart`), `schedules/prayer_schedule_screen.dart` (`prayer_schedule_form_dialog.dart`), `study_sessions/study_session_screen.dart` (`study_session_form_dialog.dart`), `finance_management_screen.dart` (`finance_form_dialog.dart`), `public_info_management_screen.dart` (`announcement_form_dialog.dart`), `mosque_module_config_screen.dart`, `account_settings_screen.dart`
- **Portal Jemaah:** `jemaah_portal_screen.dart`, `mosque_explorer_screen.dart`

---

## 4. Temuan Gap, Masalah Lama, dan Ketentuan Revisi UI

1. **Gap Backend yang Tidak Boleh Diubah:**
   - Tidak adanya `PUT /api/mosques/:mosqueId/finances/:financeId` -> Di React, entri keuangan mendukung Tambah (`POST`) dan Hapus (`DELETE`) sesuai kapabilitas backend sebenarnya.
   - `POST /api/auth/register-mosque` langsung membuat masjid dengan status aktif (`is_active=1, is_verified=1`) di controller meskipun respons JSON menyebut `PENDING_VERIFICATION`.
   - Tab 2 *"Ajukan Akses ke Masjid Terdaftar"* pada `mosque_registration_screen.dart` belum memiliki endpoint backend khusus; React mempertahankan alur pencatatan permohonan klien yang transparan hingga endpoint tersedia.
   - `platform_performance_screen.dart` menggunakan telemetri terukur sisi frontend/simulasi karena tidak ada `/api/telemetry` di backend.
   - Tabel `system_modules` memiliki 9 baris kolom metadata dasar tanpa kolom array fitur rinci; React menggabungkan data DB real dengan peta deskripsi fitur (`utils/moduleCatalog.ts`).
2. **Konversi Tipe Data MySQL:** `TINYINT(1)` dari `mysql2` dapat hadir sebagai `1`/`0` maupun `true`/`false`, dan `DECIMAL(15,2)` pada transaksi keuangan dapat berupa string numerik atau angka — wajib dinormalisasi pada layer API/formatter React.
3. **Revisi UI/UX Terbaru yang Wajib Dipertahankan pada Migrasi React:**
   - Branding menyeluruh menggunakan **IMARUNA** (`#0B5137` dark green, `#0F6B48` primary green, `#168354` secondary green, `#D97706` amber, `#F7F9FC` background).
   - **Landing Page:** Pojok kanan atas header **hanya** menampilkan tombol **"Portal Tamu"** (hapus tombol "KTA Jemaah" dan "Admin Masjid"). Kartu **Publik / Jamaah** pada bagian arsitektur sistem **hanya** menampilkan *"Login Jemaah Terdaftar"* dan *"Daftar sebagai Jemaah"* (hapus tautan *"Jelajahi sebagai Tamu"*).
   - **Tampilan Daftar Penuh:** Semua tabel, grid, dan kartu pada Admin Platform, Admin Masjid, dan Portal Jemaah/Publik menggunakan `w-full` secara proporsional tanpa ruang kosong di sisi kanan.
   - **Fitur QRIS/Barcode:** Pengelolaan unggah/ganti/hapus/URL/preset gambar QRIS di Profil Masjid Admin Masjid (`qris_image`) dan penayangannya lengkap dengan fitur salin nomor rekening & perbesar gambar QRIS di Portal Publik, Portal Jemaah, dan Dialog Detail Masjid Admin Platform.
   - **Penghapusan Field Tahun Berdiri:** Informasi `founded_year` tidak ditampilkan pada Detail Masjid maupun Profil Masjid di Portal Publik.

