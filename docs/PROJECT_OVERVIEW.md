# Gambaran Umum Proyek — IMARUNA

**Tanggal Pembaruan:** 21 November 2026  
**Nama Merek:** IMARUNA  
**Kategori:** Terhubung dalam Kebaikan *(Integrated Digital Mosque Ecosystem)*

---

## 1. Filosofi & Identitas Merek

**IMARUNA** terinspirasi dari konsep *Imarah* — upaya memakmurkan, merawat, dan memberdayakan fungsi masjid bagi kemaslahatan umat.

- **Tagline Utama:** *"Memakmurkan Masjid, Menguatkan Umat."*
- **Tagline Sekunder:** *"One Ecosystem. Endless Goodness."*
- **Positioning:** Platform teknologi tata kelola masjid multi-tenant yang modern, terpercaya, elegan, dan terintegrasi untuk menjembatani pengurus takmir, pengelola platform pusat, jemaah terdaftar, dan masyarakat umum.

---

## 2. Peran Pengguna & Ruang Lingkup Ekosistem

Platform IMARUNA melayani empat kategori aktor dalam satu ekosistem terpadu:

| Aktor / Peran | Kode Role Backend | Ruang Lingkup Akses & Kemampuan Utama |
| :--- | :--- | :--- |
| **Admin Platform** | `ADMIN_PLATFORM` | Tata kelola multi-masjid terpusat, CRUD master data masjid, CRUD pengguna & riwayat login, manajemen katalog modul sistem, konfigurasi modul lintas masjid, pemantauan performa sistem, dan pengaturan platform. |
| **Admin Masjid (Takmir)** | `ADMIN_MASJID` | Terisolasi ke masjid miliknya (`tenantIsolation`). Mengelola profil masjid & barcode/QRIS donasi, kegiatan masjid, jadwal imam/muazin/khatib, jadwal kajian rutin, pencatatan keuangan kas, pengumuman & informasi publik, konfigurasi modul aktif, serta pengaturan akun pribadi. |
| **Jemaah Terdaftar** | `JEMAAH` | Portal khusus Jemaah + Kartu Tanda Anggota (KTA) digital (`membership_number`), eksplorasi & follow/unfollow masjid, feed pembaruan masjid yang diikuti, notifikasi interaktif, pendaftaran kegiatan masjid, akses jadwal sholat/kajian, serta informasi donasi/rekening & QRIS. |
| **Publik / Portal Tamu** | Tidak memerlukan autentikasi | Akses baca terbuka ke direktori masjid terverifikasi, profil lengkap masjid beserta rekening bank & QRIS, jadwal imam/khatib, kajian, kegiatan mendatang, dan pengumuman publik tanpa login. |

---

## 3. Tujuan Migrasi Frontend (Flutter Web ke React.js)

Antarmuka awal dibangun di atas **Flutter Web** (`lib/`). Migrasi total frontend ke **React.js + TypeScript + Tailwind CSS** dalam direktori `frontend/` dilakukan dengan tujuan strategis berikut:

1. **Maintainability Lebih Tinggi:** Pemisahan jelas antara tipe TypeScript, layer layanan API (`services/`), state client (`stores/`), server-state cache (`TanStack Query`), komponen UI reusable, dan fitur per domain.
2. **Standar Web Modern & Aksesibilitas:** Memanfaatkan DOM semantik native (`<dialog>`, `<table>`, `:user-invalid`, `overscroll-behavior: contain`) yang memberikan dukungan pembaca layar, navigasi keyboard, seleksi teks, serta SEO/rendering DOM yang optimal di browser desktop maupun mobile.
3. **Konsistensi Visual & Layout Penuh:** Seluruh halaman daftar tabel dan kartu mengisi ruang konten hingga ke sisi kanan secara proporsional dengan perilaku responsif yang terprediksi.
4. **Kemudahan Pengujian & Pengembangan Berkelanjutan:** Pengujian unit dan komponen otomatis menggunakan **Vitest + React Testing Library**, serta ekosistem React yang mempercepat penambahan modul baru tanpa menyentuh logika backend ataupun skema MySQL.

---

## 4. Aturan Non-Destruktif yang Dipatuhi

1. Backend Node.js + Express.js (`backend/`) tidak diubah logika bisnis maupun endpoint-nya.
2. Struktur tabel MySQL (`backend/migrations/001_initial_schema.sql`) dan data produksi tidak diubah.
3. Source code Flutter Web (`lib/`, `web/`, `test/`, `pubspec.yaml`) tetap dipertahankan secara utuh.
4. Tidak menggunakan data dummy statis sebagai pengganti data produksi REST API (kecuali fallback label metadata modul atau simulasi telemetri yang memang belum memiliki endpoint di backend, yang didokumentasikan secara transparan di [BUG_TRACKING.md](./BUG_TRACKING.md)).

