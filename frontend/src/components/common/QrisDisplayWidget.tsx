import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Landmark, QrCode, ZoomIn } from 'lucide-react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/stores/useAppStore';
import { resolveBankInfo } from '@/utils/bankCatalog';

interface QrisDisplayWidgetProps {
  qrisImage?: string | null;
  mosqueName: string;
  bankName?: string | null;
  bankAccount?: string | null;
  compact?: boolean;
}

export const QrisDisplayWidget: React.FC<QrisDisplayWidgetProps> = ({
  qrisImage,
  mosqueName,
  bankName,
  bankAccount,
  compact = false,
}) => {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const pushToast = useAppStore((s) => s.pushToast);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const hasQris = Boolean(qrisImage && qrisImage.trim().length > 0);
  const hasBank = Boolean(bankAccount && bankAccount.trim().length > 0);
  const displayBankName = bankName?.trim() || 'Bank Syariah Indonesia (BSI)';
  const bankInfo = resolveBankInfo(displayBankName);

  const handleCopyAccount = async () => {
    if (!bankAccount) return;
    try {
      await navigator.clipboard.writeText(bankAccount);
      setCopied(true);
      pushToast(`Nomor rekening ${bankAccount} berhasil disalin.`, 'success');
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2500);
    } catch {
      pushToast('Gagal menyalin nomor rekening ke clipboard.', 'error');
    }
  };

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* Pratinjau Barcode QRIS */}
        <div className="flex flex-col items-center">
          {hasQris ? (
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              title="Klik untuk memperbesar Barcode QRIS"
              className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-xs transition hover:border-[#0F6B48] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B48]"
            >
              <img
                src={qrisImage ?? ''}
                alt={`Barcode QRIS ${mosqueName}`}
                className={compact ? 'h-32 w-32 object-contain' : 'h-44 w-44 object-contain'}
              />
              <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-slate-900/75 px-2 py-1 text-[11px] font-semibold text-white opacity-90 transition group-hover:bg-[#0F6B48]">
                <ZoomIn className="h-3 w-3" /> Perbesar
              </span>
            </button>
          ) : (
            <div
              className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 text-center ${
                compact ? 'h-32 w-32' : 'h-44 w-44'
              }`}
            >
              <QrCode className="mb-2 h-8 w-8 text-slate-400" />
              <span className="text-xs font-semibold text-[#64748B]">
                Belum ada Barcode
              </span>
              <span className="mt-0.5 text-[11px] text-slate-400">
                QRIS belum diunggah
              </span>
            </div>
          )}
        </div>

        {/* Informasi Transfer Bank & Panduan Infaq */}
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4ED] px-2.5 py-0.5 text-xs font-semibold text-[#0B5137]">
              <Landmark className="h-3.5 w-3.5" />
              Kanal Infaq & Sedekah Resmi
            </span>
            <h4 className="mt-2 text-sm font-bold text-[#172033]">
              Salurkan Infaq Terbaik ke {mosqueName}
            </h4>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {hasQris
                ? 'Pindai barcode QRIS di samping menggunakan aplikasi mobile banking atau dompet digital mana pun, atau transfer ke rekening resmi masjid.'
                : 'Anda dapat berinfaq melalui transfer ke rekening resmi masjid di bawah ini.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              {bankInfo ? (
                <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 shadow-2xs">
                  <img
                    src={bankInfo.logoUrl}
                    alt={`Logo ${bankInfo.name}`}
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0F6B48]">
                  <Landmark className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#64748B]">
                  {displayBankName}
                </div>
                <div className="mt-0.5 truncate font-mono text-base font-bold text-[#172033]">
                  {hasBank ? bankAccount : 'Nomor rekening belum dicantumkan'}
                </div>
              </div>
            </div>

            {hasBank && (
              <Button size="sm" variant="secondary" onClick={handleCopyAccount}>
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Salin Rekening
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Modal Zoom Barcode QRIS */}
      <ModalDialog
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={`QRIS Donasi — ${mosqueName}`}
        subtitle={displayBankName || 'Scan menggunakan aplikasi pembayaran mendukung QRIS'}
        size="sm"
        footer={
          <Button variant="primary" onClick={() => setZoomOpen(false)}>
            Tutup Pratinjau
          </Button>
        }
      >
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <img
              src={qrisImage ?? ''}
              alt={`Barcode QRIS Besar ${mosqueName}`}
              className="h-72 w-72 max-w-full object-contain"
            />
          </div>
          {hasBank && (
            <div className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left">
              <div className="flex items-center gap-2.5">
                {bankInfo && (
                  <img
                    src={bankInfo.logoUrl}
                    alt={`Logo ${bankInfo.name}`}
                    className="h-8 w-12 shrink-0 rounded border border-slate-200 bg-white object-contain p-1"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-[#64748B]">{displayBankName}</div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-[#172033]">
                      {bankAccount}
                    </span>
                    <Button size="sm" variant="outline" onClick={handleCopyAccount}>
                      <Copy className="h-3.5 w-3.5" /> Salin
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ModalDialog>
    </div>
  );
};
