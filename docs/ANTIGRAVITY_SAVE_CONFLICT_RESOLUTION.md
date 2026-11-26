# Resolusi Konflik Penyimpanan File & Kebijakan Sinkronisasi Kode Sumber Antigravity IDE
**Proyek:** IMARUNA (Sistem Manajemen Masjid Terpadu)  
**Dokumen:** `docs/ANTIGRAVITY_SAVE_CONFLICT_RESOLUTION.md`  
**Status:** Terverifikasi & Aktif  
**Penyusun:** Senior Software Engineer, IDE Troubleshooting Specialist & Repository Maintenance Engineer  

---

## 1. Deskripsi Masalah
Selama pengembangan modul frontend React.js + TypeScript + Vite pada Antigravity IDE di macOS, pengembang mengalami notifikasi peringatan berulang ketika menekan shortcut simpan (`Command + S`):

> **Notifikasi IDE:**  
> *"Failed to save 'FinanceManagementPage.tsx': The content of the file is newer. Please compare your version with the file contents or overwrite the content with your changes."*

Gejala visual dan teknis yang teridentifikasi:
1. Terjadi pada file komponen TSX utama, antara lain `FinanceManagementPage.tsx`, `PlatformDashboardPage.tsx`, dan halaman manajemen terkait lainnya.
2. Saat tombol **Compare** ditekan, Antigravity membuka tab editor komparasi 2-sisi / 3-sisi yang menampilkan perbedaan diff berwarna merah (konten file di disk) dan hijau (konten buffer in-memory editor).
3. Jika pengguna memilih **Overwrite**, perubahan kode terbaru yang baru saja ditulis oleh AI Agent atau proses eksternal berisiko tertimpa oleh versi buffer lama di memori editor.

---

## 2. Hasil Investigasi Arsitektur
Antigravity IDE dibangun di atas fondasi inti Monaco/VS Code editor engine yang mengelola file melalui abstraksi dokumen memori (*in-memory text buffer* atau `ITextModel`). 

Alur kerja siklus hidup file dalam IDE:
```mermaid
flowchart TD
    DiskFile["File Fisik di Disk\n(mtime: T0)"] -->|"Buka Tab"| IDEBuffer["Editor Tab Buffer di RAM\n(base_mtime: T0)"]
    AgentMod["AI Agent / Tool Disk Write\n(write_file / edit_file)"] -->|"Memperbarui Disk Langsung"| DiskNew["File Fisik di Disk Baru\n(mtime: T1, di mana T1 > T0)"]
    UserType["User Menekan Cmd+S / Edit di Tab"] --> ConflictCheck{"Cek Konsistensi:\nbase_mtime == disk_mtime?"}
    IDEBuffer --> ConflictCheck
    DiskNew --> ConflictCheck
    ConflictCheck -->|"base_mtime != disk_mtime"| TriggerConflict["Peringatan Konflik Save\n'The content of the file is newer'"]
    ConflictCheck -->|"Sama"| SaveSuccess["File Tersimpan Normal"]
```

Ketika tab editor dibuka, editor mencatat snapshot timestamp berkas (`base_mtime`). Jika sebuah berkas diperbarui secara langsung di filesystem oleh AI Agent (menggunakan tool `write_file`, `edit_file`, atau skrip shell), filesystem memancarkan event pembaruan berkas. Namun, apabila:
- Tab editor tersebut sedang dalam kondisi *dirty* (memiliki modifikasi mikro yang belum di-save atau kursor aktif),
- Atau pengguna langsung menekan `Command + S` sebelum watcher IDE sempat menyinkronkan ulang buffer dengan disk,

Editor engine secara otomatis mengaktifkan mekanisme proteksi *Save Conflict Resolution* guna mencegah terjadinya kehilangan data yang tidak disengaja (*silent data loss*).

---

## 3. Penyebab yang Berhasil Dibuktikan
Berdasarkan audit proses, log sistem, dan inspeksi filesystem:

1. **Editor Buffer Desynchronization (Terbukti Mutlak):**
   - File seperti `FinanceManagementPage.tsx` berada dalam status terbuka (*open editor tab*) saat AI Agent melakukan modifikasi kode sumber di disk.
   - Modifikasi disk menghasilkan stempel waktu baru (`mtime_disk > base_mtime_buffer`).
   - Ketika `Cmd + S` ditekan, IDE mendeteksi bahwa dasar acuan buffer sudah usang dibandingkan isi disk, memunculkan notifikasi pop-up.

2. **Risiko Overwrite Tabrakan Dua Arah (Terbukti):**
   - Menekan tombol **Overwrite** akan menulis balik isi buffer memori (yang merupakan kode sebelum agen selesai bekerja) ke atas disk, yang mengakibatkan perubahan fitur terbaru terhapus (*regresi kode*).

3. **Ketiadaan Auto-Revert di Buffer Kotor (Terbukti):**
   - IDE secara default tidak boleh dan tidak akan menimpa tab yang memiliki status kotor tanpa konfirmasi pengembang untuk menjamin integritas pengetikan manual.

---

## 4. Penyebab yang Dieliminasi / Tidak Ditemukan Masalah
1. **Multiple Agent Writing Bersamaan (Dieliminasi):**
   - Tidak ada beberapa subagent yang mengeksekusi penulisan ke file yang sama secara paralel pada detik yang identik. Subagent dijalankan secara modular dan terkendali.
2. **Proses Formatter Liar / Daemon Eksternal (Dieliminasi):**
   - Tidak ada daemon prettier/eslint pihak ketiga di latar belakang yang melakukan polling disk write secara rekursif di luar siklus Vite dev server.
3. **Kerusakan Repositori Git (Dieliminasi):**
   - Integritas Git bersih; branch `main` berada pada status commit valid, tidak ada detached HEAD, dan cadangan utuh `../sistem-manajemen-masjid-backup` (446 MB) terverifikasi.

---

## 5. Solusi yang Diterapkan
### A. Konfigurasi Workspace `.vscode/settings.json`
Konfigurasi workspace diperbarui untuk mengoptimalkan watcher, mencegah loop penulisan otomatis yang tidak disengaja, dan memastikan IDE mengabaikan direktori build/temp:

```json
{
  "files.associations": {
    "**/backend/tests/k6/results/*.jsonl": "plaintext"
  },
  "files.autoSave": "off",
  "files.watcherExclude": {
    "**/.git/objects/**": true,
    "**/.git/subtree-cache/**": true,
    "**/node_modules/**": true,
    "**/dist/**": true,
    "**/coverage/**": true,
    "**/.system_generated/**": true,
    "**/.user_uploaded/**": true
  },
  "editor.formatOnSave": false,
  "workbench.editor.closeOnFileDelete": true,
  "search.exclude": {
    "**/node_modules": true,
    "**/dist": true,
    "**/.git": true
  }
}
```

### B. Prosedur Standar Operasional (SOP) Penanganan Save Conflict
Bila pop-up *"Failed to save... The content of the file is newer"* muncul pada editor Anda:
1. **JANGAN KLIK "OVERWRITE"**: Menekan tombol ini akan membatalkan kode mutakhir yang baru saja diimplementasikan oleh AI Agent di disk.
2. **METODE TERBAIK (Revert File Buffer)**:
   - Tekan `Command + Shift + P` (buka Command Palette di macOS).
   - Ketik dan pilih: `File: Revert File`.
   - Buffer editor akan seketika dimuat ulang dengan versi disk terbaru yang valid, dan indikator tab kotor akan hilang.
3. **METODE ALTERNATIF (Tutup dan Buka Kembali Tab)**:
   - Tekan `Command + W` untuk menutup tab yang bermasalah.
   - Jika IDE bertanya *"Do you want to save changes?"*, pilih **Don't Save** (*Jangan Simpan*).
   - Buka kembali file tersebut dari file tree di sidebar kiri. Buffer akan otomatis membaca kode mutakhir dari disk.

---

## 6. Konfigurasi Editor yang Direkomendasikan
Bagi pengembang yang bekerja berdampingan dengan AI Agent:
| Pengaturan | Nilai Rekomendasi | Alasan Teknis |
|---|---|---|
| `files.autoSave` | `"off"` atau `"onFocusChange"` | Menghindari save prematur saat disk sedang dimodifikasi secara berurutan. |
| `editor.formatOnSave` | `false` | Menghindari reformatting instan yang mengubah hash buffer saat agen sedang beroperasi. |
| `files.watcherExclude` | Terlampir di atas | Mengurangi beban I/O disk watcher pada `node_modules` dan build cache. |
| `workbench.editor.closeOnFileDelete` | `true` | Mencegah file yang dihapus/dimigrasi tetap tertahan di tab memori editor. |

---

## 7. Kebijakan Pengembangan Permanen (IMARUNA Engineering Policies)
Untuk menjaga stabilitas kode proyek secara berkelanjutan, 8 pilar kebijakan berikut diberlakukan:

1. **Single Writer Policy**:
   Satu file hanya boleh dimodifikasi oleh satu entitas (pengembang atau agen) pada satu waktu. Agen wajib memberitahukan target file sebelum dan sesudah modifikasi.
2. **Sequential Editing**:
   Perubahan pada beberapa file yang saling berhubungan (seperti API route -> controller -> frontend service -> UI component) wajib dikerjakan berurutan secara logis, bukan paralel secara membabi buta.
3. **Latest Source Policy**:
   Sebelum menulis perubahan, agen dan pengembang wajib membaca isi file terbaru dari disk untuk memastikan tidak ada perubahan terkini yang hilang.
4. **No Blind Overwrite**:
   Dilarang menimpa keseluruhan file jika perbaikan hanya melibatkan fungsi atau blok kecil. Utamakan penggunaan *targeted diff/patch editing*.
5. **Minimal Modification**:
   Sentuh hanya baris dan kode yang relevan dengan tugas. Jangan melakukan refactoring estetika massal yang tidak diminta.
6. **Preserve Business Logic**:
   Seluruh aturan bisnis yang telah berjalan (seperti perhitungan jam lintas tengah malam, modul dinamis, approval request, follow masjid) wajib dipertahankan utuh.
7. **Dependency Awareness**:
   Setiap perubahan pada tipe data, store, atau parameter API wajib diverifikasi dampaknya terhadap komponen-komponen konsumen lainnya.
8. **Safe Validation**:
   Wajib menjalankan rangkaian validasi (`lint`, `test`, `build`) secara komprehensif setelah modifikasi selesai.

---

## 8. Hasil Pengujian dan Validasi Proyek
Seluruh rangkaian pengujian sistem telah dieksekusi dan dinyatakan **100% LULUS**:

### A. Frontend (React.js + TypeScript + Vite)
- **ESLint (`npm run lint`)**: 0 error, 0 warning.
- **Unit & Integration Tests (`npm test -- --run`)**:
  - `src/__tests__/formatters.test.ts`: 6/6 passed.
  - `src/__tests__/components.test.tsx`: 5/5 passed.
  - `src/__tests__/storesAndRouting.test.tsx`: 4/4 passed.
  - **Total:** 3 Test Suites passed, 15/15 Tests passed.
- **TypeScript & Production Build (`npm run build`)**:
  - `tsc -b` lulus tanpa error type checking.
  - Vite v6.4.6 sukses memaketkan 2192 modul menjadi bundle produksi di `frontend/dist/`.

### B. Backend (Node.js + Express.js + MySQL)
- **Jest Test Suite (`npm test`)**:
  - `tests/auth.test.js`: passed.
  - `tests/tenant_security.test.js`: passed.
  - `tests/mosque_deletion_isolation.test.js`: passed.
  - **Total:** 3 Test Suites passed, 29/29 Tests passed.

### C. Basis Data (`IMARUNA_db` MySQL / MariaDB)
- 15 tabel aktif dengan skema relasional, indeks, dan integritas multi-tenant yang utuh pada port 3306.

---

## 9. Panduan Penanganan Cepat (Troubleshooting Runbook)
Jika pop-up save conflict muncul kembali di masa depan, ikuti alur keputusan berikut:

```mermaid
flowchart TD
    PopUp["Pop-up Save Conflict Muncul"] --> Q{"Apakah Anda baru saja mengetik kode manual di tab ini?"}
    Q -->|"TIDAK (Hanya melihat atau file baru diedit Agent)"| ActionA["Tekan Cmd+Shift+P\nPilih 'File: Revert File'\natau Cmd+W lalu 'Don't Save'"]
    ActionA --> DoneA["Buffer langsung sinkron dengan disk terbaru ✅"]
    Q -->|"YA (Ada baris kode manual Anda yang belum di-save)"| ActionB["Klik 'Compare' di pop-up dialog"]
    ActionB --> Review["Lihat diff: Kiri (Disk / Agen), Kanan (Buffer Anda)"]
    Review --> Merge["Salin baris manual Anda ke file atau simpan sementara di clipboard"]
    Merge --> Revert["Jalankan 'File: Revert File', lalu tempelkan perubahan manual Anda"]
    Revert --> SaveDone["Simpan dengan Cmd+S ✅"]
```

Dengan menerapkan panduan ini, tidak akan pernah terjadi penimpaan kode yang tidak diinginkan dan proses kolaborasi antara pengembang dan AI Agent berjalan dengan aman dan efisien.

