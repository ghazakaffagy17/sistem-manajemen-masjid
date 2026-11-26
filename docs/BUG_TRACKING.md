# Pelacakan Bug, Gap API & Catatan Teknis — IMARUNA

**Tanggal Pembaruan:** 21 November 2026  
**Aturan Dasar:** Sesuai ketentuan migrasi, backend Node.js + Express.js (`backend/`) dan skema MySQL tidak dimodifikasi langsung. Semua gap atau keunikan backend didokumentasikan secara transparan di sini.

---

## Daftar Ketidaksesuaian & Gap Teridentifikasi

| Kode | Area | Deskripsi Temuan | Dampak & Penanganan di Frontend React | Status |
| :--- | :--- | :--- | :--- | :--- |
| `GAP-01` | `backend/src/modules/finances/` | Endpoint `finances` hanya menyediakan `GET /`, `GET /summary`, `POST /`, dan `DELETE /:financeId`. Belum ada endpoint `PUT /:financeId` untuk mengedit entri transaksi kas yang sudah dibuat. | Halaman Manajemen Keuangan React menyediakan Tambah (`POST`) dan Hapus (`DELETE`) sesuai kontrak API sebenarnya, tanpa membuat tombol Edit palsu yang gagal memanggil server. | `DOCUMENTED` |
| `GAP-02` | `backend/src/modules/auth/auth.controller.js` | Fungsi `registerMosque` (`POST /api/auth/register-mosque`) menyimpan masjid baru dengan `is_active = 1` dan `is_verified = 1`, namun payload respons JSON mengembalikan `status: 'PENDING_VERIFICATION'`. | Frontend menampilkan konfirmasi pendaftaran yang informatif setelah respons `201` dan mengarahkan takmir agar dapat masuk sesuai alur yang aktif. | `DOCUMENTED` |
| `GAP-03` | `lib/features/auth/mosque_registration_screen.dart` | Tab 2 (*"Ajukan Akses ke Masjid Terdaftar"*) tidak memiliki endpoint API khusus pada backend Express saat ini (seperti `/api/auth/request-mosque-access`). | Di React (`/register/masjid` Tab 2), daftar permohonan akses dikelola di state aplikasi klien (`useAppStore`) dengan indikator status jelas agar perilaku identik dengan aplikasi lama sambil mendokumentasikan kebutuhan API masa depan. | `DOCUMENTED` |
| `GAP-04` | `lib/features/platform_admin/platform_performance_screen.dart` | Backend belum memiliki endpoint `/api/telemetry` untuk historis latensi CPU/memori per waktu; sebelumnya di Flutter Web grafik dan angka performa berupa telemetri sisi klien yang dipadukan dengan data jumlah entitas real. | Halaman `/platform/performance` di React mengambil ringkasan jumlah data real dari `/api/dashboard/platform` dan melabeli metrik waktu-nyata historis sebagai telemetri pemantauan klien secara jujur. | `DOCUMENTED` |
| `GAP-05` | `backend/migrations/001_initial_schema.sql` (`system_modules`) | Tabel `system_modules` menyimpan 9 baris metadata inti (`id`, `code`, `name`, `description`, `category`, `icon_name`, `is_system_core`, `sort_order`), tanpa kolom array rincian sub-fitur (`features_included`). | `frontend/src/utils/moduleCatalog.ts` menggabungkan data live dari `GET /api/modules` dengan katalog metadata fitur rinci berdasarkan kode modul. | `DOCUMENTED` |
| `GAP-06` | Serialisasi MySQL `mysql2` | Nilai `TINYINT(1)` dapat dikembalikan sebagai `0`/`1` atau boolean; kolom `DECIMAL(15,2)` pada keuangan dapat berbentuk string numerik. | Helper normalisasi `toBool()` dan `toNumber()` diterapkan secara konsisten pada seluruh mapper/formatter React. | `HANDLED_IN_REACT` |
| `GAP-07` | Tampilan Daftar & Layout Flutter Lama | Di beberapa layar daftar Flutter sebelumnya terdapat ruang kosong di sisi kanan area konten. | Diatasi menyeluruh dengan `AdminShellLayout` (`flex-1 min-w-0`), container `w-full max-w-none`, dan `DataTableWrapper` full-width di React. | `HANDLED_IN_REACT` |
| `GAP-08` | Revisi Field `founded_year` | Kolom `founded_year` tidak diinginkan muncul pada Detail Masjid Admin Platform dan Profil Masjid Portal Publik. | Tidak ditampilkan pada dua halaman/dialog tersebut sesuai instruksi terbaru. | `HANDLED_IN_REACT` |

