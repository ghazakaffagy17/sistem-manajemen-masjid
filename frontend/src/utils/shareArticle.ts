import type { MosqueArticle } from '@/types';

const DEFAULT_PUBLIC_SITE_ORIGIN = 'https://imaruna.id';

export function buildArticleSlug(title: string): string {
  const normalized = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180)
    .replace(/-+$/g, '');
  return normalized || 'artikel-dakwah';
}

export function resolveArticleIdentifier(
  article: Pick<MosqueArticle, 'id' | 'slug' | 'title'>,
): string {
  const slug = article.slug?.trim();
  if (slug) return slug;
  return article.id;
}

export function isLocalhostUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    return host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '::1';
  } catch {
    return false;
  }
}

export function getPublicSiteOrigin(): string {
  const configured = (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined)?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return DEFAULT_PUBLIC_SITE_ORIGIN;
}

export function buildArticlePermanentUrl(
  article: Pick<MosqueArticle, 'id' | 'slug' | 'title'>,
  customOrigin?: string,
): string {
  const origin = (customOrigin ?? getPublicSiteOrigin()).replace(/\/+$/, '');
  const identifier = resolveArticleIdentifier(article);
  return `${origin}/berita-dakwah/${encodeURIComponent(identifier)}`;
}

export function buildArticleShareText(title: string, url: string): string {
  return `${title.trim()}\n\n${url}`;
}

export function buildWhatsAppShareUrl(title: string, url: string): string {
  return `https://wa.me/?text=${encodeURIComponent(buildArticleShareText(title, url))}`;
}

export function buildFacebookShareUrl(url: string, title?: string): string {
  const quoteParam = title?.trim() ? `&quote=${encodeURIComponent(title.trim())}` : '';
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}${quoteParam}`;
}

export function buildTelegramShareUrl(title: string, url: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title.trim())}`;
}

function legacyCopyText(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) return false;
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;inset-inline-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return legacyCopyText(text);
    }
  }
  return legacyCopyText(text);
}

