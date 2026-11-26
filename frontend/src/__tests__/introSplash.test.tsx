import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { IntroSplash } from '@/components/common/IntroSplash';
import { INTRO_SESSION_KEY } from '@/utils/introSession';

function mockReducedMotion(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes('prefers-reduced-motion') ? matches : false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
    onchange: null,
  })) as unknown as typeof window.matchMedia;
}

describe('IntroSplash IMARUNA', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    mockReducedMotion(false);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('tampil pada kunjungan pertama dengan logo, nama, dan tagline lalu hilang otomatis tanpa sisa overlay', () => {
    render(<IntroSplash />);

    expect(screen.getByRole('status', { name: 'Memuat IMARUNA' })).toBeInTheDocument();
    expect(screen.getByText('IMARUNA')).toBeInTheDocument();
    expect(screen.getByText('Terhubung dalam Kebaikan')).toBeInTheDocument();
    expect(sessionStorage.getItem(INTRO_SESSION_KEY)).toBe('1');

    act(() => {
      vi.advanceTimersByTime(2400);
    });
    expect(screen.getByRole('status').getAttribute('data-phase')).toBe('leaving');

    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('tidak tampil lagi dalam sesi tab yang sama (refresh / kembali ke beranda)', () => {
    const first = render(<IntroSplash />);
    first.unmount();

    render(<IntroSplash />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('tombol Lewati intro menutup intro lebih cepat dan menghapus overlay', () => {
    render(<IntroSplash />);

    fireEvent.click(screen.getByRole('button', { name: 'Lewati intro' }));
    expect(screen.getByRole('status').getAttribute('data-phase')).toBe('leaving');

    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('tidak memutar animasi bila pengguna memilih reduced motion', () => {
    mockReducedMotion(true);
    render(<IntroSplash />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

