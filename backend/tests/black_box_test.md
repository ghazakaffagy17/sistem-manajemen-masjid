# DOKUMENTASI BLACK BOX TESTING — SISTEM MANAJEMEN MASJID

Dokumen ini mencatat rancangan skenario pengujian fungsional dan pengujian keamanan (*Black Box Testing*) untuk sistem backend dan frontend Sistem Manajemen Masjid Berbasis Web (Arsitektur Multi-Tenant Shared Database, Shared Schema).

---

## 1. Lingkungan Pengujian
- **Platform**: macOS (Darwin 24.3.0)
- **Backend API**: Node.js v20+, Express.js, port 3001
- **Database**: MariaDB / MySQL (socket `/tmp/mysql.sock`, DB: `IMARUNA_db`)
- **Frontend**: Flutter Web (SDK 3.38+)
- **Test Runner**: Jest (v29+), Flutter Test SDK

---

## 2. Kredensial Pengujian (Data Uji Seed)

| Peran | Akun Email | Password | Konteks Tenant / Entitas |
|---|---|---|---|
| ADMIN_PLATFORM | `admin.platform@masjidhub.id` | `Demo@12345` | Global / Seluruh Ekosistem |
| ADMIN_MASJID | `takmir.alfalah@gmail.com` | `Demo@12345` | Masjid Raya Al-Falah (`seed-mosque-alfalah-0001`) |
| ADMIN_MASJID | `takmir.kampus@ululalbab.ac.id` | `Demo@12345` | Masjid Kampus Ulul Albab (`seed-mosque-ululalbab-02`) |
| ADMIN_MASJID | `zaim@darulhuda.sch.id` | `Demo@12345` | Masjid Pesantren Darul Huda (`seed-mosque-darulhuda-03`) |
| JAMAAH | `jemaah@masjidhub.id` | `Demo@12345` | Jemaah Al-Falah |
| JAMAAH | `siti@masjidhub.id` | `Demo@12345` | Jemaah Ulul Albab |

---

## 3. Matriks Skenario Uji Black Box

### Modul 1: Autentikasi & Otorisasi (Auth API)

| ID | Skenario Pengujian | Masukan (Input) | Ekspektasi Hasil | Hasil Aktual | Status |
|---|---|---|---|---|---|
| TC-AUTH-01 | Login valid Admin Platform | Email & password valid | HTTP 200, JWT token, role `ADMIN_PLATFORM` | Sesuai | **PASS** |
| TC-AUTH-02 | Login valid Admin Masjid | Email & password valid | HTTP 200, JWT token, role `ADMIN_MASJID`, `mosque_id` terasosiasi | Sesuai | **PASS** |
| TC-AUTH-03 | Login dengan password salah | Password keliru | HTTP 401 Unauthorized, pesan error kredensial | Sesuai | **PASS** |
| TC-AUTH-04 | Login dengan email tidak terdaftar | Email fiktif | HTTP 401 Unauthorized | Sesuai | **PASS** |
| TC-AUTH-05 | Login dengan input kosong | `email: ""` | HTTP 422 Unprocessable Entity | Sesuai | **PASS** |
| TC-AUTH-06 | Verifikasi token valid (`/api/auth/me`) | Bearer valid | HTTP 200, data profil user | Sesuai | **PASS** |
| TC-AUTH-07 | Verifikasi token tanpa bearer | Header Authorization kosong | HTTP 401 Unauthorized | Sesuai | **PASS** |

---

### Modul 2: Multi-Tenant Data Isolation & Security

| ID | Skenario Pengujian | Masukan (Input) | Ekspektasi Hasil | Hasil Aktual | Status |
|---|---|---|---|---|---|
| TC-SEC-01 | Admin Masjid 1 mencoba menambah kegiatan di Masjid 2 | POST `/api/mosques/{mosque2}/activities` dengan token Admin 1 | HTTP 403 Forbidden, isolasi tenant menolak akses | Sesuai | **PASS** |
| TC-SEC-02 | Admin Masjid 1 mencoba melihat buku kas Masjid 2 | GET `/api/mosques/{mosque2}/finances` dengan token Admin 1 | HTTP 403 Forbidden, akses finansial antar tenant dicegah | Sesuai | **PASS** |
| TC-SEC-03 | Admin Masjid 1 mencoba mencatat transaksi kas di Masjid 2 | POST `/api/mosques/{mosque2}/finances` dengan token Admin 1 | HTTP 403 Forbidden | Sesuai | **PASS** |
| TC-SEC-04 | Admin Masjid 1 mencoba membuat pengumuman di Masjid 2 | POST `/api/mosques/{mosque2}/announcements` dengan token Admin 1 | HTTP 403 Forbidden | Sesuai | **PASS** |
| TC-SEC-05 | Admin Masjid 1 mencoba menjadwalkan imam/muazin di Masjid 2 | POST `/api/mosques/{mosque2}/schedules` dengan token Admin 1 | HTTP 403 Forbidden | Sesuai | **PASS** |
| TC-SEC-06 | Admin Masjid 1 mencoba membuat jadwal kajian di Masjid 2 | POST `/api/mosques/{mosque2}/study-sessions` dengan token Admin 1 | HTTP 403 Forbidden | Sesuai | **PASS** |
| TC-SEC-07 | Admin Masjid 1 mencoba mengakses ringkasan dashboard Masjid 2 | GET `/api/dashboard/mosque/{mosque2}` dengan token Admin 1 | HTTP 403 Forbidden | Sesuai | **PASS** |
| TC-SEC-08 | Admin Masjid mencoba mengakses dashboard Platform | GET `/api/dashboard/platform` dengan token Admin 1 | HTTP 403 Forbidden (RBAC) | Sesuai | **PASS** |
| TC-SEC-09 | Jemaah mencoba memanipulasi kas masjid | POST `/api/mosques/{mosque1}/finances` dengan token Jemaah | HTTP 403 Forbidden (RBAC) | Sesuai | **PASS** |
| TC-SEC-10 | Jemaah mencoba membaca data seluruh pengguna | GET `/api/users` dengan token Jemaah | HTTP 403 Forbidden (RBAC) | Sesuai | **PASS** |
| TC-SEC-11 | Admin Platform mengakses dashboard Platform & Masjid | Token Admin Platform | HTTP 200 OK di kedua endpoint | Sesuai | **PASS** |

---

### Modul 3: Manajemen Operasional Masjid (Admin Masjid)

| ID | Fitur | Aksi Pengujian | Ekspektasi | Hasil Aktual | Status |
|---|---|---|---|---|---|
| TC-ADM-01 | Agenda Kegiatan | Tambah kegiatan baru via dialog | Data tersimpan di DB, status terencana | Sesuai | **PASS** |
| TC-ADM-02 | Agenda Kegiatan | Hapus kegiatan | Soft delete (`deleted_at` terisi) | Sesuai | **PASS** |
| TC-ADM-03 | Buku Kas | Catat kas masuk infaq | Total pemasukan & saldo bertambah | Sesuai | **PASS** |
| TC-ADM-04 | Buku Kas | Catat kas keluar listrik | Total pengeluaran bertambah, saldo berkurang | Sesuai | **PASS** |
| TC-ADM-05 | Pengumuman | Terbitkan warta baru | Tampil di daftar warta & portal jemaah | Sesuai | **PASS** |
| TC-ADM-06 | Pengumuman | Sematkan warta (pin) | `is_pinned = 1`, urutan paling atas | Sesuai | **PASS** |
| TC-ADM-07 | Jadwal Salat | Set penugasan imam/muazin | Tersimpan per tanggal & waktu salat | Sesuai | **PASS** |
| TC-ADM-08 | Jadwal Kajian | Set agenda kajian ustadz | Tersimpan dengan tanggal & tema | Sesuai | **PASS** |
| TC-ADM-09 | Dashboard Masjid | Muat statistik real-time | Rekap saldo, kegiatan, & warta tampil | Sesuai | **PASS** |

---

### Modul 4: Portal Jemaah & Akses Publik

| ID | Fitur | Aksi Pengujian | Ekspektasi | Hasil Aktual | Status |
|---|---|---|---|---|---|
| TC-JEM-01 | Jelajahi Masjid | Akses daftar masjid tanpa login | HTTP 200, daftar seluruh masjid aktif | Sesuai | **PASS** |
| TC-JEM-02 | Filter Jenis Masjid | Filter Masjid Umum / Kampus / Pesantren | Menampilkan masjid sesuai kategori | Sesuai | **PASS** |
| TC-JEM-03 | Follow Masjid | Klik ikuti masjid sebagai jemaah | Relasi `mosque_follows` bertambah | Sesuai | **PASS** |
| TC-JEM-04 | Unfollow Masjid | Batalkan ikuti masjid | Relasi dihapus, follower berkurang | Sesuai | **PASS** |
| TC-JEM-05 | Feed Pengumuman | Akses warta publik masjid | Menampilkan pengumuman publik (`is_public = 1`) | Sesuai | **PASS** |

---

## 4. Hasil Ringkasan Pengujian
- **Total Uji Otomatis Unit & Integrasi Backend**: 20/20 PASSED (Jest)
- **Total Uji Otomatis Frontend**: 21/21 PASSED (Flutter Test)
- **Analisis Statis Kode**: 0 Issues (Flutter Analyze)
- **Pengujian Performa k6**: 50 Virtual Users, 15,003 Requests, p95 = 360 ms (< 2000 ms), 0% Error Rate PASSED

