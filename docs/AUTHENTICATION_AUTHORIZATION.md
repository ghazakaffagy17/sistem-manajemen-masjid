# Autentikasi, Otorisasi & Multi-Tenancy — IMARUNA

**Tanggal Pembaruan:** 21 November 2026

---

## 1. Lima Jalur Autentikasi & Registrasi

| Jalur | Rute React | Endpoint Backend | Deskripsi Alur |
| :--- | :--- | :--- | :--- |
| **Login Admin Platform** | `/login/platform` | `POST /api/auth/login` | Memverifikasi kredensial; hanya mengizinkan role `ADMIN_PLATFORM` masuk ke `/platform/dashboard`. |
| **Login Admin Masjid** | `/login/admin-masjid` | `POST /api/auth/login` | Memverifikasi kredensial; mengizinkan role `ADMIN_MASJID` masuk ke `/masjid/dashboard`. |
| **Login Jemaah** | `/login/jemaah` | `POST /api/auth/login` | Memverifikasi kredensial; mengizinkan role `JEMAAH` masuk ke `/jemaah`. |
| **Registrasi Jemaah** | `/register/jemaah` | `POST /api/auth/register` | Memilih masjid induk dari `/api/public/mosques`, mengisi nama/email/telepon/password, otomatis login dengan KTA Jemaah. |
| **Registrasi Masjid & Akses Takmir** | `/register/masjid` | `POST /api/auth/register-mosque` | Tab 1: Daftarkan masjid baru + akun admin takmir awal ke backend MySQL. Tab 2: Ajukan akses pengurus ke masjid terdaftar (antrean klien lokal sebagaimana pada aplikasi Flutter). |

*(Catatan keamanan UI: Kredensial demo tidak pernah diisi otomatis/hardcoded di kolom input halaman login produksi; dokumentasi pengujian dicatat terpisah pada `TESTING_REPORT.md`.)*

---

## 2. Alur Siklus Token JWT di React

```mermaid
sequenceDiagram
    participant U as Pengguna
    participant FE as React (useAuthStore + Axios)
    participant BE as Express (/api/auth & middleware)

    U->>FE: Submit Login Form
    FE->>BE: POST /api/auth/login { email, password }
    BE-->>FE: { success: true, data: { token, user } }
    FE->>FE: Simpan token di localStorage ('imaruna_token') & state Zustand
    Note over FE,BE: Pada setiap request berikutnya:
    FE->>BE: Authorization: Bearer <token>
    BE->>BE: authenticate() & authorize() & tenantIsolation()
    alt Token valid
        BE-->>FE: 200 OK { success: true, data }
    else Token kadaluwarsa / tidak valid (401)
        BE-->>FE: 401 Unauthorized
        FE->>FE: Interceptor hapus sesi & arahkan ke halaman landing/login
    end
```

---

## 3. Penjagaan Rute (`ProtectedRoute`) & Matriks RBAC

1. `ADMIN_PLATFORM`: Diarahkan otomatis dari area auth ke `/platform/dashboard`. Dapat mengakses `/platform/*` dan dapat melihat konteks masjid mana pun lewat selector header. Tidak bisa membuka `/jemaah`.
2. `ADMIN_MASJID`: Diarahkan otomatis ke `/masjid/dashboard`. Hanya dapat mengakses `/masjid/*` dan seluruh operasi API terkunci ke `user.mosque_id` sesuai penegakan `tenantIsolation` di backend.
3. `JEMAAH`: Diarahkan otomatis ke `/jemaah`. Dapat mengakses `/jemaah` dan `/portal-publik`, namun dilarang masuk ke `/platform/*` atau `/masjid/*`.
4. **Penanganan Hidrasi Sesi:** Saat aplikasi dimuat dengan token tersimpan di `localStorage`, `useAuthStore.hydrate()` memanggil `GET /api/auth/me` sebelum me-render rute terproteksi agar tidak terjadi kedipan redirect palsu.

