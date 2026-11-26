/**
 * Pengaturan pemutaran animasi pembuka IMARUNA.
 * Flag disimpan di sessionStorage (per tab) sehingga intro hanya tampil sekali per sesi tab.
 * Catatan: key & atribut yang sama juga dipakai skrip kecil di index.html (anti-flicker).
 */
export const INTRO_SESSION_KEY = 'imaruna_intro_seen';
export const INTRO_PENDING_ATTR = 'data-imaruna-intro';

export function shouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return false;
    return !window.sessionStorage.getItem(INTRO_SESSION_KEY);
  } catch {
    return false;
  }
}

export function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    /* sessionStorage tidak tersedia: abaikan */
  }
}

export function clearIntroPending(): void {
  if (typeof document !== 'undefined') {
    document.documentElement.removeAttribute(INTRO_PENDING_ATTR);
  }
}

