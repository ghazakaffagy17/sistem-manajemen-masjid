import React, { useEffect, useRef } from 'react';
import { QrCode, Upload } from 'lucide-react';
import { BankSelectorField } from '@/components/common/BankSelectorField';
import { MosqueLocationPicker } from '@/components/common/MosqueLocationPicker';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import type { MosqueFormValues } from '@/lib/types/mosques';
import { MOSQUE_TYPES } from '@/utils/formatters';

interface MosqueFormFieldsProps {
  form: MosqueFormValues;
  errors: Partial<Record<keyof MosqueFormValues, string>>;
  onChange: <K extends keyof MosqueFormValues>(field: K, value: MosqueFormValues[K]) => void;
}

export const MosqueFormFields: React.FC<MosqueFormFieldsProps> = ({
  form,
  errors,
  onChange,
}) => {
  const readerRef = useRef<FileReader | null>(null);

  useEffect(() => {
    return () => {
      if (readerRef.current && readerRef.current.readyState === FileReader.LOADING) {
        readerRef.current.abort();
      }
      readerRef.current = null;
    };
  }, []);

  const handleUploadQrisFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (readerRef.current && readerRef.current.readyState === FileReader.LOADING) {
      readerRef.current.abort();
    }

    const reader = new FileReader();
    readerRef.current = reader;
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange('qris_image', reader.result);
      }
      readerRef.current = null;
    };
    reader.onerror = () => {
      readerRef.current = null;
    };
    reader.readAsDataURL(file);
  };

  const hasCustomType =
    form.type.trim().length > 0 &&
    !(MOSQUE_TYPES as readonly string[]).includes(form.type);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Input
            label="Nama Masjid *"
            value={form.name}
            onChange={(e) => onChange('name', e.target.value)}
            required
            error={errors.name}
          />
        </div>
        <div className="sm:col-span-2">
          <Input
            label="Alamat Lengkap *"
            value={form.address}
            onChange={(e) => onChange('address', e.target.value)}
            required
            error={errors.address}
          />
        </div>
        <Input
          label="Kota / Kabupaten *"
          value={form.city}
          onChange={(e) => onChange('city', e.target.value)}
          required
          error={errors.city}
        />
        <Input
          label="Kecamatan"
          value={form.district ?? ''}
          onChange={(e) => onChange('district', e.target.value)}
          error={errors.district}
        />
        <Input
          label="Provinsi *"
          value={form.province}
          onChange={(e) => onChange('province', e.target.value)}
          required
          error={errors.province}
        />
        <Input
          label="Kode Pos"
          value={form.postal_code}
          onChange={(e) => onChange('postal_code', e.target.value)}
          error={errors.postal_code}
        />
        <div className="sm:col-span-2">
          <MosqueLocationPicker
            googleMapsUrl={form.google_maps_url ?? ''}
            latitude={form.latitude ?? null}
            longitude={form.longitude ?? null}
            timezone={form.timezone ?? null}
            cityHint={form.city}
            provinceHint={form.province}
            mosqueLabel={form.name || 'Masjid'}
            onChange={(next) => {
              onChange('google_maps_url', next.google_maps_url);
              onChange('latitude', next.latitude);
              onChange('longitude', next.longitude);
              onChange('timezone', next.timezone);
            }}
          />
        </div>
        <Select
          label="Tipe Masjid"
          value={form.type}
          onChange={(e) => onChange('type', e.target.value)}
          error={errors.type}
        >
          {hasCustomType && <option value={form.type}>{form.type}</option>}
          {MOSQUE_TYPES.map((typeOption) => (
            <option key={typeOption} value={typeOption}>
              {typeOption}
            </option>
          ))}
        </Select>
        <Input
          label="Ketua Takmir"
          value={form.takmir_leader}
          onChange={(e) => onChange('takmir_leader', e.target.value)}
          error={errors.takmir_leader}
        />
        <Input
          label="Telepon / WhatsApp"
          value={form.phone}
          onChange={(e) => onChange('phone', e.target.value)}
          error={errors.phone}
        />
        <div className="sm:col-span-2">
          <Input
            label="Email Resmi"
            type="email"
            value={form.email}
            onChange={(e) => onChange('email', e.target.value)}
            error={errors.email}
          />
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:col-span-2">
          <BankSelectorField
            value={form.bank_name}
            onChange={(selectedBank) => onChange('bank_name', selectedBank)}
            label="Pilih Bank Pembayaran Rekening Infaq"
          />
        </div>
        <Input
          label="Nomor Rekening Infaq"
          value={form.bank_account}
          onChange={(e) => onChange('bank_account', e.target.value)}
          placeholder="Contoh: 7001234567"
          error={errors.bank_account}
        />
        <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5">
          <div>
            <div className="text-xs font-bold text-[#172033]">Status Entitas Aktif</div>
            <div className="text-[11px] text-[#64748B]">
              Tampil di portal publik &amp; operasional
            </div>
          </div>
          <Switch
            checked={form.is_active}
            onChange={(checked) => onChange('is_active', checked)}
            label="Aktifkan masjid"
          />
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#172033]">
            <QrCode className="h-4 w-4 text-[#0B5137]" />
            Barcode QRIS Donasi Masjid
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#0B5137]/30 bg-white px-3 py-1.5 text-xs font-bold text-[#0B5137] hover:bg-[#E8F4ED]">
            <Upload className="h-3.5 w-3.5" />
            Unggah Gambar QRIS
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUploadQrisFile}
            />
          </label>
        </div>
        <Input
          label="Atau masukkan URL Gambar QRIS"
          value={form.qris_image}
          onChange={(e) => onChange('qris_image', e.target.value)}
          placeholder="https://... atau Data URI gambar"
          error={errors.qris_image}
        />
      </div>

      <Textarea
        label="Deskripsi Singkat"
        rows={3}
        value={form.description}
        onChange={(e) => onChange('description', e.target.value)}
        error={errors.description}
      />
    </div>
  );
};

