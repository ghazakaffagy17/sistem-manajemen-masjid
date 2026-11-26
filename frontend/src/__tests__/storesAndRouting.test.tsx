import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { JemaahLoginPage } from '@/features/authentication/JemaahLoginPage';
import { JemaahRegisterPage } from '@/features/authentication/JemaahRegisterPage';
import { MosqueAdminLoginPage } from '@/features/authentication/MosqueAdminLoginPage';
import { PlatformAdminLoginPage } from '@/features/authentication/PlatformAdminLoginPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { useAuthStore } from '@/stores/useAuthStore';

describe('LandingPage IMARUNA & AuthStore', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('menampilkan branding IMARUNA dan memenuhi revisi header & kartu Publik / Jamaah', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );

    expect(screen.getAllByText('IMARUNA').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Dari Masjid, Tumbuh Kebaikan untuk Umat')).toBeInTheDocument();

    // Top-right navbar menampilkan Portal Tamu dan Admin Platform
    const header = document.querySelector('header')!;
    expect(header).toHaveTextContent('Portal Tamu');
    expect(header).toHaveTextContent('Admin Platform');
    expect(header).not.toHaveTextContent('KTA Jamaah');
    expect(header).not.toHaveTextContent('Admin Masjid');

    // Hero CTA buttons dihilangkan (jalur masuk tersedia pada 2 kartu utama di bawah & navbar)
    expect(screen.queryByText('Eksplorasi Portal Tamu')).not.toBeInTheDocument();
    expect(screen.queryByText('Login Admin Masjid')).not.toBeInTheDocument();

    // Halaman utama hanya menampilkan 2 kartu (Admin Masjid dan Publik / Jamaah)
    expect(screen.queryByText('Masuk Admin Platform')).not.toBeInTheDocument();
    expect(screen.getByText('Masuk Admin Masjid')).toBeInTheDocument();
    expect(screen.getByText('Login Jamaah')).toBeInTheDocument();
    expect(screen.getByText('Daftar sebagai Jamaah/Publik')).toBeInTheDocument();
    expect(screen.queryByText('Jelajahi sebagai Tamu')).not.toBeInTheDocument();
  });

  it('JemaahRegisterPage memakai label Jamaah/Publik tanpa dropdown Pilih Masjid Induk', () => {
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <JemaahRegisterPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByText('Daftar sebagai Jamaah/Publik IMARUNA')).toBeInTheDocument();
    expect(screen.queryByText(/Pilih Masjid Induk/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText('Kata Sandi *')).toBeInTheDocument();
    expect(screen.getByLabelText('Konfirmasi Kata Sandi *')).toBeInTheDocument();
  });

  it('menampilkan tombol Lupa Kata Sandi pada login Admin Platform, Admin Masjid, dan Jamaah', () => {
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const { unmount } = render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <MosqueAdminLoginPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByRole('button', { name: 'Lupa Kata Sandi?' })).toBeInTheDocument();
    unmount();

    const jemaahRender = render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <JemaahLoginPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByRole('button', { name: 'Lupa Kata Sandi?' })).toBeInTheDocument();
    jemaahRender.unmount();

    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <PlatformAdminLoginPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByRole('button', { name: 'Lupa Kata Sandi?' })).toBeInTheDocument();
  });

  it('useAuthStore menyimpan & menghapus sesi JWT dengan normalisasi peran', () => {
    const store = useAuthStore.getState();
    const user = store.setSession('jwt-test-token', {
      id: 'u-1',
      name: 'Takmir Uji',
      email: 'takmir@test.id',
      role: 'ADMIN_MASJID',
      mosque_id: 'msq-1',
      is_active: 1,
    });

    expect(user.role).toBe('ADMIN_MASJID');
    expect(user.is_active).toBe(true);
    expect(useAuthStore.getState().token).toBe('jwt-test-token');

    useAuthStore.getState().clearSession();
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
  });
});
