import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AnimatedWords } from '@/components/common/AnimatedWords';

describe('AnimatedWords', () => {
  it('memecah teks menjadi kata animasi dengan jeda bertahap, teks lengkap tetap tersedia untuk pembaca layar', () => {
    const { container } = render(
      <AnimatedWords as="h1" text="Dari Masjid, Tumbuh Kebaikan" delay={0.2} step={0.1} />,
    );

    // teks lengkap ada satu kali (sr-only) sehingga tetap bisa dicari/dibaca
    expect(screen.getByText('Dari Masjid, Tumbuh Kebaikan')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Dari Masjid, Tumbuh Kebaikan' })).toBeInTheDocument();

    const words = container.querySelectorAll('.imaruna-word');
    expect(Array.from(words).map((w) => w.textContent)).toEqual(['Dari', 'Masjid,', 'Tumbuh', 'Kebaikan']);
    expect(Array.from(words).map((w) => (w as HTMLElement).style.animationDelay)).toEqual([
      '0.20s',
      '0.30s',
      '0.40s',
      '0.50s',
    ]);
    expect(words[0].closest('[aria-hidden="true"]')).not.toBeNull();
  });
});

