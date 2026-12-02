import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, QrCode, Trash2, Upload } from 'lucide-react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { mosqueService } from '@/services/endpoints/mosqueService';
import { useAppStore } from '@/stores/useAppStore';
import type { Mosque } from '@/types';
import { DEMO_QRIS_URL } from '@/utils/formatters';

interface ZakatQrisSettingsDialogProps {
  open: boolean;
  mosqueId: string;
  mosque: Mosque | null;
  onClose: () => void;
}

export const QrisSettingsDialog: React.FC<ZakatQrisSettingsDialogProps> = ({
  open,
  mosqueId,
  mosque,
  onClose,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();

  const [phone, setPhone] = useState('');
  const [zakatQris, setZakatQris] = useState('');
  const [urlInput, setUrlInput] = useState('');

  useEffect(() => {
    if (!open || !mosque) return;
    setPhone(mosque.phone || '');
    setZakatQris(mosque.zakat_qris_image ?? '');
    setUrlInput(
      mosque.zakat_qris_image && mosque.zakat_qris_image.startsWith('http')
        ? mosque.zakat_qris_image
        : '',
    );
  }, [open, mosque]);

  const saveMutation = useMutation({
    mutationFn: () =>
      mosqueService.update(mosqueId, {
        phone: phone.trim(),
        zakat_qris_image: zakatQris.trim() || null,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['mosque-detail', mosqueId] });
      void queryClient.invalidateQueries({ queryKey: ['mosque', mosqueId] });
      void queryClient.invalidateQueries({ queryKey: ['mosques'] });
      void queryClient.invalidateQueries({ queryKey: ['public-mosques'] });
      void queryClient.invalidateQueries({ queryKey: ['public-mosque-detail', mosqueId] });
      void queryClient.invalidateQueries({ queryKey: ['my-followed-mosques'] });
      pushToast('Barcode QRIS Zakat & Nomor WhatsApp konfirmasi berhasil disimpan!', 'success');
      onClose();
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal menyimpan pengaturan QRIS Zakat.'), 'error');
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
        setZakatQris(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <ModalDialog
      open={open}
      onClose={() => !saveMutation.isPending && onClose()}
      title="Atur Barcode QRIS Zakat & Nomor WhatsApp"
      subtitle="Pengaturan ini khusus untuk halaman Zakat & Wakaf di Portal Publik/Tamu dan Portal Jamaah (terpisah dari QRIS Infaq/Sedekah)."
      size="md"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={saveMutation.isPending}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="primary"
            isLoading={saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            <CheckCircle2 className="h-4 w-4" />
            Simpan QRIS Zakat &amp; WA
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Input
          label="Nomor WhatsApp Konfirmasi Zakat (UPZ Masjid)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Contoh: 081188821818"
          hint="Otomatis tampil sebagai kontak WhatsApp konfirmasi bukti transfer di Portal Publik & Jamaah."
        />

        <div className="rounded-xl border border-dashed border-[#0B5137]/40 bg-[#E8F4ED]/50 p-4 text-center">
          <QrCode className="mx-auto mb-2 h-7 w-7 text-[#0B5137]" />
          <p className="text-xs font-semibold text-[#172033]">
            Unggah Foto Barcode QRIS Khusus Zakat &amp; Wakaf (PNG / JPG / WebP)
          </p>
          <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0B5137] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#073B28]">
            <Upload className="h-4 w-4" />
            Pilih File Barcode Zakat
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
            label="Atau Masukkan URL Gambar Barcode QRIS Zakat"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://domain.com/qris-zakat.png"
          />
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              if (urlInput.trim()) {
                setZakatQris(urlInput.trim());
              }
            }}
          >
            Terapkan URL
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setUrlInput(DEMO_QRIS_URL);
              setZakatQris(DEMO_QRIS_URL);
            }}
            className="inline-flex items-center gap-1.5 font-bold text-[#0B5137] hover:underline"
          >
            <QrCode className="h-3.5 w-3.5" />
            Gunakan Contoh Barcode QRIS Standar
          </button>

          {zakatQris && (
            <button
              type="button"
              onClick={() => {
                setZakatQris('');
                setUrlInput('');
              }}
              className="inline-flex items-center gap-1 font-semibold text-red-600 hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" /> Hapus Barcode Zakat
            </button>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
          <div className="mb-2 text-xs font-bold text-[#64748B]">Pratinjau Barcode QRIS Zakat</div>
          {zakatQris ? (
            <img
              src={zakatQris}
              alt={`Pratinjau QRIS Zakat ${mosque?.name ?? ''}`}
              className="mx-auto h-40 w-40 rounded-xl border border-slate-200 bg-white object-contain p-2"
            />
          ) : (
            <p className="py-5 text-xs text-slate-400">Belum ada gambar barcode zakat diunggah</p>
          )}
        </div>
      </div>
    </ModalDialog>
  );
};

