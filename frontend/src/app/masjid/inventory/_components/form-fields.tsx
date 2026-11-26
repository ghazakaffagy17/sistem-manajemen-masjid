import React, { useId } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import {
  CUSTOM_INVENTORY_LOCATION_VALUE,
  type InventoryFormSchemaValues,
} from '@/lib/schemas/inventory.schema';
import type { InventoryFormItemState } from '@/lib/types/inventory';
import { COMMON_INVENTORY_LOCATIONS } from './formatters';

export type InventoryFormFieldErrors = Partial<
  Record<'location' | 'custom_location' | 'inspection_date' | 'items', string>
>;

interface InventoryFormFieldsProps {
  values: InventoryFormSchemaValues;
  errors: InventoryFormFieldErrors;
  locationOptions: string[];
  onChange: <K extends keyof InventoryFormSchemaValues>(
    field: K,
    value: InventoryFormSchemaValues[K],
  ) => void;
  onAddItemRow: () => void;
  onRemoveItemRow: (index: number) => void;
  onItemChange: <K extends keyof InventoryFormItemState>(
    index: number,
    field: K,
    value: InventoryFormItemState[K],
  ) => void;
}

export const FormFields: React.FC<InventoryFormFieldsProps> = ({
  values,
  errors,
  locationOptions,
  onChange,
  onAddItemRow,
  onRemoveItemRow,
  onItemChange,
}) => {
  const radioGroupId = useId();

  return (
    <div className="space-y-5">
      {/* IDENTITAS LAPORAN */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="text-xs font-extrabold uppercase tracking-wider text-[#0F6B48]">
          A. Identitas Pemeriksaan Inventaris
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-[#172033]">Tempat / Lokasi *</label>
              <button
                type="button"
                onClick={() => {
                  const next = !values.is_custom_location;
                  onChange('is_custom_location', next);
                  onChange(
                    'location',
                    next ? CUSTOM_INVENTORY_LOCATION_VALUE : COMMON_INVENTORY_LOCATIONS[0],
                  );
                }}
                className="text-xs font-semibold text-[#0F6B48] hover:underline"
              >
                {values.is_custom_location ? '← Pilih Lokasi Standar' : '+ Tambah Lokasi Baru'}
              </button>
            </div>

            {values.is_custom_location ? (
              <Input
                value={values.custom_location}
                onChange={(e) => onChange('custom_location', e.target.value)}
                placeholder="Misal: Gudang atas barat, Ruang Marbot..."
                required
                error={errors.custom_location}
              />
            ) : (
              <Select
                value={values.location}
                onChange={(e) => {
                  if (e.target.value === CUSTOM_INVENTORY_LOCATION_VALUE) {
                    onChange('is_custom_location', true);
                    onChange('location', CUSTOM_INVENTORY_LOCATION_VALUE);
                  } else {
                    onChange('location', e.target.value);
                  }
                }}
                error={errors.location}
              >
                {locationOptions.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
                <option value={CUSTOM_INVENTORY_LOCATION_VALUE}>+ Ketik Lokasi Baru...</option>
              </Select>
            )}
          </div>

          <Input
            label="Tanggal Pemeriksaan *"
            type="date"
            value={values.inspection_date}
            onChange={(e) => onChange('inspection_date', e.target.value)}
            required
            error={errors.inspection_date}
          />

          <Input
            label="Petugas Pemeriksa"
            value={values.inspector_name}
            onChange={(e) => onChange('inspector_name', e.target.value)}
            placeholder="Contoh: Divisi Sarpras / Takmir"
          />
        </div>

        <Input
          label="Catatan Khusus Lokasi (Opsional)"
          value={values.notes}
          onChange={(e) => onChange('notes', e.target.value)}
          placeholder="Contoh: Pemeriksaan berkala sarana dan fasilitas menjelang bulan Ramadhan..."
        />
      </div>

      {/* TABEL INPUT BARANG DINAMIS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-extrabold text-[#172033]">
              B. Daftar Barang &amp; Kondisi Fisik
            </h4>
            <p className="text-xs text-[#64748B]">
              Pilih salah satu kondisi (Baik, Rusak Ringan, atau Rusak Berat) untuk setiap barang.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={onAddItemRow}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F6B48]"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Baris Barang
          </Button>
        </div>

        {errors.items && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {errors.items}
          </p>
        )}

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#E8F4ED]/60 font-bold uppercase tracking-wider text-[#0F6B48]">
              <tr>
                <th className="w-10 px-3 py-2.5 text-center">No</th>
                <th className="min-w-[180px] px-3 py-2.5">Nama Barang / Aset *</th>
                <th className="w-24 px-3 py-2.5 text-center">Kuantitas *</th>
                <th className="w-24 bg-emerald-50/70 px-3 py-2.5 text-center text-emerald-900">
                  Baik
                </th>
                <th className="w-28 bg-amber-50/70 px-3 py-2.5 text-center text-amber-900">
                  Rusak Ringan
                </th>
                <th className="w-28 bg-red-50/70 px-3 py-2.5 text-center text-red-900">
                  Rusak Berat
                </th>
                <th className="min-w-[180px] px-3 py-2.5">Keterangan Kondisi</th>
                <th className="w-12 px-2 py-2.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {values.items.map((item, idx) => (
                <tr key={item.id ?? `row-${idx}`} className="hover:bg-slate-50/50">
                  <td className="px-3 py-2 text-center font-bold text-slate-500">{idx + 1}</td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={item.item_name}
                      onChange={(e) => onItemChange(idx, 'item_name', e.target.value)}
                      placeholder="Misal: Mimbar Khotib, Kipas Angin..."
                      aria-label={`Nama barang baris ${idx + 1}`}
                      className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-[#172033] focus:border-[#0F6B48] focus:outline-none"
                    />
                  </td>
                  <td className="px-3 py-2 text-center">
                    <input
                      type="text"
                      value={item.quantity}
                      onChange={(e) => onItemChange(idx, 'quantity', e.target.value)}
                      placeholder="1 / 10 shof"
                      aria-label={`Kuantitas barang baris ${idx + 1}`}
                      className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-center text-xs font-semibold text-[#172033] focus:border-[#0F6B48] focus:outline-none"
                    />
                  </td>
                  {/* Radio status: Baik */}
                  <td className="bg-emerald-50/20 px-3 py-2 text-center">
                    <label className="inline-flex cursor-pointer items-center justify-center p-1">
                      <input
                        type="radio"
                        name={`${radioGroupId}-cond-${idx}`}
                        checked={item.condition_status === 'baik'}
                        onChange={() => onItemChange(idx, 'condition_status', 'baik')}
                        aria-label={`Kondisi baik baris ${idx + 1}`}
                        className="h-4 w-4 text-[#0F6B48] focus:ring-[#0F6B48]"
                      />
                    </label>
                  </td>
                  {/* Radio status: Rusak Ringan */}
                  <td className="bg-amber-50/20 px-3 py-2 text-center">
                    <label className="inline-flex cursor-pointer items-center justify-center p-1">
                      <input
                        type="radio"
                        name={`${radioGroupId}-cond-${idx}`}
                        checked={item.condition_status === 'rusak_ringan'}
                        onChange={() => onItemChange(idx, 'condition_status', 'rusak_ringan')}
                        aria-label={`Kondisi rusak ringan baris ${idx + 1}`}
                        className="h-4 w-4 text-amber-600 focus:ring-amber-500"
                      />
                    </label>
                  </td>
                  {/* Radio status: Rusak Berat */}
                  <td className="bg-red-50/20 px-3 py-2 text-center">
                    <label className="inline-flex cursor-pointer items-center justify-center p-1">
                      <input
                        type="radio"
                        name={`${radioGroupId}-cond-${idx}`}
                        checked={item.condition_status === 'rusak_berat'}
                        onChange={() => onItemChange(idx, 'condition_status', 'rusak_berat')}
                        aria-label={`Kondisi rusak berat baris ${idx + 1}`}
                        className="h-4 w-4 text-red-600 focus:ring-red-500"
                      />
                    </label>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={item.notes}
                      onChange={(e) => onItemChange(idx, 'notes', e.target.value)}
                      placeholder="Misal: Ukiran kursi rusak, tombol longgar..."
                      aria-label={`Keterangan kondisi baris ${idx + 1}`}
                      className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-[#172033] focus:border-[#0F6B48] focus:outline-none"
                    />
                  </td>
                  <td className="px-2 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => onRemoveItemRow(idx)}
                      title="Hapus baris"
                      aria-label={`Hapus baris ${idx + 1}`}
                      className="rounded p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <Button
            size="sm"
            variant="outline"
            onClick={onAddItemRow}
            className="inline-flex items-center gap-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Baris Lagi
          </Button>
        </div>
      </div>
    </div>
  );
};
