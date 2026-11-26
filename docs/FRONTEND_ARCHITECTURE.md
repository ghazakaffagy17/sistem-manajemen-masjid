# Standar Arsitektur Frontend IMARUNA: 4-Layer Feature-Colocated

Setiap halaman fitur/manajemen di `frontend/src/` **wajib** memakai arsitektur modular 4 lapis (*Feature-Colocated*). Pola *God-Component* dilarang. File di dalam folder fitur memakai penamaan *zero-prefix* (`list.tsx`, bukan `activity-list.tsx`).

---

## 1. Struktur Folder per Modul (Adaptasi Vite + React Router)

Seluruh kode sumber berada di bawah `frontend/src/` agar tercakup penuh oleh `tsconfig.app.json` (`"include": ["src"]`) dan alias `@/* -> ./src/*`:

```text
frontend/src/
├── app/[grup]/[modul]/
│   ├── page.tsx                      # Lapis 1: Orchestrator (+ <Suspense fallback={<PageSkeleton />}>)
│   ├── _hooks/
│   │   └── use-[modul]-management.ts # Lapis 2: Controller (state, query, debounce 300ms, pagination, target T | null)
│   └── _components/
│       ├── index.ts                  # Barrel export dengan nama deskriptif (e.g. ActivityList)
│       ├── formatters.ts             # Pure logic (tanpa React): filter, sort, statistik, pagination, label
│       ├── stats.tsx                 # Lapis 3: Ringkasan statistik presentasional
│       ├── toolbar.tsx               # Lapis 3: Pencarian, filter, tombol aksi presentasional
│       ├── list.tsx                  # Lapis 3: Tabel/grid, skeleton, error+retry, empty state
│       ├── pagination.tsx            # Lapis 3: Navigasi halaman (opsional)
│       ├── form-fields.tsx           # (Opsional) Field formulir reusable untuk create & edit dialog
│       ├── create-dialog.tsx         # Lapis 4: Dialog buat data mandiri (form lokal + Zod + API)
│       ├── edit-dialog.tsx           # Lapis 4: Dialog ubah data mandiri (form lokal + Zod + API)
│       └── delete-dialog.tsx         # Lapis 4: Dialog konfirmasi hapus mandiri (+ dialog aksi lain)
│
├── lib/
│   ├── hooks/
│   │   └── use-debounced-value.ts    # Hook debounce 300ms dengan cleanup timer
│   ├── api/[modul]-api.ts            # API client & mapper terketik ketat
│   ├── schemas/[modul].schema.ts     # Validasi skema Zod
│   └── types/[modul].ts              # Interface domain, DTO payload, filter & stats
│
└── tests/
    ├── [modul]-api.test.ts               # Unit test mapper & pemanggilan HTTP API client
    └── [modul]-management-logic.test.ts  # Unit test pure logic formatters & skema Zod tanpa mount React
```

### Pemetaan Modul IMARUNA
- **Grup `masjid` (Admin Masjid):** `activities`, `schedules`, `public-info`, `articles`, `finances`, `inventory`
- **Grup `platform` (Admin Platform):** `mosques`, `users`, `articles` (`platform-articles`)

---

## 2. Tanggung Jawab per Lapis

1. **Lapis 1 — `page.tsx` (Orchestrator):**
   - Hanya memanggil `use[Modul]Management()` dan merakit `Stats`, `Toolbar`, `List`, `Pagination`, serta semua dialog/drawer sebagai *sibling*.
   - Bungkus dengan `<Suspense fallback={<PageSkeleton />}>` bila memakai `useSearchParams()`.
   - Dilarang ada panggilan `fetch`/`axios`, `useEffect` kompleks, atau banyak `useState` mentah.
2. **Lapis 2 — `_hooks/use-[modul]-management.ts` (Controller):**
   - File `.ts` murni — **dilarang merender JSX**.
   - Mengelola `data`, `isLoading`, `errorMessage`, filter, debounced search (`300 ms`), pagination (`page`, `pageSize`, `totalItems`, `totalPages`, `paginatedItems`, `setPage`), `refresh()`, dan target dialog.
   - Target dialog untuk data eksisting berupa objek `T | null` (`editTarget`, `deleteTarget`, `detailTarget`, dll.), bukan boolean. Modal dibuka dengan `isOpen={Boolean(m.editTarget)}`.
   - Kalkulasi filter, sort, agregasi statistik, dan slicing halaman memakai `useMemo` dengan fungsi murni dari `formatters.ts`.
3. **Lapis 3 — Komponen Presentasional (`stats.tsx`, `toolbar.tsx`, `list.tsx`, `pagination.tsx`):**
   - Hanya menerima `data`, `isLoading`, `errorMessage`, dan callback (`onEdit`, `onDelete`, `onRetry`, dll.) melalui props.
   - `list.tsx` hanya merender tabel/grid, skeleton, error state (+ retry), dan empty state. Dilarang mengimpor `toolbar`, `stats`, atau dialog mana pun.
4. **Lapis 4 — Dialog/Drawer Mandiri (`create-dialog.tsx`, `edit-dialog.tsx`, `delete-dialog.tsx`, dll.):**
   - Mengelola state form lokal, validasi skema Zod, dan pemanggilan API sendiri.
   - Setelah mutasi sukses, memanggil `onSuccess()` agar hook controller melakukan refresh data & invalidasi cache.
5. **`formatters.ts` & `index.ts`:**
   - Seluruh logika murni dipisah ke `formatters.ts` tanpa impor React agar dapat diuji cepat via Vitest tanpa DOM/mount React.
   - Barrel `index.ts` me-re-export dengan nama deskriptif (contoh: `export { List as ActivityList } from './list'`).

---

## 3. Aturan Kualitas & Verifikasi Wajib

- **TypeScript Strict:** Dilarang menggunakan `any` (`: any`, `as any`, `<any>`). Gunakan `unknown` dengan *type narrowing* pada blok `catch`.
- **Pembersihan Resource:** Bersihkan semua timer (`clearTimeout`/`clearInterval`), event listener (referensi fungsi bernama), dan `URL.revokeObjectURL()` saat cleanup/unmount.
- **Verifikasi Sebelum Selesai:**
  ```bash
  cd frontend
  npx tsc --noEmit && npx tsc -p tsconfig.app.json --noEmit
  npm test -- --run
  npm run build
  ```
