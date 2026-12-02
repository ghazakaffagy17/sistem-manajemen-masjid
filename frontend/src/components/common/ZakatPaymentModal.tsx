import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  HeartHandshake,
  Landmark,
  ListChecks,
  MessageCircle,
  QrCode,
  X,
  Zap,
  ZoomIn,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { ZakatType } from '@/lib/types/zakat';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { publicService } from '@/services/endpoints/publicService';
import { useAppStore } from '@/stores/useAppStore';
import type { Mosque } from '@/types';
import { SUPPORTED_BANKS } from '@/utils/bankCatalog';
import { formatCurrencyIDR } from '@/utils/formatters';

export function normalizeWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function buildZakatWhatsAppHref(rawPhone: string, mosqueName: string): string | null {
  const normalized = normalizeWhatsAppNumber(rawPhone);
  if (!normalized) return null;
  const text = encodeURIComponent(
    `Assalamu'alaikum UPZ / Takmir ${mosqueName}, saya ingin mengirimkan bukti transfer untuk konfirmasi pembayaran Zakat & Wakaf.`,
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

export type ZakatModalMosque = Pick<
  Mosque,
  'name' | 'phone' | 'bank_name' | 'bank_account' | 'zakat_qris_image'
> & { id?: string };

interface ZakatPaymentContentProps {
  mosque: ZakatModalMosque;
  defaultPersonName?: string;
  onOpenPopupModal?: () => void;
  onAutoRecorded?: () => void;
}

export const ZakatPaymentContent: React.FC<ZakatPaymentContentProps> = ({
  mosque,
  defaultPersonName = '',
  onOpenPopupModal,
  onAutoRecorded,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [copiedBank, setCopiedBank] = useState(false);
  const [qrZoomed, setQrZoomed] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  // Form pencatatan otomatis zakat
  const [autoOpen, setAutoOpen] = useState(false);
  const [personName, setPersonName] = useState(defaultPersonName);
  const [zakatType, setZakatType] = useState<ZakatType>('FITRAH');
  const [familyMembers, setFamilyMembers] = useState('1');
  const [paymentChannel, setPaymentChannel] = useState('Scan Barcode QRIS Zakat');
  const [amountIdr, setAmountIdr] = useState('45000');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<string | null>(null);

  useEffect(() => {
    setPersonName(defaultPersonName);
  }, [defaultPersonName]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const hasZakatQris = Boolean(mosque.zakat_qris_image && mosque.zakat_qris_image.trim().length > 0);
  const hasPhone = Boolean(mosque.phone && mosque.phone.trim().length > 0);
  const hasBank = Boolean(mosque.bank_account && mosque.bank_account.trim().length > 0);
  const waHref = hasPhone ? buildZakatWhatsAppHref(mosque.phone, mosque.name) : null;

  const handleCopyAccount = async () => {
    if (!mosque.bank_account) return;
    try {
      await navigator.clipboard.writeText(mosque.bank_account);
      setCopiedBank(true);
      pushToast(`Nomor rekening ${mosque.bank_account} berhasil disalin.`, 'success');
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedBank(false);
        copyTimerRef.current = null;
      }, 2500);
    } catch {
      pushToast('Gagal menyalin nomor rekening ke clipboard.', 'error');
    }
  };

  const handleSoulsChange = (nextSoulsStr: string) => {
    setFamilyMembers(nextSoulsStr);
    const souls = Math.max(1, parseInt(nextSoulsStr, 10) || 1);
    if (zakatType === 'FITRAH') {
      setAmountIdr(String(souls * 45000));
    }
  };

  const handleAutoSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!mosque.id) return;

    const numericAmount = Number(amountIdr);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      pushToast('Nominal zakat harus lebih dari Rp 0.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await publicService.submitAutoZakat(mosque.id, {
        person_name: personName.trim() || 'Muzakki Hamba Allah',
        zakat_type: zakatType,
        family_members: Math.max(1, parseInt(familyMembers, 10) || 1),
        payment_channel: paymentChannel,
        amount_idr: numericAmount,
        description:
          description.trim() ||
          `Pembayaran ${zakatType} otomatis via ${paymentChannel}`,
      });
      setLastReceipt(res.receipt_number || 'AUTO-ZKT');
      setDescription('');
      pushToast(
        `Zakat sebesar ${formatCurrencyIDR(numericAmount)} berhasil tercatat otomatis ke Manajemen Zakat & Keuangan masjid!`,
        'success',
      );
      onAutoRecorded?.();
    } catch (err) {
      pushToast(extractErrorMessage(err, 'Gagal mencatat transaksi zakat otomatis.'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Kolom Kiri: Standee Barcode QRIS Zakat & Wakaf */}
        <div className="flex flex-col items-center lg:col-span-5">
          <p className="mb-3 text-center text-sm font-medium text-[#64748B]">
            Scan QRIS di bawah ini
          </p>

          <div className="relative w-full max-w-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-md">
            {/* Aksen segitiga merah khas standee QRIS Nasional */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-16 h-20 w-8 bg-[#DC2626]"
              style={{ clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 h-20 w-24 bg-[#DC2626]"
              style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
            />

            <div className="relative z-10 flex flex-col items-center text-center">
              {/* Bar Header QRIS */}
              <div className="mb-2 flex w-full items-center justify-between border-b border-slate-100 pb-2 text-[10px] font-bold text-[#172033]">
                <span className="tracking-tight font-extrabold text-sm text-[#172033]">
                  QRIS <span className="font-normal text-[9px] text-[#64748B]">Zakat &amp; Wakaf</span>
                </span>
                <span className="rounded bg-[#E8F4ED] px-1.5 py-0.5 text-[10px] font-extrabold text-[#0B5137]">
                  UPZ RESMI
                </span>
              </div>

              <div className="mb-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#172033]">
                  UPZ ZAKAT {mosque.name}
                </p>
                <p className="text-[10px] font-medium text-[#64748B]">
                  Khusus Penyaluran Zakat &amp; Wakaf
                </p>
              </div>

              {hasZakatQris ? (
                <button
                  type="button"
                  onClick={() => setQrZoomed((prev) => !prev)}
                  title="Klik untuk memperbesar Barcode QRIS Zakat"
                  className="group relative my-1 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 transition hover:border-[#0B5137]"
                >
                  <img
                    src={mosque.zakat_qris_image ?? ''}
                    alt={`Barcode QRIS Zakat & Wakaf ${mosque.name}`}
                    className={
                      qrZoomed
                        ? 'h-64 w-64 object-contain transition-all'
                        : 'h-48 w-48 object-contain transition-all'
                    }
                  />
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    <ZoomIn className="h-3 w-3" />
                    {qrZoomed ? 'Perkecil' : 'Perbesar QRIS'}
                  </span>
                </button>
              ) : (
                <div className="my-2 flex h-48 w-48 flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 text-center">
                  <QrCode className="mb-2 h-10 w-10 text-slate-400" />
                  <p className="text-xs font-bold text-[#172033]">Barcode QRIS Zakat Belum Diunggah</p>
                  <p className="mt-1 text-[11px] leading-snug text-[#64748B]">
                    Admin {mosque.name} belum mengunggah foto barcode khusus Zakat &amp; Wakaf.
                  </p>
                </div>
              )}

              <div className="mt-2 pt-1 text-[10px] font-extrabold tracking-wide text-[#172033]">
                SATU QRIS UNTUK SEMUA
              </div>
              <div className="text-[9px] text-[#64748B]">
                Mendukung M-Banking &amp; E-Wallet Nasional
              </div>
            </div>
          </div>

          {onOpenPopupModal && (
            <button
              type="button"
              onClick={onOpenPopupModal}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#0B5137] hover:underline"
            >
              <ZoomIn className="h-3.5 w-3.5" />
              Buka Tampilan Popup Zakat &amp; Wakaf
            </button>
          )}
        </div>

        {/* Kolom Kanan: Panduan Pembayaran + Kotak Niat Menunaikan Zakat */}
        <div className="lg:col-span-7">
          <div className="space-y-5 rounded-2xl border border-[#0B5137]/20 bg-[#F4FAF7] p-5 sm:p-6">
            <div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0B5137]">
                <ListChecks className="h-5 w-5 shrink-0" />
                Panduan Pembayaran
              </h3>

              <ol className="mt-3.5 space-y-3 pl-5 text-sm leading-relaxed text-[#172033] list-decimal">
                <li>
                  Lakukan proses Transfer melalui scan QRIS Zakat di samping atau dari ATM,
                  M-banking, i-banking, SMS-banking, maupun teller bank.
                </li>
                <li>
                  Simpan bukti transfer dan lakukan konfirmasi melalui{' '}
                  <strong className="font-extrabold text-[#172033]">
                    WhatsApp: {hasPhone ? mosque.phone : 'Belum dicantumkan masjid'}.
                  </strong>
                </li>
              </ol>

              {/* Rekening Transfer Opsional & Tombol Langsung WhatsApp Masjid */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0B5137] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#073B28]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Konfirmasi via WhatsApp ({mosque.phone})
                    <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                  </a>
                )}

                {hasBank && (
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#172033] transition hover:border-[#0B5137] hover:text-[#0B5137]"
                  >
                    <Landmark className="h-3.5 w-3.5 text-[#0B5137]" />
                    <span>
                      {mosque.bank_name || 'Bank Syariah'}: {mosque.bank_account}
                    </span>
                    {copiedBank ? (
                      <Check className="h-3.5 w-3.5 text-[#0B5137]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#64748B]" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Kartu Hijau Tua: Bacaan Niat Menunaikan Zakat */}
            <div className="rounded-2xl bg-gradient-to-br from-[#063824] via-[#08472E] to-[#0B5137] p-5 text-white shadow-md sm:p-6">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#F59E0B]">
                <Building2 className="h-4 w-4 shrink-0" />
                <span>Niat Menunaikan Zakat</span>
              </div>

              <p
                dir="rtl"
                lang="ar"
                className="mt-4 text-center text-xl font-semibold leading-loose text-white sm:text-2xl"
              >
                نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ مَالِي فَرْضًا لِلّٰهِ تَعَالَى
              </p>

              <p className="mt-3 text-center text-xs italic text-emerald-100 sm:text-sm">
                &ldquo;Nawaitu an ukhrija zakata maali fardhan lillahi ta&apos;ala.&rdquo;
              </p>

              <p className="mt-2 text-center text-xs leading-relaxed text-emerald-50/90 sm:text-sm">
                Aku niat mengeluarkan zakat hartaku fardhu karena Allah Ta&apos;ala.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Panel Pencatatan Otomatis Pembayaran Zakat */}
      {mosque.id && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-sky-700" />
              <div>
                <p className="text-xs font-extrabold text-[#172033]">
                  Pencatatan Otomatis Zakat &amp; Wakaf (Setelah Scan QRIS / Transfer)
                </p>
                <p className="text-[11px] text-[#64748B]">
                  Transaksi akan langsung terekap otomatis ke daftar Manajemen Zakat dan Keuangan masjid sesuai keterangan jenis zakat Anda.
                </p>
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              variant={autoOpen ? 'outline' : 'primary'}
              onClick={() => setAutoOpen((prev) => !prev)}
            >
              {autoOpen ? 'Tutup Form Zakat Otomatis' : 'Sudah Scan / Transfer? Catat Otomatis'}
            </Button>
          </div>

          {lastReceipt && (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0B5137]" />
              <span>
                Zakat berhasil dicatat otomatis ke daftar UPZ Masjid dengan nomor bukti{' '}
                <strong className="font-mono">#{lastReceipt}</strong>.
              </span>
            </div>
          )}

          {autoOpen && (
            <form
              onSubmit={handleAutoSubmit}
              className="mt-4 grid grid-cols-1 gap-3 border-t border-sky-200/80 pt-3 sm:grid-cols-2 lg:grid-cols-3"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#172033]">
                  Nama Muzakki / Kepala Keluarga *
                </label>
                <input
                  type="text"
                  required
                  value={personName}
                  onChange={(e) => setPersonName(e.target.value)}
                  placeholder="Contoh: Keluarga H. Ahmad"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#172033] focus:border-[#0B5137] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#172033]">
                  Jenis Zakat *
                </label>
                <select
                  value={zakatType}
                  onChange={(e) => setZakatType(e.target.value as ZakatType)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033] focus:border-[#0B5137] focus:outline-none"
                >
                  <option value="FITRAH">Zakat Fitrah (Rp 45.000 / jiwa)</option>
                  <option value="MAL">Zakat Mal (2,5% Harta/Profesi)</option>
                  <option value="FIDYAH">Fidyah</option>
                  <option value="INFAQ_ZAKAT">Wakaf / Infaq ZIS</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#172033]">
                  Metode Pembayaran *
                </label>
                <select
                  value={paymentChannel}
                  onChange={(e) => setPaymentChannel(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033] focus:border-[#0B5137] focus:outline-none"
                >
                  <option value="Scan Barcode QRIS Zakat">Scan Barcode QRIS Zakat</option>
                  {SUPPORTED_BANKS.map((bank) => (
                    <option key={bank.id} value={bank.name}>
                      Transfer {bank.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#172033]">
                  Jumlah Jiwa
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={familyMembers}
                  onChange={(e) => handleSoulsChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#172033] focus:border-[#0B5137] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#172033]">
                  Nominal Transfer / Scan (Rp) *
                </label>
                <input
                  type="number"
                  min={1000}
                  step="1000"
                  required
                  value={amountIdr}
                  onChange={(e) => setAmountIdr(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#172033] focus:border-[#0B5137] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#172033]">
                  Keterangan / Niat Zakat *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: Zakat Fitrah 3 jiwa a.n. Keluarga"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#172033] focus:border-[#0B5137] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                <Button type="submit" size="sm" variant="primary" isLoading={isSubmitting}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Kirim &amp; Catat Zakat Otomatis
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

interface ZakatPaymentModalProps {
  open: boolean;
  mosque: ZakatModalMosque | null;
  defaultPersonName?: string;
  onClose: () => void;
  onAutoRecorded?: () => void;
}

export const ZakatPaymentModal: React.FC<ZakatPaymentModalProps> = ({
  open,
  mosque,
  defaultPersonName,
  onClose,
  onAutoRecorded,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      }
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    const handleClose = () => {
      if (open) onClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
    };
  }, [open, onClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClick={handleBackdropClick}
      className="w-full max-w-4xl rounded-2xl bg-white p-0 shadow-2xl"
    >
      {open && mosque && (
        <div className="flex max-h-[92vh] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-[#172033]">
          {/* Header Modal sesuai referensi */}
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
                <HeartHandshake className="h-5 w-5" />
              </span>
              <div>
                <h2 id={titleId} className="text-lg font-extrabold text-[#172033]">
                  Zakat &amp; Wakaf
                </h2>
                <p className="text-xs text-[#64748B]">{mosque.name}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup dialog Zakat & Wakaf"
              className="rounded-lg p-1.5 text-[#64748B] transition hover:bg-slate-100 hover:text-[#172033] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5137]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Konten Utama 2 Kolom + Form Pencatatan Otomatis */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <ZakatPaymentContent
              mosque={mosque}
              defaultPersonName={defaultPersonName}
              onAutoRecorded={onAutoRecorded}
            />
          </div>

          {/* Footer Tombol Kapsul Hijau di Tengah */}
          <div className="flex justify-center border-t border-slate-100 bg-white px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#0B5137] px-12 py-2.5 text-sm font-extrabold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#073B28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5137]"
            >
              TUTUP
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
};
