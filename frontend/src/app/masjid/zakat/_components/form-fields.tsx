import React from 'react';
import { Calculator } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import {
  calculateFidyahMoneyIdr,
  calculateFitrahMoneyIdr,
  calculateFitrahRiceKg,
  calculateZakatMalIdr,
  type ZakatFormValues,
} from '@/lib/schemas/zakat.schema';
import type {
  ZakatDistributionStatus,
  ZakatPaymentMethod,
  ZakatRecordKind,
  ZakatType,
} from '@/lib/types/zakat';
import { formatCurrencyIDR } from '@/utils/formatters';
import {
  ASNAF_OPTIONS,
  DEFAULT_FIDYAH_MONEY_IDR,
  DEFAULT_FITRAH_MONEY_IDR,
  DEFAULT_FITRAH_RICE_KG,
  MAL_SUBTYPES,
  NISAB_GOLD_GRAMS,
} from './formatters';

export type ZakatFieldErrorMap = Partial<
  Record<
    | 'person_name'
    | 'family_members'
    | 'period_label'
    | 'asnaf_category'
    | 'amount_idr'
    | 'rice_kg'
    | 'officer_name'
    | 'transaction_date',
    string
  >
>;

interface ZakatFormFieldsProps {
  form: ZakatFormValues;
  errors: ZakatFieldErrorMap;
  onChange: (patch: Partial<ZakatFormValues>) => void;
}

export const ZakatFormFields: React.FC<ZakatFormFieldsProps> = ({
  form,
  errors,
  onChange,
}) => {
  const isCollection = form.record_kind === 'COLLECTION';
  const souls = Math.max(1, parseInt(form.family_members || '1', 10) || 1);
  const fidyahDays = Math.max(0, parseInt(form.fidyah_days || '0', 10) || 0);
  const grossAsset = Math.max(0, Number(form.gross_asset_idr || '0') || 0);

  const handleKindChange = (nextKind: ZakatRecordKind) => {
    onChange({
      record_kind: nextKind,
      distribution_status: nextKind === 'DISTRIBUTION' ? 'TERSALURKAN' : 'DITERIMA',
      asnaf_category: nextKind === 'DISTRIBUTION' ? form.asnaf_category || 'FAKIR' : '',
    });
  };

  const handleTypeChange = (nextType: ZakatType) => {
    const nextPatch: Partial<ZakatFormValues> = { zakat_type: nextType };
    if (nextType === 'FITRAH' && isCollection) {
      if (form.payment_method === 'BERAS') {
        nextPatch.rice_kg = String(calculateFitrahRiceKg(souls, DEFAULT_FITRAH_RICE_KG));
      } else if (form.payment_method === 'UANG') {
        nextPatch.amount_idr = String(calculateFitrahMoneyIdr(souls, DEFAULT_FITRAH_MONEY_IDR));
      }
    } else if (nextType === 'MAL') {
      nextPatch.payment_method = 'UANG';
      nextPatch.rice_kg = '0';
      nextPatch.mal_subtype = form.mal_subtype || MAL_SUBTYPES[0];
    } else if (nextType === 'INFAQ_ZAKAT') {
      nextPatch.payment_method = 'UANG';
    }
    onChange(nextPatch);
  };

  return (
    <div className="space-y-4">
      {/* Jenis Transaksi */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
        <button
          type="button"
          onClick={() => handleKindChange('COLLECTION')}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            isCollection ? 'bg-[#0B5137] text-white shadow-xs' : 'text-slate-600 hover:text-[#172033]'
          }`}
        >
          Penerimaan (Muzakki)
        </button>
        <button
          type="button"
          onClick={() => handleKindChange('DISTRIBUTION')}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            !isCollection ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-[#172033]'
          }`}
        >
          Penyaluran (Mustahik)
        </button>
      </div>

      {/* Kategori Zakat & Periode */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Select
          label={isCollection ? 'Jenis Zakat / Dana *' : 'Sumber Dana Penyaluran *'}
          value={form.zakat_type}
          onChange={(e) => handleTypeChange(e.target.value as ZakatType)}
        >
          <option value="FITRAH">Zakat Fitrah</option>
          <option value="MAL">Zakat Mal</option>
          <option value="FIDYAH">Fidyah</option>
          <option value="INFAQ_ZAKAT">Infaq / Sedekah ZIS</option>
        </Select>

        <Input
          label="Periode Zakat *"
          placeholder="Contoh: Ramadhan 1447 H"
          value={form.period_label}
          error={errors.period_label}
          onChange={(e) => onChange({ period_label: e.target.value })}
          required
        />
      </div>

      {/* Nama Muzakki / Mustahik & Jiwa */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            label={isCollection ? 'Nama Muzakki / Kepala Keluarga *' : 'Nama Mustahik Penerima *'}
            placeholder={isCollection ? 'Contoh: H. Ahmad Fauzi' : 'Contoh: Ibu Siti Aminah'}
            value={form.person_name}
            error={errors.person_name}
            onChange={(e) => onChange({ person_name: e.target.value })}
            required
          />
        </div>
        <Input
          label="Jumlah Jiwa *"
          type="number"
          min={1}
          max={100}
          value={form.family_members}
          error={errors.family_members}
          onChange={(e) => onChange({ family_members: e.target.value })}
          required
        />
      </div>

      {/* Golongan 8 Asnaf khusus Penyaluran */}
      {!isCollection && (
        <Select
          label="Golongan 8 Asnaf Penerima *"
          value={form.asnaf_category}
          error={errors.asnaf_category}
          onChange={(e) => onChange({ asnaf_category: e.target.value })}
          required
        >
          <option value="">-- Pilih Golongan Asnaf --</option>
          {ASNAF_OPTIONS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label} — {item.description}
            </option>
          ))}
        </Select>
      )}

      {/* Kalkulator Fitrah */}
      {form.zakat_type === 'FITRAH' && isCollection && (
        <div className="rounded-xl border border-[#0B5137]/20 bg-[#E8F4ED]/60 p-3.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-bold text-[#0B5137]">
              <Calculator className="h-3.5 w-3.5" />
              Kalkulator Otomatis Zakat Fitrah ({souls} Jiwa)
            </span>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  onChange({
                    payment_method: 'BERAS',
                    rice_kg: String(calculateFitrahRiceKg(souls, DEFAULT_FITRAH_RICE_KG)),
                    amount_idr: '0',
                  })
                }
              >
                Hitung Beras ({calculateFitrahRiceKg(souls, DEFAULT_FITRAH_RICE_KG)} kg)
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  onChange({
                    payment_method: 'UANG',
                    amount_idr: String(calculateFitrahMoneyIdr(souls, DEFAULT_FITRAH_MONEY_IDR)),
                    rice_kg: '0',
                  })
                }
              >
                Hitung Uang ({formatCurrencyIDR(calculateFitrahMoneyIdr(souls, DEFAULT_FITRAH_MONEY_IDR))})
              </Button>
            </div>
          </div>
          <p className="mt-1.5 text-[11px] text-[#0B5137]/80">
            Acuan standar: {DEFAULT_FITRAH_RICE_KG} kg beras per jiwa atau {formatCurrencyIDR(DEFAULT_FITRAH_MONEY_IDR)} per jiwa.
          </p>
        </div>
      )}

      {/* Kalkulator Zakat Mal 2.5% */}
      {form.zakat_type === 'MAL' && isCollection && (
        <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-bold text-sky-900">
              <Calculator className="h-3.5 w-3.5" />
              Kalkulator Zakat Mal (2,5%) • Nisab ±{NISAB_GOLD_GRAMS}g Emas
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="Jenis Harta / Mal"
              value={form.mal_subtype || MAL_SUBTYPES[0]}
              onChange={(e) => onChange({ mal_subtype: e.target.value })}
            >
              {MAL_SUBTYPES.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </Select>
            <div className="flex items-end gap-2">
              <Input
                label="Total Harta / Penghasilan (Rp)"
                type="number"
                min={0}
                placeholder="Contoh: 100000000"
                value={form.gross_asset_idr}
                onChange={(e) => onChange({ gross_asset_idr: e.target.value })}
              />
              <Button
                type="button"
                size="sm"
                variant="primary"
                onClick={() =>
                  onChange({
                    payment_method: 'UANG',
                    amount_idr: String(calculateZakatMalIdr(grossAsset, 2.5)),
                    rice_kg: '0',
                  })
                }
              >
                2,5%
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Kalkulator Fidyah */}
      {form.zakat_type === 'FIDYAH' && (
        <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Jumlah Hari Puasa Ditinggalkan"
              type="number"
              min={0}
              value={form.fidyah_days}
              onChange={(e) => onChange({ fidyah_days: e.target.value })}
            />
            <div className="flex items-end">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  onChange({
                    payment_method: 'UANG',
                    amount_idr: String(calculateFidyahMoneyIdr(fidyahDays, DEFAULT_FIDYAH_MONEY_IDR)),
                  })
                }
              >
                Hitung Fidyah ({fidyahDays} hari ={' '}
                {formatCurrencyIDR(calculateFidyahMoneyIdr(fidyahDays, DEFAULT_FIDYAH_MONEY_IDR))})
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Metode, Nominal Uang & Beras */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Select
          label="Bentuk / Metode *"
          value={form.payment_method}
          onChange={(e) => onChange({ payment_method: e.target.value as ZakatPaymentMethod })}
        >
          <option value="UANG">Uang Tunai / Transfer</option>
          <option value="BERAS">Beras (Kg)</option>
          <option value="CAMPURAN">Campuran (Beras + Uang)</option>
          <option value="MAKANAN">Paket Makanan (Fidyah)</option>
        </Select>

        <Input
          label="Nominal Uang (Rp)"
          type="number"
          min={0}
          value={form.amount_idr}
          error={errors.amount_idr}
          onChange={(e) => onChange({ amount_idr: e.target.value })}
        />

        <Input
          label="Berat Beras (Kg)"
          type="number"
          min={0}
          step="0.1"
          value={form.rice_kg}
          error={errors.rice_kg}
          onChange={(e) => onChange({ rice_kg: e.target.value })}
        />
      </div>

      {/* Tanggal, Petugas Amil & Status */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Input
          label="Tanggal Transaksi *"
          type="date"
          value={form.transaction_date}
          error={errors.transaction_date}
          onChange={(e) => onChange({ transaction_date: e.target.value })}
          required
        />

        <Input
          label="Petugas Amil *"
          value={form.officer_name}
          error={errors.officer_name}
          onChange={(e) => onChange({ officer_name: e.target.value })}
          required
        />

        <Select
          label="Status Transaksi *"
          value={form.distribution_status}
          onChange={(e) =>
            onChange({ distribution_status: e.target.value as ZakatDistributionStatus })
          }
        >
          <option value="DITERIMA">Diterima di UPZ</option>
          <option value="SIAP_SALUR">Siap Disalurkan</option>
          <option value="TERSALURKAN">Sudah Tersalurkan</option>
        </Select>
      </div>

      {/* Kontak, Alamat / Rute Pengantaran & Catatan */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          label="No. Telepon / WhatsApp (Opsional)"
          placeholder="08xxxxxxxxxx"
          value={form.phone}
          onChange={(e) => onChange({ phone: e.target.value })}
        />
        <Input
          label={isCollection ? 'Alamat Muzakki (Opsional)' : 'Alamat / Rute Pengantaran Mustahik'}
          placeholder="Contoh: RT 03 / RW 05 Kelurahan..."
          value={form.address}
          onChange={(e) => onChange({ address: e.target.value })}
        />
      </div>

      <Textarea
        label="Catatan Tambahan (Opsional)"
        rows={2}
        placeholder="Keterangan anggota keluarga, doa niat, atau detail penyaluran..."
        value={form.notes}
        onChange={(e) => onChange({ notes: e.target.value })}
      />
    </div>
  );
};

