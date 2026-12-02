import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  HeartHandshake,
  Landmark,
  QrCode,
  Zap,
  ZoomIn,
} from 'lucide-react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { publicService } from '@/services/endpoints/publicService';
import { useAppStore } from '@/stores/useAppStore';
import { resolveBankInfo, SUPPORTED_BANKS } from '@/utils/bankCatalog';
import { formatCurrencyIDR, INCOME_CATEGORIES } from '@/utils/formatters';

interface QrisDisplayWidgetProps {
  mosqueId?: string;
  qrisImage?: string | null;
  mosqueName: string;
  bankName?: string | null;
  bankAccount?: string | null;
  compact?: boolean;
  defaultDonorName?: string;
  onOpenZakatModal?: () => void;
  onAutoRecorded?: () => void;
}

const INFAQ_QUICK_AMOUNTS = [20000, 50000, 100000, 250000];

export const QrisDisplayWidget: React.FC<QrisDisplayWidgetProps> = ({
  mosqueId,
  qrisImage,
  mosqueName,
  bankName,
  bankAccount,
  compact = false,
  defaultDonorName = '',
  onOpenZakatModal,
  onAutoRecorded,
}) => {
  const [zoomOpen, setZoomOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const pushToast = useAppStore((s) => s.pushToast);

  // State Pencatatan Otomatis setelah Scan QRIS / Transfer Bank / E-Wallet
  const [autoOpen, setAutoOpen] = useState(false);
  const [donorName, setDonorName] = useState(defaultDonorName);
  const [category, setCategory] = useState<string>(INCOME_CATEGORIES[0]);
  const [paymentMethod, setPaymentMethod] = useState<string>('Scan Barcode QRIS');
  const [amount, setAmount] = useState<string>('50000');
  const [description, setDescription] = useState<string>('');
  const [isSubmittingAuto, setIsSubmittingAuto] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<string | null>(null);

  useEffect(() => {
    setDonorName(defaultDonorName);
  }, [defaultDonorName]);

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

  const handleSubmitAuto = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!mosqueId) return;

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      pushToast('Masukkan nominal infaq/sedekah lebih dari Rp 0.', 'error');
      return;
    }

    setIsSubmittingAuto(true);
    try {
      const created = await publicService.submitAutoInfaq(mosqueId, {
        donor_name: donorName.trim() || 'Hamba Allah',
        category,
        payment_method: paymentMethod,
        amount: numericAmount,
        description: description.trim() || `${category} melalui ${paymentMethod}`,
      });
      setLastReceipt(created.receipt_number || 'TERCATAT');
      setDescription('');
      pushToast(
        `${category} (${formatCurrencyIDR(numericAmount)}) berhasil tercatat otomatis ke sistem masjid!`,
        'success',
      );
      onAutoRecorded?.();
    } catch (err) {
      pushToast(extractErrorMessage(err, 'Gagal mencatat transaksi otomatis.'), 'error');
    } finally {
      setIsSubmittingAuto(false);
    }
  };

  return (
    <div className="w-full space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* Pratinjau Barcode QRIS */}
        <div className="flex flex-col items-center">
          {hasQris ? (
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              title="Klik untuk memperbesar Barcode QRIS"
              className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-xs transition hover:border-[#0B5137] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5137]"
            >
              <img
                src={qrisImage ?? ''}
                alt={`Barcode QRIS ${mosqueName}`}
                className={compact ? 'h-32 w-32 object-contain' : 'h-44 w-44 object-contain'}
              />
              <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-slate-900/75 px-2 py-1 text-[11px] font-semibold text-white opacity-90 transition group-hover:bg-[#073B28]">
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
                QRIS Infaq belum diunggah
              </span>
            </div>
          )}
        </div>

        {/* Informasi Transfer Bank & Panduan Infaq */}
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4ED] px-2.5 py-0.5 text-xs font-semibold text-[#0B5137]">
              <Landmark className="h-3.5 w-3.5" />
              Kanal Infaq &amp; Sedekah Resmi (Terpisah dari Zakat)
            </span>
            <h4 className="mt-2 text-sm font-bold text-[#172033]">
              Salurkan Infaq Terbaik ke {mosqueName}
            </h4>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {hasQris
                ? 'Pindai barcode QRIS Infaq & Sedekah di samping menggunakan aplikasi mobile banking atau dompet digital, atau transfer ke rekening resmi masjid.'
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
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0B5137]">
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

          {onOpenZakatModal && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#0B5137]/20 bg-[#E8F4ED]/55 px-4 py-2.5">
              <div className="text-xs text-[#0B5137]">
                <strong>Ingin menunaikan Zakat atau Wakaf?</strong> Gunakan barcode QRIS Zakat yang terpisah.
              </div>
              <Button size="sm" variant="primary" onClick={onOpenZakatModal}>
                <HeartHandshake className="h-3.5 w-3.5" />
                Tunaikan Zakat &amp; Wakaf
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Fitur Pencatatan Otomatis setelah Scan Barcode QRIS / Transfer Bank */}
      {mosqueId && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-sky-700" />
              <div>
                <p className="text-xs font-extrabold text-[#172033]">
                  Pencatatan Otomatis Scan QRIS / Transfer Bank &amp; E-Wallet
                </p>
                <p className="text-[11px] text-[#64748B]">
                  Sudah scan barcode atau transfer? Konfirmasikan di sini agar jenis pemasukan langsung terekap otomatis di pembukuan masjid.
                </p>
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              variant={autoOpen ? 'outline' : 'primary'}
              onClick={() => setAutoOpen((prev) => !prev)}
            >
              {autoOpen ? 'Tutup Form Otomatis' : 'Sudah Scan / Transfer? Catat Otomatis'}
            </Button>
          </div>

          {lastReceipt && (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0B5137]" />
              <span>
                Tercatat otomatis di daftar Infaq &amp; Sedekah masjid dengan nomor bukti{' '}
                <strong className="font-mono">#{lastReceipt}</strong>.
              </span>
            </div>
          )}

          {autoOpen && (
            <form onSubmit={handleSubmitAuto} className="mt-4 grid grid-cols-1 gap-3 border-t border-sky-200/80 pt-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#172033]">
                  Nama Donatur / Jamaah
                </label>
                <input
                  type="text"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="Contoh: Hamba Allah / Budi"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#172033] focus:border-[#0B5137] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#172033]">
                  Jenis Pemasukan *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033] focus:border-[#0B5137] focus:outline-none"
                >
                  {INCOME_CATEGORIES.filter((c) => !c.toLowerCase().includes('zakat')).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value="Sedekah Umum">Sedekah Umum</option>
                  <option value="Infaq Pendidikan & Dakwah">Infaq Pendidikan &amp; Dakwah</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#172033]">
                  Metode Pembayaran Digunakan *
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033] focus:border-[#0B5137] focus:outline-none"
                >
                  <option value="Scan Barcode QRIS">Scan Barcode QRIS Infaq</option>
                  {SUPPORTED_BANKS.map((bank) => (
                    <option key={bank.id} value={bank.name}>
                      Transfer {bank.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#172033]">
                  Nominal Donasi (Rp) *
                </label>
                <input
                  type="number"
                  min={1000}
                  step="1000"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#172033] focus:border-[#0B5137] focus:outline-none"
                />
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {INFAQ_QUICK_AMOUNTS.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAmount(String(val))}
                      className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-[#0B5137] hover:bg-[#E8F4ED]"
                    >
                      {formatCurrencyIDR(val)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#172033]">
                  Keterangan Tujuan / Peruntukan Pemasukan *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: Sedekah subuh untuk santunan anak yatim / Infaq renovasi atap masjid"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#172033] focus:border-[#0B5137] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end">
                <Button type="submit" size="sm" variant="primary" isLoading={isSubmittingAuto}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Kirim &amp; Catat Otomatis ke Masjid
                </Button>
              </div>
            </form>
          )}
        </div>
      )}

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
