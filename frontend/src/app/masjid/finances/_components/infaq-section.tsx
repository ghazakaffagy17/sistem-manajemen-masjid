import React, { useEffect, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  FileText,
  Landmark,
  Plus,
  QrCode,
  Save,
  Trash2,
  Upload,
  Zap,
} from 'lucide-react';
import { BankSelectorField } from '@/components/common/BankSelectorField';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { ModalDialog } from '@/components/common/ModalDialog';
import { QrisDisplayWidget } from '@/components/common/QrisDisplayWidget';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { FinanceRecord } from '@/lib/types/finances';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { mosqueService } from '@/services/endpoints/mosqueService';
import { useAppStore } from '@/stores/useAppStore';
import type { Mosque } from '@/types';
import { DEMO_QRIS_URL, formatCurrencyIDR, formatDateID } from '@/utils/formatters';
import { filterInfaqSedekahRecords, isAutoRecordedFinance } from './formatters';

interface InfaqManagementSectionProps {
  mosqueId: string;
  mosque: Mosque | null;
  records: FinanceRecord[];
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onCreateManual: () => void;
  onDelete: (record: FinanceRecord) => void;
  onPreviewIncomePdf: () => void;
}

export const InfaqManagementSection: React.FC<InfaqManagementSectionProps> = ({
  mosqueId,
  mosque,
  records,
  isLoading,
  errorMessage,
  onRetry,
  onCreateManual,
  onDelete,
  onPreviewIncomePdf,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();

  const [bankName, setBankName] = useState('Bank Syariah Indonesia (BSI)');
  const [bankAccount, setBankAccount] = useState('');
  const [qrisImage, setQrisImage] = useState('');

  // Modal upload/atur barcode khusus Infaq & Sedekah
  const [qrisModalOpen, setQrisModalOpen] = useState(false);
  const [draftQris, setDraftQris] = useState('');
  const [urlInput, setUrlInput] = useState('');

  // Filter catatan Infaq & Sedekah
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'auto' | 'manual'>('all');

  useEffect(() => {
    if (!mosque) return;
    setBankName(mosque.bank_name || 'Bank Syariah Indonesia (BSI)');
    setBankAccount(mosque.bank_account || '');
    setQrisImage(mosque.qris_image ?? '');
  }, [mosque]);

  const saveChannelMutation = useMutation({
    mutationFn: () =>
      mosqueService.update(mosqueId, {
        bank_name: bankName.trim(),
        bank_account: bankAccount.trim(),
        qris_image: qrisImage.trim() || null,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['mosque-detail', mosqueId] });
      void queryClient.invalidateQueries({ queryKey: ['mosque', mosqueId] });
      void queryClient.invalidateQueries({ queryKey: ['mosques'] });
      void queryClient.invalidateQueries({ queryKey: ['public-mosques'] });
      void queryClient.invalidateQueries({ queryKey: ['public-mosque-detail', mosqueId] });
      void queryClient.invalidateQueries({ queryKey: ['my-followed-mosques'] });
      pushToast('Rekening/E-Wallet & Barcode QRIS Infaq & Sedekah berhasil disimpan!', 'success');
    },
    onError: (err) => {
      pushToast(
        extractErrorMessage(err, 'Gagal menyimpan pengaturan Infaq & Sedekah.'),
        'error',
      );
    },
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      pushToast('Ukuran berkas gambar maksimal 5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftQris(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const infaqRecords = useMemo(() => filterInfaqSedekahRecords(records), [records]);

  const stats = useMemo(() => {
    let totalAmount = 0;
    let autoAmount = 0;
    let autoCount = 0;
    let manualAmount = 0;
    let manualCount = 0;

    for (const r of infaqRecords) {
      totalAmount += r.amount;
      if (isAutoRecordedFinance(r)) {
        autoAmount += r.amount;
        autoCount += 1;
      } else {
        manualAmount += r.amount;
        manualCount += 1;
      }
    }

    return { totalAmount, autoAmount, autoCount, manualAmount, manualCount };
  }, [infaqRecords]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return infaqRecords.filter((item) => {
      const isAuto = isAutoRecordedFinance(item);
      if (sourceFilter === 'auto' && !isAuto) return false;
      if (sourceFilter === 'manual' && isAuto) return false;
      if (!q) return true;
      return (
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.recorded_by.toLowerCase().includes(q) ||
        item.receipt_number.toLowerCase().includes(q)
      );
    });
  }, [infaqRecords, sourceFilter, searchQuery]);

  const columns: DataTableColumn<FinanceRecord>[] = useMemo(
    () => [
      {
        key: 'date',
        header: 'Tanggal',
        render: (item) => <span className="font-semibold">{formatDateID(item.date)}</span>,
      },
      {
        key: 'source',
        header: 'Sumber Pencatatan',
        render: (item) => {
          const isAuto = isAutoRecordedFinance(item);
          return (
            <StatusBadge
              label={isAuto ? 'Otomatis (QRIS / Transfer)' : 'Input Manual Takmir'}
              tone={isAuto ? 'info' : 'success'}
            />
          );
        },
      },
      {
        key: 'category',
        header: 'Jenis Pemasukan',
        render: (item) => <span className="font-bold text-[#172033]">{item.category}</span>,
      },
      {
        key: 'description',
        header: 'Keterangan & Nomor Bukti',
        render: (item) => (
          <div>
            <div className="text-sm text-[#172033]">{item.description || '-'}</div>
            <div className="text-xs text-[#64748B]">
              {item.recorded_by}
              {item.receipt_number ? ` • #${item.receipt_number}` : ''}
            </div>
          </div>
        ),
      },
      {
        key: 'amount',
        header: 'Nominal (Rp)',
        headerClassName: 'text-right',
        className: 'text-right',
        render: (item) => (
          <span className="font-extrabold text-[#0B5137]">
            + {formatCurrencyIDR(item.amount)}
          </span>
        ),
      },
      {
        key: 'actions',
        header: 'Aksi',
        headerClassName: 'text-right',
        className: 'text-right',
        render: (item) => (
          <button
            type="button"
            onClick={() => onDelete(item)}
            title="Hapus catatan"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ),
      },
    ],
    [onDelete],
  );

  return (
    <div className="space-y-6">
      {/* Bagian A: Pengaturan Metode Pembayaran & Barcode Khusus Infaq / Sedekah */}
      <Card
        title="Pengaturan Rekening / E-Wallet & Barcode QRIS Infaq & Sedekah"
        subtitle="Kelola nomor rekening bank, e-wallet (DANA, GoPay, Bank Jatim, dll.), serta barcode QRIS khusus Infaq & Sedekah (terpisah dari Zakat)"
        action={
          <Button
            type="button"
            variant="primary"
            isLoading={saveChannelMutation.isPending}
            onClick={() => saveChannelMutation.mutate()}
          >
            <Save className="h-4 w-4" />
            Simpan Pengaturan Infaq
          </Button>
        }
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
            <BankSelectorField
              value={bankName}
              onChange={setBankName}
              label="Pilih Metode Pembayaran Infaq & Sedekah (Bank / E-Wallet) *"
            />
            <Input
              label="Nomor Rekening Bank / Nomor Akun E-Wallet Infaq & Sedekah"
              value={bankAccount}
              onChange={(e) => setBankAccount(e.target.value)}
              placeholder="Contoh: 7001234567 atau 081234567890 (DANA/GoPay)"
              hint="Nomor rekening/e-wallet serta logo terpilih akan otomatis tampil di Portal Publik & Portal Jamaah."
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#172033]">
              <QrCode className="h-5 w-5 text-[#0B5137]" />
              <span>Barcode / QRIS Khusus Infaq &amp; Sedekah Masjid</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {qrisImage && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setQrisImage('')}
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Hapus Barcode
                </Button>
              )}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setDraftQris(qrisImage);
                  setUrlInput(qrisImage.startsWith('http') ? qrisImage : '');
                  setQrisModalOpen(true);
                }}
              >
                <QrCode className="h-3.5 w-3.5" />
                {qrisImage ? 'Ubah Barcode QRIS Infaq' : 'Unggah Barcode QRIS Infaq'}
              </Button>
            </div>
          </div>

          <QrisDisplayWidget
            mosqueName={mosque?.name || 'Masjid'}
            qrisImage={qrisImage}
            bankName={bankName}
            bankAccount={bankAccount}
          />
        </div>
      </Card>

      {/* Bagian B: Ringkasan & Catatan Infaq dan Sedekah */}
      <div className="space-y-4">
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard
            title="Total Infaq & Sedekah"
            value={formatCurrencyIDR(stats.totalAmount)}
            subtitle={`${infaqRecords.length} transaksi pemasukan tercatat`}
            icon={<Landmark className="h-5 w-5" />}
            tone="green"
          />
          <StatCard
            title="Tercatat Otomatis (QRIS / Transfer)"
            value={formatCurrencyIDR(stats.autoAmount)}
            subtitle={`${stats.autoCount} transaksi otomatis dari Portal Publik/Jamaah`}
            icon={<Zap className="h-5 w-5" />}
            tone="blue"
          />
          <StatCard
            title="Input Manual Takmir"
            value={formatCurrencyIDR(stats.manualAmount)}
            subtitle={`${stats.manualCount} pencatatan manual bendahara`}
            icon={<Plus className="h-5 w-5" />}
            tone="amber"
          />
        </div>

        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Cari keterangan jenis pemasukan, nama donatur, metode, atau nomor bukti..."
          filters={
            <Select
              aria-label="Filter Sumber Pencatatan"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as 'all' | 'auto' | 'manual')}
              className="min-w-[200px]"
            >
              <option value="all">Semua Sumber Pencatatan</option>
              <option value="auto">Otomatis (Scan QRIS / Transfer)</option>
              <option value="manual">Input Manual Takmir</option>
            </Select>
          }
          actions={
            <>
              <Button type="button" variant="outline" size="sm" onClick={onPreviewIncomePdf}>
                <FileText className="h-4 w-4 text-[#0B5137]" />
                Rekap PDF
              </Button>
              <Button type="button" variant="primary" size="sm" onClick={onCreateManual}>
                <Plus className="h-4 w-4" />
                Catat Infaq / Sedekah
              </Button>
            </>
          }
        />

        <DataTableWrapper
          data={filteredRecords}
          columns={columns}
          keyExtractor={(item) => item.id}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onRetry={onRetry}
          totalLabel={`Menampilkan ${filteredRecords.length} catatan infaq & sedekah`}
          emptyTitle="Belum ada catatan Infaq & Sedekah"
          emptyDescription="Pemasukan otomatis dari jamaah yang scan QRIS / transfer maupun input manual akan tampil di sini."
        />
      </div>

      {/* Modal Upload Barcode QRIS Infaq & Sedekah */}
      <ModalDialog
        open={qrisModalOpen}
        onClose={() => setQrisModalOpen(false)}
        title="Unggah / Atur Barcode QRIS Infaq & Sedekah"
        subtitle="Barcode ini khusus untuk Infaq & Sedekah masjid (terpisah dari Barcode Zakat pada menu Manajemen Zakat)."
        size="md"
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setQrisModalOpen(false)}>
              Batal
            </Button>
            <Button
              type="button"
              onClick={() => {
                setQrisImage(draftQris);
                setQrisModalOpen(false);
                pushToast(
                  'Barcode QRIS Infaq & Sedekah diterapkan. Klik "Simpan Pengaturan Infaq" untuk menyimpan permanen.',
                  'info',
                );
              }}
            >
              <CheckCircle2 className="h-4 w-4" />
              Terapkan ke Pengaturan
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-dashed border-[#0B5137]/40 bg-[#E8F4ED]/50 p-5 text-center">
            <QrCode className="mx-auto mb-2 h-8 w-8 text-[#0B5137]" />
            <p className="text-xs font-semibold text-[#172033]">
              Unggah gambar barcode QRIS Infaq &amp; Sedekah resmi masjid (PNG / JPG / WebP)
            </p>
            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0B5137] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#073B28]">
              <Upload className="h-4 w-4" />
              Pilih File dari Komputer / HP
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-end gap-2">
            <Input
              label="Atau Masukkan URL Gambar Barcode QRIS"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://domain.com/qris-infaq.png"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                if (urlInput.trim()) {
                  setDraftQris(urlInput.trim());
                }
              }}
            >
              Terapkan URL
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setUrlInput(DEMO_QRIS_URL);
                setDraftQris(DEMO_QRIS_URL);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B5137] hover:underline"
            >
              <QrCode className="h-3.5 w-3.5" />
              Gunakan Contoh Barcode QRIS Standar (Demo)
            </button>

            {draftQris && (
              <button
                type="button"
                onClick={() => {
                  setDraftQris('');
                  setUrlInput('');
                }}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Kosongkan Pratinjau
              </button>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
            <div className="mb-3 text-xs font-bold text-[#64748B]">Pratinjau Barcode / QRIS Infaq</div>
            {draftQris ? (
              <img
                src={draftQris}
                alt="Pratinjau QRIS Infaq"
                className="mx-auto h-44 w-44 rounded-xl border border-slate-200 bg-white object-contain p-2"
              />
            ) : (
              <p className="py-6 text-xs text-slate-400">Belum ada gambar barcode dipilih</p>
            )}
          </div>
        </div>
      </ModalDialog>
    </div>
  );
};

