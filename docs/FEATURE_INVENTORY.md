# Inventaris Fitur & Status Paritas Migrasi — IMARUNA

**Tanggal Pembaruan:** 21 November 2026  
**Acuan:** Audit Source Code `lib/` dan `backend/src/` -> Implementasi React di `frontend/src/`

Seluruh modul berikut telah selesai dimigrasikan dan diimplementasikan penuh di `frontend/src/` dengan paritas fungsional terhadap backend Express (`http://localhost:3001/api`).

| Domain | Fitur / Layar | Referensi Flutter Web | File React Implementasi (`frontend/src/`) | API Backend Terkait | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Publik** | Landing Page IMARUNA (revisi header & 3 kartu) | `landing_page.dart` | `features/landing/LandingPage.tsx` | — | `COMPLETED` |
| **Publik** | Portal Tamu / Publik (5 Tab + QRIS tanpa `founded_year`) | `public_portal_screen.dart` | `features/public-portal/PublicPortalPage.tsx` | `GET /api/public/*` | `COMPLETED` |
| **Auth** | Login Admin Platform | `platform_admin_login_screen.dart` | `features/authentication/PlatformAdminLoginPage.tsx` | `POST /api/auth/login` | `COMPLETED` |
| **Auth** | Login Admin Masjid | `mosque_admin_login_screen.dart` | `features/authentication/MosqueAdminLoginPage.tsx` | `POST /api/auth/login` | `COMPLETED` |
| **Auth** | Login Jemaah | `jemaah_login_screen.dart` | `features/authentication/JemaahLoginPage.tsx` | `POST /api/auth/login` | `COMPLETED` |
| **Auth** | Registrasi Jemaah Baru | `jemaah_register_screen.dart` | `features/authentication/JemaahRegisterPage.tsx` | `POST /api/auth/register`, `GET /api/public/mosques` | `COMPLETED` |
| **Auth** | Registrasi Masjid Baru & Permohonan Akses Takmir | `mosque_registration_screen.dart` | `features/authentication/MosqueRegistrationPage.tsx` | `POST /api/auth/register-mosque`, `GET /api/public/mosques` | `COMPLETED` |
| **Admin Platform** | Dashboard Platform (KPI, grafik Recharts, masjid terbaru, login log) | `platform_dashboard_screen.dart` | `features/platform-admin/PlatformDashboardPage.tsx` | `GET /api/dashboard/platform` | `COMPLETED` |
| **Admin Platform** | Manajemen Data Masjid (CRUD, pencarian, filter, Detail QRIS `<dialog>`) | `mosque_management_screen.dart` | `features/platform-admin/MosqueManagementPage.tsx` | `GET/POST/PUT/DELETE /api/mosques` | `COMPLETED` |
| **Admin Platform** | Manajemen Pengguna & Riwayat Login | `user_management_screen.dart` | `features/platform-admin/UserManagementPage.tsx` | `GET/POST/PUT/DELETE /api/users`, `/api/users/login-history` | `COMPLETED` |
| **Admin Platform** | Katalog Modul Sistem (9 Modul Non-Tier) | `system_modules_screen.dart` | `features/platform-admin/SystemModulesPage.tsx` | `GET /api/modules` | `COMPLETED` |
| **Admin Platform** | Konfigurasi Modul Lintas Masjid | `platform_module_config_screen.dart` | `features/platform-admin/PlatformModuleConfigPage.tsx` | `GET /api/mosques`, `GET/PUT /api/mosques/:id/modules` | `COMPLETED` |
| **Admin Platform** | Performa Sistem & Telemetri (Recharts) | `platform_performance_screen.dart` | `features/platform-admin/PlatformPerformancePage.tsx` | `GET /api/dashboard/platform` + telemetri klien | `COMPLETED` |
| **Admin Platform** | Pengaturan Platform | `platform_settings_screen.dart` | `features/platform-admin/PlatformSettingsPage.tsx` | `PUT /api/auth/profile`, `POST /api/auth/change-password` | `COMPLETED` |
| **Admin Masjid** | Dashboard Masjid (KPI, kas Recharts, agenda) | `mosque_dashboard_screen.dart` | `features/mosque-admin/MosqueDashboardPage.tsx` | `GET /api/dashboard/mosque/:id` | `COMPLETED` |
| **Admin Masjid** | Profil Masjid & Upload/Kelola Barcode QRIS | `mosque_profile_screen.dart` | `features/mosque-admin/MosqueProfilePage.tsx` | `GET/PUT /api/mosques/:id` | `COMPLETED` |
| **Admin Masjid** | Manajemen Kegiatan Masjid (CRUD + status + publik/internal) | `activity_management_screen.dart` | `features/mosque-admin/ActivityManagementPage.tsx` | `GET/POST/PUT/DELETE /api/mosques/:id/activities` | `COMPLETED` |
| **Admin Masjid** | Jadwal Imam, Muazin & Khatib (CRUD + guard 409) | `prayer_schedule_screen.dart` | `features/mosque-admin/PrayerSchedulePage.tsx` | `GET/POST/PUT/DELETE /api/mosques/:id/schedules` | `COMPLETED` |
| **Admin Masjid** | Jadwal Kajian & Pembicara | `study_session_screen.dart` | `features/mosque-admin/StudySessionPage.tsx` | `GET/POST/PUT/DELETE /api/mosques/:id/study-sessions` | `COMPLETED` |
| **Admin Masjid** | Manajemen Keuangan Masjid (Ringkasan, Tambah, Hapus) | `finance_management_screen.dart` | `features/mosque-admin/FinanceManagementPage.tsx` | `GET/POST/DELETE /api/mosques/:id/finances`, `/summary` | `COMPLETED` |
| **Admin Masjid** | Informasi Publik & Pengumuman | `public_info_management_screen.dart` | `features/mosque-admin/PublicInfoManagementPage.tsx` | `GET/POST/PUT/DELETE /api/mosques/:id/announcements` | `COMPLETED` |
| **Admin Masjid** | Konfigurasi Modul Masjid | `mosque_module_config_screen.dart` | `features/mosque-admin/MosqueModuleConfigPage.tsx` | `GET/PUT /api/mosques/:id/modules` | `COMPLETED` |
| **Admin Masjid** | Pengaturan Akun Takmir (auto-sync `takmir_leader`) | `account_settings_screen.dart` | `features/mosque-admin/AccountSettingsPage.tsx` | `PUT /api/auth/profile`, `POST /api/auth/change-password` | `COMPLETED` |
| **Jemaah** | Portal Jemaah (7 Tab: KTA, Kegiatan Saya, Agenda + Daftar, Pengumuman, Masjid Saya & Eksplorasi, Feed Update, Notifikasi + QRIS) | `jemaah_portal_screen.dart`, `mosque_explorer_screen.dart` | `features/jemaah-portal/JemaahPortalPage.tsx` | `/api/follows/*`, `/api/notifications/*`, `/api/public/*`, `/api/mosques/:id/activities/:aid/register`, `/api/auth/profile` | `COMPLETED` |
