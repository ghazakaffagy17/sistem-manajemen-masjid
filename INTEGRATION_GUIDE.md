# Panduan Integrasi REST API (Node.js + Express.js + MySQL)

Dokumen ini menjelaskan arsitektur dan titik integrasi frontend Flutter Web dengan backend REST API Express.js dan database MySQL pada tahap pengembangan selanjutnya.

---

## 1. Konfigurasi Terpusat Base URL

Seluruh URL endpoint backend didefinisikan secara terpusat pada file:
[`lib/core/constants/api_endpoints.dart`](file:///Users/abdullohghaza/Documents/BISMILLAH%20SARJANA/sistem-manajemen-masjid/lib/core/constants/api_endpoints.dart)

Saat backend Node.js telah aktif, ubah variabel `baseUrl`:
```dart
class ApiEndpoints {
  // Ganti sesuai host & port server Express.js Anda
  static String baseUrl = 'http://localhost:5000/api';
  // Untuk production:
  // static String baseUrl = 'https://api.masjidhub.id/api';
}
```

---

## 2. Struktur Endpoint REST API Express.js

### A. Autentikasi Pengguna (`/api/auth`)
| Method | Endpoint | Deskripsi | Respons JSON |
|---|---|---|---|
| `POST` | `/api/auth/login` | Login user & generate JWT | `{ token, user: UserModel }` |
| `GET` | `/api/auth/me` | Validasi token login | `{ user: UserModel }` |

### B. Master Data Masjid (`/api/mosques`)
| Method | Endpoint | Deskripsi | Respons JSON |
|---|---|---|---|
| `GET` | `/api/mosques` | Mengambil daftar seluruh masjid | `[ MosqueModel, ... ]` |
| `GET` | `/api/mosques/:id` | Detail data masjid spesifik | `MosqueModel` |
| `POST` | `/api/mosques` | Mendaftarkan entitas masjid baru | `{ success: true, data: MosqueModel }` |
| `PUT` | `/api/mosques/:id` | Memperbarui profil masjid | `{ success: true, data: MosqueModel }` |
| `DELETE` | `/api/mosques/:id` | Menghapus entitas masjid | `{ success: true }` |

### C. Konfigurasi Modul per Masjid (`/api/mosques/:id/modules`)
| Method | Endpoint | Deskripsi | Respons JSON |
|---|---|---|---|
| `GET` | `/api/modules` | Daftar seluruh modul sistem yang tersedia | `[ SystemModuleModel, ... ]` |
| `GET` | `/api/mosques/:id/modules` | Status modul masjid tertentu | `[ MosqueModuleConfigModel, ... ]` |
| `PUT` | `/api/mosques/:id/modules/:moduleId` | Mengaktifkan/menonaktifkan modul | `{ is_enabled: boolean }` |

### D. Manajemen Kegiatan Ibadah & Dakwah (`/api/mosques/:id/activities`)
| Method | Endpoint | Deskripsi | Respons JSON |
|---|---|---|---|
| `GET` | `/api/mosques/:id/activities` | Daftar agenda kegiatan masjid | `[ ActivityModel, ... ]` |
| `POST` | `/api/mosques/:id/activities` | Menambahkan jadwal kegiatan baru | `ActivityModel` |
| `PUT` | `/api/mosques/:id/activities/:activityId`| Mengubah data kegiatan | `ActivityModel` |
| `DELETE`| `/api/mosques/:id/activities/:activityId`| Menghapus jadwal kegiatan | `{ success: true }` |

### E. Manajemen Keuangan & Buku Kas (`/api/mosques/:id/finances`)
| Method | Endpoint | Deskripsi | Respons JSON |
|---|---|---|---|
| `GET` | `/api/mosques/:id/finances` | Riwayat transaksi kas masuk & keluar | `[ FinanceModel, ... ]` |
| `GET` | `/api/mosques/:id/finances/summary`| Ringkasan saldo, pemasukan, pengeluaran | `{ balance, income, expense }` |
| `POST` | `/api/mosques/:id/finances` | Mencatat transaksi kas baru | `FinanceModel` |
| `DELETE`| `/api/mosques/:id/finances/:financeId` | Membatalkan/menghapus transaksi | `{ success: true }` |

### F. Informasi Portal Publik (Tanpa Autentikasi) (`/api/public`)
| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/public/mosques/:id` | Profil masjid, kontak, rekening infaq |
| `GET` | `/api/public/mosques/:id/activities` | Agenda kajian yang berstatus publik |
| `GET` | `/api/public/mosques/:id/announcements` | Warta dan pengumuman jemaah |

---

## 3. Skema Basis Data MySQL (Rekomendasi)

```sql
-- 1. Tabel Masjid
CREATE TABLE mosques (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  type ENUM('Masjid Umum', 'Masjid Kampus', 'Masjid Pesantren') DEFAULT 'Masjid Umum',
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  province VARCHAR(100) NOT NULL,
  postal_code VARCHAR(10),
  phone VARCHAR(30),
  email VARCHAR(100),
  website VARCHAR(100),
  founded_year INT,
  takmir_leader VARCHAR(100),
  bank_account VARCHAR(50),
  bank_name VARCHAR(50) DEFAULT 'Bank Syariah Indonesia (BSI)',
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel Modul Sistem
CREATE TABLE system_modules (
  id VARCHAR(50) PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  category VARCHAR(50),
  icon VARCHAR(50),
  is_system_core BOOLEAN DEFAULT FALSE
);

-- 3. Tabel Konfigurasi Modul per Masjid (Bebas Tier)
CREATE TABLE mosque_module_configs (
  mosque_id VARCHAR(36),
  module_id VARCHAR(50),
  is_enabled BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updated_by VARCHAR(100),
  PRIMARY KEY (mosque_id, module_id),
  FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE,
  FOREIGN KEY (module_id) REFERENCES system_modules(id) ON DELETE CASCADE
);

-- 4. Tabel Pengguna
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN_PLATFORM', 'ADMIN_MASJID', 'PUBLIC_USER') NOT NULL,
  mosque_id VARCHAR(36) NULL,
  phone VARCHAR(30),
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP,
  FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE SET NULL
);

-- 5. Tabel Kegiatan
CREATE TABLE activities (
  id VARCHAR(36) PRIMARY KEY,
  mosque_id VARCHAR(36) NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  time VARCHAR(50) NOT NULL,
  location VARCHAR(150) NOT NULL,
  speaker VARCHAR(100) NOT NULL,
  description TEXT,
  target_audience VARCHAR(50) DEFAULT 'Umum',
  is_public BOOLEAN DEFAULT TRUE,
  status ENUM('terencana', 'berlangsung', 'selesai', 'dibatalkan') DEFAULT 'terencana',
  FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
);

-- 6. Tabel Keuangan & Kas
CREATE TABLE finances (
  id VARCHAR(36) PRIMARY KEY,
  mosque_id VARCHAR(36) NOT NULL,
  type ENUM('income', 'expense') NOT NULL,
  category VARCHAR(100) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  date DATE NOT NULL,
  description TEXT NOT NULL,
  recorded_by VARCHAR(100) NOT NULL,
  receipt_number VARCHAR(50) NOT NULL,
  FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
);

-- 7. Tabel Pengumuman
CREATE TABLE announcements (
  id VARCHAR(36) PRIMARY KEY,
  mosque_id VARCHAR(36) NOT NULL,
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  date DATE NOT NULL,
  author VARCHAR(100) NOT NULL,
  is_pinned BOOLEAN DEFAULT FALSE,
  is_public BOOLEAN DEFAULT TRUE,
  category VARCHAR(50) DEFAULT 'Informasi Umum',
  FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
);
```

---

## 4. Cara Mengganti Repository Lokal ke HTTP Repository

Seluruh model Dart di [`lib/models/`](file:///Users/abdullohghaza/Documents/BISMILLAH%20SARJANA/sistem-manajemen-masjid/lib/models) telah dilengkapi metode `fromJson()` dan `toJson()` yang kompatibel dengan kolom `snake_case` JSON dari Express.js.

Untuk beralih ke REST API nyata:
1. Tambahkan dependensi `http` ke `pubspec.yaml`:
   ```yaml
   dependencies:
     http: ^1.2.0
   ```
2. Buat implementasi `HttpMosqueRepository` yang mengimplementasikan `MosqueRepository`:
   ```dart
   class HttpMosqueRepository implements MosqueRepository {
     final http.Client client;
     HttpMosqueRepository(this.client);

     @override
     Future<List<MosqueModel>> getMosques() async {
       final res = await client.get(Uri.parse(ApiEndpoints.mosques));
       if (res.statusCode == 200) {
         final List list = jsonDecode(res.body);
         return list.map((e) => MosqueModel.fromJson(e)).toList();
       }
       throw Exception('Gagal memuat data masjid');
     }
     // ... implementasi method lainnya
   }
   ```
3. Hubungkan `HttpMosqueRepository` ke `AppState` tanpa mengubah kode widget antarmuka sedikit pun!
