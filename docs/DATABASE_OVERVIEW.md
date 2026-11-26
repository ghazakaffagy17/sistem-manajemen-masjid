# Gambaran Umum Database MySQL — IMARUNA

**Nama Database:** `IMARUNA_db`  
**Skema Sumber:** `backend/migrations/001_initial_schema.sql`  
**Data Seeder:** `backend/seeds/run_seeds.js`

---

## 1. Inventaris 14 Tabel MySQL

Seluruh struktur database dipertahankan tanpa modifikasi dalam migrasi React.

| No | Nama Tabel | Peran & Deskripsi Singkat |
| :--- | :--- | :--- |
| 1 | `mosques` | Master entitas masjid: `id`, `name`, `type`, `address`, `city`, `province`, `postal_code`, `phone`, `email`, `website`, `description`, `takmir_leader`, `bank_name`, `bank_account`, `qris_image LONGTEXT NULL`, `is_active`, `is_verified`, `deleted_at`. |
| 2 | `users` | Akun seluruh peran (`ADMIN_PLATFORM`, `ADMIN_MASJID`, `JEMAAH`), menyimpan `mosque_id`, `password_hash`, `membership_number`, `is_active`, `last_login`, `deleted_at`. |
| 3 | `login_histories` | Log historis autentikasi pengguna (`user_id`, waktu login, status/IP). |
| 4 | `system_modules` | 9 baris katalog modul sistem bawaan platform (`id`, `code`, `name`, `description`, `category`, `icon_name`, `is_system_core`, `sort_order`). |
| 5 | `mosque_module_configs` | Tabel pivot status aktif/nonaktif modul (`is_enabled`) per masjid (`mosque_id`, `module_id`). |
| 6 | `activities` | Data kegiatan & acara masjid (kategori, lokasi, waktu mulai/selesai, kuota, status). |
| 7 | `activity_registrations` | Pendaftaran jemaah pada kegiatan masjid tertentu (`activity_id`, `user_id`). |
| 8 | `announcements` | Pengumuman resmi masjid (prioritas, status publikasi, pin). |
| 9 | `finance_categories` | Referensi kategori pemasukan dan pengeluaran kas masjid. |
| 10 | `finances` | Transaksi kas masjid (`type` Pemasukan/Pengeluaran, `amount DECIMAL(15,2)`, kategori, tanggal, pencatat). |
| 11 | `prayer_schedules` | Jadwal petugas ibadah sholat (Tanggal, Waktu Sholat, Imam, Muazin, Khatib). |
| 12 | `study_sessions` | Jadwal kajian keislaman (judul, pembicara/ustadz, kategori, hari/tanggal, jam, lokasi, status). |
| 13 | `mosque_follows` | Relasi follow jemaah (`user_id`) terhadap masjid (`mosque_id`). |
| 14 | `notifications` | Notifikasi otomatis ke jemaah follower ketika masjid merilis kegiatan, pengumuman, jadwal, atau kajian baru. |

---

## 2. Diagram Relasi Antar-Entitas (ERD Konseptual)

```mermaid
erDiagram
    MOSQUES ||--o{ USERS : "memiliki anggota/takmir"
    MOSQUES ||--o{ MOSQUE_MODULE_CONFIGS : "konfigurasi"
    SYSTEM_MODULES ||--o{ MOSQUE_MODULE_CONFIGS : "diaktifkan di"
    MOSQUES ||--o{ ACTIVITIES : "menyelenggarakan"
    ACTIVITIES ||--o{ ACTIVITY_REGISTRATIONS : "diikuti oleh"
    USERS ||--o{ ACTIVITY_REGISTRATIONS : "mendaftar"
    MOSQUES ||--o{ ANNOUNCEMENTS : "menerbitkan"
    MOSQUES ||--o{ FINANCES : "mencatat kas"
    FINANCE_CATEGORIES ||--o{ FINANCES : "mengklasifikasi"
    MOSQUES ||--o{ PRAYER_SCHEDULES : "menjadwalkan"
    MOSQUES ||--o{ STUDY_SESSIONS : "mengadakan"
    MOSQUES ||--o{ MOSQUE_FOLLOWS : "diikuti"
    USERS ||--o{ MOSQUE_FOLLOWS : "mengikuti"
    USERS ||--o{ LOGIN_HISTORIES : "mencatat akses"
    USERS ||--o{ NOTIFICATIONS : "menerima"
```

---

## 3. Catatan Konversi Tipe Data di Frontend React

1. **Boolean MySQL (`TINYINT(1)`):** Field seperti `is_active`, `is_verified`, `is_enabled`, `is_pinned`, `is_published`, `is_read`, `is_system_core` dapat dikembalikan sebagai angka `1`/`0` maupun boolean `true`/`false`. Layer TypeScript React menormalisasi keduanya melalui helper `toBool()`.
2. **Angka Desimal (`DECIMAL(15,2)`):** Driver `mysql2` sering mengembalikan kolom `amount` atau agregat saldo sebagai string numerik (mis. `"1500000.00"`). Helper `toNumber()` pada `frontend/src/utils/formatters.ts` melakukan parsing aman sebelum dijumlahkan atau diformat sebagai Rupiah (`Rp`).
3. **Kolom `qris_image`:** Bertipe `LONGTEXT NULL` sehingga mampu menyimpan data gambar Base64 Data URI langsung maupun URL gambar publik. Backend sudah mendukung payload JSON hingga `10mb` di `backend/src/app.js`.
4. **Alias ID Masjid Seeder:** Sistem backend mendukung mapping alias `msq_01`, `msq_02`, `msq_03` ke ID penuh seed (`seed-mosque-alfalah-0001`, `seed-mosque-ululalbab-02`, `seed-mosque-darulhuda-03`).

