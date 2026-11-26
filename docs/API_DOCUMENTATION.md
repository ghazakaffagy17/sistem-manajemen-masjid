# Dokumentasi Kontrak REST API Backend — IMARUNA

**Base URL Development:** `http://localhost:3001/api`  
**Autentikasi:** JSON Web Token (JWT) melalui header HTTP `Authorization: Bearer <token>`

---

## 1. Format Amplop Respons JSON Standar

Sebagaimana diimplementasikan pada `backend/src/utils/response.js`:

- **Sukses Standar:**
```json
{
  "success": true,
  "message": "Pesan keberhasilan",
  "data": {}
}
```

- **Sukses Paginasi:**
```json
{
  "success": true,
  "message": "Berhasil mengambil data",
  "data": [],
  "meta": {
    "total": 25,
    "page": 1,
    "limit": 10,
    "totalPages": 3
  }
}
```

- **Respons Error:**
```json
{
  "success": false,
  "message": "Pesan kesalahan",
  "errors": [{ "msg": "Field wajib diisi", "path": "email" }]
}
```

---

## 2. Daftar Lengkap Endpoint Per Modul

### 2.1 Health Check
| Method | Endpoint | Auth | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Publik | Cek status server (`{"status":"OK","env":"development"}`) |

### 2.2 Autentikasi (`/api/auth`)
| Method | Endpoint | Auth | Payload / Query Utama |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Publik | `{ email, password }` -> mengembalikan `{ token, user }` |
| `GET` | `/api/auth/me` | JWT | Mengembalikan profil user yang sedang aktif |
| `POST` | `/api/auth/register` | Publik | Registrasi `JEMAAH`: `{ name, email, password, phone, mosque_id }` (`201`) |
| `POST` | `/api/auth/register-mosque` | Publik | Registrasi masjid + admin takmir (`201`): `{ mosque_name, mosque_type, address, city, province, postal_code?, contact_phone?, contact_email?, admin_name, admin_email, admin_password, admin_phone }` |
| `POST` | `/api/auth/change-password` | JWT | `{ current_password, new_password, confirm_password }` |
| `PUT` | `/api/auth/profile` | JWT | `{ name, phone?, email? }` (untuk `ADMIN_MASJID` menyinkronkan `takmir_leader` pada `mosques`) |

### 2.3 Masjid & Konfigurasi Modul (`/api/mosques`)
| Method | Endpoint | Auth & Role | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/mosques` | JWT | Daftar masjid |
| `GET` | `/api/mosques/:mosqueId` | JWT + `tenantIsolation` | Detail masjid termasuk `qris_image`, `bank_name`, `bank_account` |
| `POST` | `/api/mosques` | `ADMIN_PLATFORM` | Membuat entitas masjid baru |
| `PUT` | `/api/mosques/:mosqueId` | `ADMIN_PLATFORM`, `ADMIN_MASJID` (`tenantIsolation`) | Pembaruan profil masjid termasuk upload Base64/URL `qris_image` |
| `DELETE` | `/api/mosques/:mosqueId` | `ADMIN_PLATFORM` | Soft-delete cascade ke user dan entitas terkait masjid |
| `GET` | `/api/mosques/:mosqueId/modules` | JWT + `tenantIsolation` | Daftar status konfigurasi modul masjid |
| `PUT` | `/api/mosques/:mosqueId/modules/:moduleId` | `ADMIN_PLATFORM`, `ADMIN_MASJID` (`tenantIsolation`) | Mengaktifkan/menonaktifkan modul (`is_enabled`) |

### 2.4 Pengguna Sistem (`/api/users`) — Khusus `ADMIN_PLATFORM`
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/api/users` | Daftar seluruh pengguna sistem (mendukung query filter) |
| `GET` | `/api/users/login-history` | Riwayat aktivitas login pengguna (route berada sebelum `/:userId`) |
| `GET` | `/api/users/:userId` | Detail pengguna |
| `POST` | `/api/users` | Tambah pengguna baru |
| `PUT` | `/api/users/:userId` | Ubah data atau status aktif pengguna |
| `DELETE` | `/api/users/:userId` | Soft-delete pengguna saja tanpa menghapus entitas masjid |

### 2.5 Katalog Modul Sistem (`/api/modules`)
| Method | Endpoint | Auth | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/modules` | JWT | Mengambil 9 baris katalog modul `system_modules` |
| `GET` | `/api/modules/:moduleId` | JWT | Detail satu modul sistem |

### 2.6 Kegiatan & Pendaftaran Jemaah (`/api/mosques/:mosqueId/activities`)
| Method | Endpoint | Auth & Role | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/mosques/:mosqueId/activities` | JWT + `tenantIsolation` | Daftar kegiatan masjid |
| `POST` | `/api/mosques/:mosqueId/activities` | `ADMIN_PLATFORM`, `ADMIN_MASJID` | Tambah kegiatan & memicu notifikasi follower (`_notifyFollowers`) |
| `PUT` | `/api/mosques/:mosqueId/activities/:activityId` | `ADMIN_PLATFORM`, `ADMIN_MASJID` | Ubah kegiatan |
| `DELETE` | `/api/mosques/:mosqueId/activities/:activityId` | `ADMIN_PLATFORM`, `ADMIN_MASJID` | Hapus kegiatan |
| `POST` | `/api/mosques/:mosqueId/activities/:activityId/register` | `JEMAAH` | Daftar ke kegiatan |
| `DELETE` | `/api/mosques/:mosqueId/activities/:activityId/register` | `JEMAAH` | Batalkan pendaftaran kegiatan |

### 2.7 Pengumuman (`/api/mosques/:mosqueId/announcements`)
| Method | Endpoint | Role | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/mosques/:mosqueId/announcements` | JWT + `tenantIsolation` | Daftar pengumuman |
| `POST` / `PUT` / `DELETE` | `/api/mosques/:mosqueId/announcements[/:id]` | `ADMIN_PLATFORM`, `ADMIN_MASJID` | Manajemen pengumuman + notifikasi follower saat buat baru |

### 2.8 Keuangan (`/api/mosques/:mosqueId/finances`)
| Method | Endpoint | Role | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/mosques/:mosqueId/finances` | JWT + `tenantIsolation` | Daftar transaksi kas pemasukan/pengeluaran |
| `GET` | `/api/mosques/:mosqueId/finances/summary` | JWT + `tenantIsolation` | Ringkasan total pemasukan, pengeluaran, dan saldo akhir |
| `POST` | `/api/mosques/:mosqueId/finances` | `ADMIN_PLATFORM`, `ADMIN_MASJID` | Mencatat transaksi kas baru |
| `DELETE` | `/api/mosques/:mosqueId/finances/:financeId` | `ADMIN_PLATFORM`, `ADMIN_MASJID` | Menghapus transaksi kas *(tidak ada endpoint `PUT` pada backend)* |

### 2.9 Jadwal Sholat & Petugas (`/api/mosques/:mosqueId/schedules`)
| Method | Endpoint | Role | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/mosques/:mosqueId/schedules[/:scheduleId]` | JWT / Admin | Pengelolaan jadwal Imam, Muazin, Khatib (`409` jika bentrok) + notifikasi follower |

### 2.10 Jadwal Kajian (`/api/mosques/:mosqueId/study-sessions`)
| Method | Endpoint | Role | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/mosques/:mosqueId/study-sessions[/:sessionId]` | JWT / Admin | Pengelolaan sesi kajian + notifikasi follower |

### 2.11 Follow & Feed Jemaah (`/api/follows`) — Khusus `JEMAAH`
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `POST` / `DELETE` | `/api/follows/:mosqueId` | Ikuti / berhenti ikuti masjid |
| `GET` | `/api/follows/my-mosques` | Daftar masjid yang diikuti jemaah |
| `GET` | `/api/follows/check/:mosqueId` | Cek apakah user sudah mengikuti masjid |
| `GET` | `/api/follows/feed` | Feed aktivitas/kajian/pengumuman terbaru dari masjid yang diikuti |

### 2.12 Notifikasi Jemaah (`/api/notifications`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/api/notifications` | Daftar notifikasi user |
| `GET` | `/api/notifications/unread-count` | Jumlah notifikasi yang belum dibaca |
| `PUT` | `/api/notifications/read-all` | Menandai semua notifikasi sebagai telah dibaca |
| `PUT` | `/api/notifications/:id/read` | Menandai satu notifikasi sebagai telah dibaca |

### 2.13 Dashboard Agregat (`/api/dashboard`)
| Method | Endpoint | Role | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/platform` | `ADMIN_PLATFORM` | Statistik agregat seluruh masjid, pengguna, kegiatan, transaksi |
| `GET` | `/api/dashboard/mosque/:mosqueId` | `ADMIN_PLATFORM`, `ADMIN_MASJID` | KPI dashboard operasional satu masjid |

### 2.14 Portal Publik Tanpa Autentikasi (`/api/public`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/api/public/mosques` | Daftar seluruh masjid publik yang aktif |
| `GET` | `/api/public/mosques/:mosqueId` | Profil publik masjid termasuk `qris_image`, `bank_name`, `bank_account` |
| `GET` | `/api/public/mosques/:mosqueId/activities` | Daftar kegiatan publik |
| `GET` | `/api/public/mosques/:mosqueId/announcements` | Daftar pengumuman publik |
| `GET` | `/api/public/mosques/:mosqueId/schedules` | Jadwal imam/muazin/khatib publik |
| `GET` | `/api/public/mosques/:mosqueId/study-sessions` | Jadwal kajian publik |

