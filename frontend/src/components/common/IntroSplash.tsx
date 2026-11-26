import React, { useEffect, useState } from 'react';
import { clearIntroPending, markIntroSeen, shouldPlayIntro } from '@/utils/introSession';

type IntroPhase = 'playing' | 'leaving' | 'done';

const PLAY_MS = 2400; // durasi tampil sebelum mulai fade-out
const LEAVE_MS = 600; // durasi fade-out normal
const SKIP_LEAVE_MS = 350; // durasi fade-out saat Skip

/**
 * Animasi pembuka IMARUNA (Elegant Islamic Cinematic Welcome).
 * Overlay fixed di atas halaman; setelah selesai di-unmount sepenuhnya (tidak menyisakan overlay).
 */
export const IntroSplash: React.FC = () => {
  const [phase, setPhase] = useState<IntroPhase>(() => (shouldPlayIntro() ? 'playing' : 'done'));
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    if (phase === 'done') {
      clearIntroPending();
      return;
    }
    if (phase === 'playing') {
      markIntroSeen();
      const timer = window.setTimeout(() => setPhase('leaving'), PLAY_MS);
      return () => window.clearTimeout(timer);
    }
    // phase === 'leaving': halaman di belakang sudah dirender penuh, overlay memudar (crossfade)
    clearIntroPending();
    const timer = window.setTimeout(
      () => setPhase('done'),
      (skipped ? SKIP_LEAVE_MS : LEAVE_MS) + 50,
    );
    return () => window.clearTimeout(timer);
  }, [phase, skipped]);

  if (phase === 'done') return null;

  const handleSkip = () => {
    setSkipped(true);
    setPhase('leaving');
  };

  return (
    <div
      className="imaruna-intro"
      data-phase={phase}
      data-skipped={skipped ? 'true' : 'false'}
      role="status"
      aria-label="Memuat IMARUNA"
    >
      <div className="imaruna-intro-ornament" aria-hidden="true" />
      <div className="imaruna-intro-vignette" aria-hidden="true" />

      <div className="imaruna-intro-stage">
        {/* Bintang geometris islami (8 sudut) di belakang logo */}
        <svg
          className="imaruna-intro-star"
          viewBox="0 0 200 200"
          fill="none"
          stroke="#C5A15A"
          strokeWidth="0.6"
          aria-hidden="true"
        >
          <rect x="40" y="40" width="120" height="120" />
          <rect x="40" y="40" width="120" height="120" transform="rotate(45 100 100)" />
          <circle cx="100" cy="100" r="82" strokeDasharray="1.5 3.5" />
        </svg>

        {/* Logo resmi IMARUNA (ikon masjid yang sama dengan BrandLogo) */}
        <div className="imaruna-intro-logo-wrap">
          <div className="imaruna-intro-glow" aria-hidden="true" />
          <div className="imaruna-intro-logo">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-12 w-12 sm:h-14 sm:w-14"
              aria-hidden="true"
            >
              <path d="M12 3c-3.5 2.4-6 5.4-6 9v9h4v-5a2 2 0 0 1 4 0v5h4v-9c0-3.6-2.5-6.6-6-9Z" />
              <path d="M3 21h18" />
              <circle cx="12" cy="2" r="1" />
            </svg>
          </div>
        </div>

        <h1 className="imaruna-intro-name">IMARUNA</h1>
        <div className="imaruna-intro-line" aria-hidden="true" />
        <p className="imaruna-intro-tagline">Terhubung dalam Kebaikan</p>
      </div>

      <button type="button" className="imaruna-intro-skip" onClick={handleSkip}>
        Lewati intro
      </button>
    </div>
  );
};

