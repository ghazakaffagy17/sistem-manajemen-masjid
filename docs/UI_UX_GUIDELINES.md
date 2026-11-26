# Pedoman Desain UI/UX & Standar Web Modern — IMARUNA

**Tanggal Pembaruan:** 21 November 2026

---

## 1. Identitas Visual & Palet Warna IMARUNA

| Token | Nilai Hex | Penggunaan |
| :--- | :--- | :--- |
| Primary Dark Green | `#0B5137` | Sidebar utama, gradien hero landing page, penekanan merek |
| Primary Green | `#0F6B48` | Tombol aksi utama, indikator aktif, ikon utama IMARUNA |
| Secondary Green | `#168354` | Hover state tombol primer, aksen sorotan positif |
| Light Green | `#E8F4ED` | Latar kartu sorotan, badge status sukses/aktif |
| Accent Amber | `#D97706` | Peringatan, prioritas tinggi, status menunggu/terbatas |
| Neutral Surface / Bg | `#F7F9FC` | Latar kanvas utama halaman dashboard & portal |
| Pure White | `#FFFFFF` | Latar kartu, tabel, panel, modal `<dialog>` |
| Main Text | `#172033` | Teks judul dan isi utama (kontras tinggi >= 4.5:1) |
| Secondary Text | `#64748B` | Subtitle, label bantuan, metadata waktu |

---

## 2. Ketentuan Tata Letak & Revisi UI Terakhir

1. **Landing Page (`/`):**
   - Header kanan atas **hanya** menampilkan tombol **"Portal Tamu"** (tidak menampilkan tombol "KTA Jemaah" maupun "Admin Masjid" di navbar atas).
   - Hero Section menggunakan kelas `.hero-section` (`frontend/src/index.css`) dengan gambar latar `/images/imaruna-hero-background.jpg` (`background-size: cover`, responsif di desktop, tablet, dan mobile dengan overlay emerald halus menjaga kontras teks putih).
   - Bagian 3 kartu *"Pilih Jalur Akses Sesuai Peran Anda"* (`Admin Platform`, `Admin Masjid`, `Publik / Jamaah`): kartu `Publik / Jamaah` memuat *"Login Jamaah"* dan *"Daftar sebagai Jamaah/Publik"* (tanpa tautan *"Jelajahi sebagai Tamu"* di dalam kartu).
2. **Proporsi Lebar Daftar & Grid:**
   - Semua daftar tabel, kartu ringkasan, search/filter bar, dan panel formulir memanfaatkan seluruh lebar konten hingga tepi kanan (`w-full`, `min-w-0`), teradaptasi untuk layar desktop lebar maupun mobile.
3. **Pengelolaan & Penampilan QRIS / Donasi Masjid:**
   - Di Profil Masjid Admin Masjid: dukungan unggah berkas gambar QRIS (`FileReader` Base64 Data URI), input URL langsung, preset pratinjau, dan hapus QRIS.
   - Di Portal Publik, Portal Jemaah, dan Detail Masjid Admin Platform: menampilkan nomor rekening bank + tombol salin satu klik dan pratinjau barcode QRIS dengan fitur perbesar (`zoom` dalam `<dialog>`).
4. **Field `founded_year` (Tahun Berdiri):**
   - Tidak ditampilkan pada dialog detail masjid di Admin Platform maupun profil masjid di Portal Publik.

---

## 3. Kepatuhan Panduan Web Modern & Aksesibilitas

- **Dialog & Modal (`ModalDialog` & `ConfirmationDialog`):**
  - Menggunakan elemen native `<dialog>` dibuka via `.showModal()` dan ditutup via `.close()`.
  - Tidak menambahkan `role="dialog"` atau `aria-modal` secara manual karena sudah melekat pada `<dialog>.showModal()`.
  - Menghubungkan judul via `aria-labelledby`, mereset `dialog.returnValue = ''` saat tertutup, menerapkan CSS `dialog:modal { overscroll-behavior: contain; }` dan `dialog::backdrop { overflow: hidden; overscroll-behavior: contain; }`, serta menempatkan `autoFocus` pada tombol **Batal** dalam dialog hapus/konfirmasi destruktif.
- **Tabel Data Responsif (`DataTableWrapper`):**
  - Menggunakan elemen semantik `<table>`, `<thead>`, `<tbody>`, dan `<th>`.
  - Pembungkus tabel memiliki kelas `.table-wrapper` (`overflow: auto; max-inline-size: 100%; container-type: inline-size;`), `tabIndex={0}`, `role="region"`, dan `aria-labelledby`.
  - Header tabel bersifat sticky (`position: sticky; inset-block-start: 0; z-index: 1;`) dan pada kontainer sempit (`@container (width < 600px)`) beralih ke tampilan kartu berlabel `data-label` agar tetap terbaca tanpa terpotong.
- **Validasi Formulir Bertahap:**
  - Pesan kesalahan per-field tidak muncul sebelum pengguna selesai berinteraksi (blur/submit/interaksi), dihubungkan ke input via `aria-describedby` hanya saat invalid, dengan petunjuk format diletakkan di atas field. Menggunakan CSS pseudo-class `:is(:user-invalid, .user-invalid-fallback)`.

