# Dokumentasi Komponen UI Reusable — IMARUNA

**Tanggal Pembaruan:** 21 November 2026  
**Lokasi:** `frontend/src/components/` & `frontend/src/layouts/`  
**Status Pengujian Komponen:** Tercakup pada `frontend/src/__tests__/components.test.tsx` dan `storesAndRouting.test.tsx`

---

## 1. Komponen Umum (`frontend/src/components/common/`)

| Komponen | Berkas | Props / Fungsi Utama | Kepatuhan Web Modern |
| :--- | :--- | :--- | :--- |
| `BrandLogo` | `BrandLogo.tsx` | `variant` (`light` \| `dark`), `subtitleText`, `compact`, `onClick` — menampilkan identitas IMARUNA konsisten pada header, login, dan sidebar. | Tombol interaktif semantik bila `onClick` aktif |
| `ModalDialog` | `ModalDialog.tsx` | `open`, `onClose`, `title`, `subtitle`, `size` (`sm` \| `md` \| `lg` \| `xl`), `children`, `footer`. | Elemen `<dialog>` native dibuka via `.showModal()`, `aria-labelledby`, reset `returnValue`, dan CSS `overscroll-behavior: contain` |
| `ConfirmationDialog` | `ConfirmationDialog.tsx` | `open`, `onClose`, `onConfirm`, `title`, `message`, `confirmLabel`, `cancelLabel`, `variant`, `isLoading`. | Tombol **Batal** memiliki `autoFocus` saat `variant="danger"` |
| `DataTableWrapper` | `DataTableWrapper.tsx` | `data`, `columns`, `keyExtractor`, `caption`, `isLoading`, `emptyTitle`, `responsiveStack`, `totalLabel`. | Tabel penuh (`w-full`) dalam `.table-wrapper` (`tabIndex={0}`, `role="region"`, `aria-labelledby`), sticky `thead`, container query mobile |
| `SearchFilterBar` | `SearchFilterBar.tsx` | `searchQuery`, `onSearchChange`, `searchPlaceholder`, `filters`, `actions`. | Bilah kontrol `w-full` fleksibel tanpa celah kosong kanan |
| `StatCard` | `StatCard.tsx` | `title`, `value`, `subtitle`, `icon`, `tone` (`green` \| `amber` \| `blue` \| `slate` \| `red`). | Kartu metrik KPI kontras tinggi |
| `StatusBadge` | `StatusBadge.tsx` | `label`, `tone` (`success` \| `warning` \| `danger` \| `info` \| `neutral`) + helper `getStatusTone()`. | Lencana status teks jelas |
| `QrisDisplayWidget` | `QrisDisplayWidget.tsx` | `qrisImage`, `mosqueName`, `bankName`, `bankAccount`, `compact` — menayangkan QRIS (Base64 / URL), modal zoom `<dialog>`, salin nomor rekening, dan fallback `"Belum ada Barcode"`. | Modal zoom berbasis `ModalDialog` native |
| `EmptyStateView` | `EmptyStateView.tsx` | `title`, `description`, `icon`, `actionLabel`, `onAction`. | State kosong informatif |
| `ToastContainer` | `ToastContainer.tsx` | Render daftar toast dari `useAppStore` (`success`, `error`, `warning`, `info`). | Menggunakan `aria-live="polite"` |

---

## 2. Komponen Shell & Navigasi (`frontend/src/layouts/`)

| Komponen | Berkas | Fungsi Utama |
| :--- | :--- | :--- |
| `AdminShellLayout` | `AdminShellLayout.tsx` | Layout container penuh (`flex min-h-screen w-full`), memuat daftar masjid, meneruskan konteks masjid aktif, serta mengelola modal konfirmasi keluar. |
| `AdminSidebar` | `AdminSidebar.tsx` | Sidebar desktop `w-72` & drawer mobile responsif dengan 7 menu Admin Platform atau 9 menu Admin Masjid, kartu masjid aktif, dan kartu user. |
| `AdminHeader` | `AdminHeader.tsx` | Header `sticky top-0`: breadcrumb, judul halaman, pemilih konteks masjid aktif (`ADMIN_PLATFORM`) atau lencana terkunci (`ADMIN_MASJID`), pintasan Portal Publik, dan tombol Keluar. |

---

## 3. Komponen Primitif (`frontend/src/components/ui/`)

- `Button.tsx`: Varian `primary` (`#0F6B48`), `secondary`, `outline`, `ghost`, `danger`; ukuran `sm`, `md`, `lg`; status `isLoading`.
- `Input.tsx`, `Select.tsx`, `Textarea.tsx`: Label semantik, `hint` di atas elemen input, dukungan kelas `.imaruna-field` (`:user-invalid` / `.user-invalid-fallback`), dan `aria-describedby` hanya saat pesan error tampil.
- `Card.tsx`, `Switch.tsx`: Kartu panel terstandarisasi dan tombol switch aksesibel (`role="switch"`, `aria-checked`).
