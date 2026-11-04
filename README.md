# Sistem Manajemen Masjid Berbasis Web (Frontend Flutter Web)

> **Judul Tugas Akhir:**  
> *"Pengembangan Sistem Manajemen Masjid Berbasis Web dengan Arsitektur Modular dan Evaluasi Performa Menggunakan Agile"*

Aplikasi frontend berbasis **Flutter Web** dengan arsitektur modular yang dirancang untuk mengelola multi-masjid dalam satu platform terpadu. Sistem ini memberikan kemandirian penuh bagi setiap masjid untuk mengaktifkan modul yang dibutuhkannya **tanpa klasifikasi tier/paket bertingkat (bebas Tier 1, Tier 2, atau Tier 3)**.

---

## 🕌 Karakteristik Utama Sistem

1. **Multi-Tenant (Multi-Masjid):**
   - Setiap masjid memiliki identitas, alamat, data operasional, keuangan, dan konfigurasi modul tersendiri.
   - Sedia 3 data demonstrasi dengan tipe berbeda:
     - **Masjid Raya Al-Falah** (Masjid Umum / Raya Kota)
     - **Masjid Kampus Ulul Albab** (Masjid Kampus / Pendidikan)
     - **Masjid Pesantren Darul Huda** (Masjid Lingkungan Pesantren)

2. **Arsitektur Modular Bebas Tier:**
   - Tidak ada paket langganan atau pengelompokan tier.
   - Modul operasional (Keuangan, Agenda Kegiatan, Publikasi, Zakat/Infaq, Inventaris, TPQ, Perpustakaan) dapat diaktifkan/dinonaktifkan secara independen per masjid.

3. **Tiga Peran Pengguna (Role-Based Access):**
   - **Admin Platform:** Mengelola seluruh entitas masjid, pengguna, katalog modul, dan konfigurasi modul per masjid.
   - **Admin Masjid (Takmir):** Mengelola operasional masjid terpilih (buku kas format Rupiah, agenda kegiatan dakwah, profil, pengumuman jemaah, dan konfigurasi modul masjid).
   - **Publik / Jemaah:** Portal publik tanpa login dengan jadwal shalat, agenda pengajian, warta jemaah, serta informasi kontak dan rekening donasi.

4. **Desain UI/UX Modern & Profesional:**
   - Palet warna hijau tua (*Islamic Emerald* `#0D5C3A`), putih, netral modern, dan aksen hijau muda/mint.
   - Material 3 dengan tata letak adaptif/responsif (Desktop sidebar, mobile drawer).
   - Dialog konfirmasi untuk tindakan penting, status badge, dan notifikasi feedback.

---

## 📂 Struktur Direktori Proyek

```
lib/
├── main.dart                          # Titik masuk aplikasi Flutter
├── app.dart                           # Root widget MasjidApp & ListenableBuilder AppState
├── core/
│   ├── constants/
│   │   ├── api_endpoints.dart         # Konfigurasi terpusat URL REST API Express.js
│   │   ├── app_colors.dart            # Palet warna hijau tua & netral modern
│   │   └── app_constants.dart         # Metadata platform & judul tugas akhir
│   ├── theme/
│   │   └── app_theme.dart             # Konfigurasi Material 3 (CardThemeData, DialogThemeData)
│   ├── utils/
│   │   ├── currency_formatter.dart    # Format Rupiah Indonesia (e.g. Rp 14.750.000)
│   │   ├── date_formatter.dart        # Format penanggalan & waktu bahasa Indonesia
│   │   └── responsive_layout.dart     # Pembantu layout Desktop, Tablet, & Mobile
│   └── widgets/
│       ├── confirmation_dialog.dart   # Dialog konfirmasi aksi destruktif / kritis
│       ├── custom_card.dart           # Kartu konten serbaguna
│       ├── data_table_wrapper.dart    # Tabel data responsif dengan pagination & empty state
│       ├── empty_state_view.dart      # Tampilan saat data kosong / hasil pencarian nihil
│       ├── notification_toast.dart    # Feedback notifikasi (sukses, peringatan, error)
│       ├── search_filter_bar.dart     # Input pencarian, dropdown filter, & tombol aksi
│       ├── stat_card.dart             # Kartu ringkasan metrik dashboard
│       └── status_badge.dart          # Pill status semantik (Aktif, Pemasukan, dll)
├── models/
│   ├── activity_model.dart            # Model agenda kegiatan dakwah & status
│   ├── announcement_model.dart        # Model warta & pengumuman jemaah
│   ├── finance_model.dart             # Model transaksi kas masuk/keluar (Rupiah)
│   ├── mosque_model.dart              # Model entitas profil masjid
│   ├── system_module_model.dart       # Model definisi modul & konfigurasi per masjid
│   └── user_model.dart                # Model akun pengguna & peran (Role)
├── repositories/
│   ├── activity_repository.dart       # Kontrak & implementasi repository kegiatan
│   ├── dummy_data.dart                # Dataset awal 3 masjid, agenda, kas, modul
│   ├── finance_repository.dart        # Kontrak & implementasi repository keuangan
│   ├── module_repository.dart         # Kontrak & implementasi repository modul
│   └── mosque_repository.dart         # Kontrak & implementasi repository masjid
├── services/
│   └── app_state.dart                 # State manager reaktif ChangeNotifier
└── features/
    ├── navigation/
    │   ├── admin_header.dart          # Header bar dengan role switcher & mosque picker
    │   ├── admin_shell_layout.dart    # Shell layout utama dengan sidebar & router
    │   └── admin_sidebar.dart         # Sidebar navigasi sesuai peran aktif
    ├── platform_admin/
    │   ├── mosque_detail_dialog.dart  # Modal detail masjid & modul aktif
    │   ├── mosque_form_dialog.dart    # Form tambah & edit masjid
    │   ├── mosque_management_screen.dart # Tabel master data masjid & filter
    │   ├── platform_dashboard_screen.dart# Dashboard ringkasan ekosistem platform
    │   ├── platform_module_config_screen.dart # Konfigurasi modul granular per masjid
    │   ├── platform_settings_screen.dart# Info tugas akhir & uji endpoint API
    │   ├── system_modules_screen.dart # Katalog seluruh modul sistem
    │   ├── user_form_dialog.dart      # Form tambah & edit akun pengguna
    │   └── user_management_screen.dart# Tabel manajemen pengguna & hak akses
    ├── mosque_admin/
    │   ├── account_settings_screen.dart # Pengaturan profil akun takmir
    │   ├── activity_form_dialog.dart  # Form tambah & edit kegiatan dakwah
    │   ├── activity_management_screen.dart # Tabel kegiatan & filter status
    │   ├── announcement_form_dialog.dart# Form penerbitan warta jemaah
    │   ├── finance_form_dialog.dart   # Form pencatatan kas masuk & keluar
    │   ├── finance_management_screen.dart # Buku kas format Rupiah & rekap saldo
    │   ├── mosque_dashboard_screen.dart # Dashboard operasional masjid terpilih
    │   ├── mosque_module_config_screen.dart # Kustomisasi modul mandiri takmir
    │   ├── mosque_profile_screen.dart # Pengelolaan identitas & rekening donasi
    │   └── public_info_management_screen.dart # Pengelolaan warta & pratinjau publik
    └── public_portal/
        └── public_portal_screen.dart  # Portal jemaah (jadwal shalat, profil, infaq)
```

---

## 🚀 Cara Menjalankan Aplikasi

### 1. Menjalankan di Mode Pengembangan (Dev Server)
Pastikan Flutter SDK terpasang di komputer Anda:
```bash
# Menjalankan langsung di Google Chrome
flutter run -d chrome
```

### 2. Menjalankan Hasil Build Web (Production Bundle)
Proyek telah selesai dikompilasi ke dalam folder `build/web`:
```bash
# Menjalankan web server lokal pada port 8080
python3 -m http.server 8080 --directory build/web
```
Buka browser pada: **`http://localhost:8080`**.

### 3. Menjalankan Pengujian Otomatis (Testing)
```bash
# Menjalankan static analysis (0 issues)
flutter analyze

# Menjalankan unit tests dan widget tests (12 tests)
flutter test
```

---

## 🔄 Simulasi Pergantian Peran (Demo Sidang Tugas Akhir)

Pada pojok kanan atas (*Header Bar*), terdapat tombol **Simulasi Ganti Peran**:
- **👑 Admin Platform:** Mengakses dashboard pusat, manajemen seluruh masjid, pengguna, katalog modul, dan pengaturan platform.
- **🕌 Admin Masjid:** Mengakses dashboard operasional masjid yang sedang dipilih, manajemen kegiatan, buku kas keuangan format Rupiah, dan konfigurasi modul mandiri.
- **🌐 Publik / Jemaah:** Mengakses portal publik (jadwal shalat 5 waktu, agenda pengajian, warta jemaah, dan info rekening infaq tanpa menampilkan buku kas internal).

Terdapat juga **Pemilih Masjid** di header untuk berganti konteks pengelolaan antar-masjid secara langsung.
# sistem-manajemen-masjid
