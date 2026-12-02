import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Link2 } from 'lucide-react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/stores/useAppStore';
import type { MosqueArticle } from '@/types';
import {
  buildArticlePermanentUrl,
  buildFacebookShareUrl,
  buildTelegramShareUrl,
  buildWhatsAppShareUrl,
  copyTextToClipboard,
} from '@/utils/shareArticle';

interface ShareArticleModalProps {
  open: boolean;
  article: MosqueArticle | null;
  onClose: () => void;
}

const WhatsAppLogo: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
    <path
      fill="#25D366"
      d="M12 2a10 10 0 0 0-8.66 15l-1.2 4.38 4.49-1.18A10 10 0 1 0 12 2Z"
    />
    <path
      fill="#FFFFFF"
      d="M17.46 14.38c-.27-.14-1.6-.79-1.85-.88s-.43-.14-.61.14-.7.88-.86 1.06-.32.2-.59.07a7.47 7.47 0 0 1-2.2-1.36 8.27 8.27 0 0 1-1.52-1.9c-.16-.27 0-.42.12-.55.12-.12.27-.32.41-.48s.18-.27.27-.45a.5.5 0 0 0 0-.48c-.07-.14-.61-1.48-.84-2.02-.22-.53-.45-.46-.61-.47h-.52a1 1 0 0 0-.73.34 3.06 3.06 0 0 0-.96 2.27 5.32 5.32 0 0 0 1.11 2.83 12.16 12.16 0 0 0 4.66 4.13c.65.28 1.16.45 1.56.58a3.73 3.73 0 0 0 1.72.11c.52-.08 1.6-.65 1.83-1.28s.23-1.17.16-1.28-.25-.18-.52-.32Z"
    />
  </svg>
);

const FacebookLogo: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#1877F2" />
    <path
      fill="#FFFFFF"
      d="M13.5 19v-6.2h2.08l.31-2.42H13.5V8.84c0-.7.2-1.18 1.2-1.18H16V5.5c-.22-.03-1-.1-1.88-.1-1.86 0-3.13 1.13-3.13 3.22v1.76H8.9v2.42h2.09V19h2.51Z"
    />
  </svg>
);

const TelegramLogo: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#26A5E4" />
    <path
      fill="#FFFFFF"
      d="m17.34 7.72-1.93 9.1c-.14.64-.52.8-1.06.5l-2.94-2.17-1.42 1.37c-.16.16-.29.29-.6.29l.21-3 5.46-4.93c.24-.21-.05-.33-.37-.12l-6.75 4.25-2.9-.9c-.63-.2-.64-.63.13-.93l11.34-4.37c.53-.19.99.13.83.91Z"
    />
  </svg>
);

const InstagramLogo: React.FC = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
    <defs>
      <linearGradient id="imaruna-ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#FD5949" />
        <stop offset="50%" stopColor="#D6249F" />
        <stop offset="100%" stopColor="#285AEB" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#imaruna-ig-grad)" />
    <circle cx="12" cy="12" r="4.2" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
    <circle cx="17.2" cy="6.8" r="1.15" fill="#FFFFFF" />
  </svg>
);

export const ShareArticleModal: React.FC<ShareArticleModalProps> = ({
  open,
  article,
  onClose,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [liveMessage, setLiveMessage] = useState('');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setCopyStatus('idle');
    setLiveMessage('');
  }, [open, article?.id]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const permanentUrl = article ? buildArticlePermanentUrl(article) : '';

  const showCopyFeedback = (ok: boolean, customToast?: string) => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    setCopyStatus(ok ? 'copied' : 'failed');
    setLiveMessage(ok ? 'Link artikel berhasil disalin' : 'Gagal menyalin link artikel');
    if (ok) {
      pushToast(customToast ?? 'Link artikel berhasil disalin', 'success');
    } else {
      pushToast('Tidak dapat menyalin link secara otomatis. Silakan salin manual.', 'error');
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
      setLiveMessage('');
      copyTimerRef.current = null;
    }, 2500);
  };

  const handleCopyLink = async () => {
    if (!permanentUrl) return;
    const ok = await copyTextToClipboard(permanentUrl);
    showCopyFeedback(ok);
  };

  const openShareTab = (shareUrl: string) => {
    if (!shareUrl) return;
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  };

  const handleShareInstagram = async () => {
    if (!article || !permanentUrl) return;
    const canWebShare =
      typeof navigator !== 'undefined' && typeof navigator.share === 'function';

    if (canWebShare) {
      try {
        await navigator.share({
          title: article.title,
          text: article.title,
          url: permanentUrl,
        });
        return;
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    const copied = await copyTextToClipboard(permanentUrl);
    if (copied) {
      showCopyFeedback(
        true,
        'Link artikel berhasil disalin. Silakan tempel tautan saat membuka Instagram.',
      );
    } else {
      pushToast('Silakan salin tautan artikel dan buka Instagram.', 'info');
    }
    openShareTab('https://www.instagram.com/');
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Bagikan Artikel Ini"
      subtitle={article ? article.mosque_name || 'Berita & Dakwah IMARUNA' : undefined}
      size="sm"
      footer={
        <Button variant="outline" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      {article && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="line-clamp-2 text-sm font-bold text-[#172033]">
              {article.title}
            </div>
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
              <Link2 className="h-3.5 w-3.5 shrink-0 text-[#0B5137]" aria-hidden="true" />
              <span className="truncate font-mono text-[11px] text-[#475569]">
                {permanentUrl}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0B5137] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#073B28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5137]"
            >
              {copyStatus === 'copied' ? (
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {copyStatus === 'copied' ? 'Link Artikel Tersalin' : 'Salin Link Artikel'}
              </span>
            </button>
            <div role="status" className="min-h-4 text-center text-xs font-semibold text-[#0B5137]">
              {liveMessage}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => openShareTab(buildWhatsAppShareUrl(article.title, permanentUrl))}
              className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#172033] transition hover:border-emerald-300 hover:bg-emerald-50/40"
            >
              <span className="flex items-center gap-2.5">
                <WhatsAppLogo />
                <span>WhatsApp</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => openShareTab(buildFacebookShareUrl(permanentUrl, article.title))}
              className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#172033] transition hover:border-blue-300 hover:bg-blue-50/40"
            >
              <span className="flex items-center gap-2.5">
                <FacebookLogo />
                <span>Facebook</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => openShareTab(buildTelegramShareUrl(article.title, permanentUrl))}
              className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#172033] transition hover:border-sky-300 hover:bg-sky-50/40"
            >
              <span className="flex items-center gap-2.5">
                <TelegramLogo />
                <span>Telegram</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => void handleShareInstagram()}
              className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-[#172033] transition hover:border-pink-300 hover:bg-pink-50/40"
            >
              <span className="flex items-center gap-2.5">
                <InstagramLogo />
                <span>Instagram</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </ModalDialog>
  );
};

