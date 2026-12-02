import type React from 'react';
import { Radio } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import {
  ACTIVITY_CUSTOM_CATEGORY_VALUE,
  ACTIVITY_TARGET_AUDIENCES,
  type ActivityFormInput,
} from '@/lib/schemas/activities.schema';
import type { ActivityStatus } from '@/lib/types/activities';
import {
  ACTIVITY_CATEGORIES,
  resolveActivityStatusByTime,
} from '@/utils/formatters';

export type ActivityFormErrors = Partial<Record<keyof ActivityFormInput, string>>;

interface ActivityFormFieldsProps {
  values: ActivityFormInput;
  errors: ActivityFormErrors;
  categoryOptions: string[];
  onChange: <K extends keyof ActivityFormInput>(
    field: K,
    value: ActivityFormInput[K],
  ) => void;
}

export const ActivityFormFields: React.FC<ActivityFormFieldsProps> = ({
  values,
  errors,
  categoryOptions,
  onChange,
}) => {
  const handleToggleCustomCategory = () => {
    const next = !values.isCustomCategory;
    onChange('isCustomCategory', next);
    if (next) {
      onChange('category', ACTIVITY_CUSTOM_CATEGORY_VALUE);
    } else {
      onChange('category', ACTIVITY_CATEGORIES[0]);
      onChange('customCategory', '');
    }
  };

  const handleCategorySelectChange = (nextVal: string) => {
    if (nextVal === ACTIVITY_CUSTOM_CATEGORY_VALUE) {
      onChange('isCustomCategory', true);
      onChange('category', ACTIVITY_CUSTOM_CATEGORY_VALUE);
    } else {
      onChange('category', nextVal);
      if (nextVal.toLowerCase().includes('kajian')) {
        onChange('autoAnnounce', true);
      }
    }
  };

  const handleDateChange = (nextDate: string) => {
    onChange('date', nextDate);
    if (values.status !== 'dibatalkan') {
      onChange(
        'status',
        resolveActivityStatusByTime(
          values.time,
          'terencana',
          null,
          null,
          new Date(),
          nextDate,
        ),
      );
    }
  };

  const handleTimeChange = (nextTime: string) => {
    onChange('time', nextTime);
    if (values.status !== 'dibatalkan') {
      onChange(
        'status',
        resolveActivityStatusByTime(
          nextTime,
          'terencana',
          null,
          null,
          new Date(),
          values.date,
        ),
      );
    }
  };

  const handleStatusChange = (chosen: ActivityStatus) => {
    if (chosen === 'dibatalkan') {
      onChange('status', 'dibatalkan');
    } else {
      onChange(
        'status',
        resolveActivityStatusByTime(
          values.time,
          'terencana',
          null,
          null,
          new Date(),
          values.date,
        ),
      );
    }
  };

  return (
    <>
      <Input
        label="Judul Kegiatan *"
        value={values.title}
        onChange={(e) => onChange('title', e.target.value)}
        required
        error={errors.title}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-[#172033]">
              Kategori Kegiatan *
            </label>
            <button
              type="button"
              onClick={handleToggleCustomCategory}
              className="text-xs font-semibold text-[#0B5137] hover:text-[#073B28] hover:underline"
            >
              {values.isCustomCategory
                ? '← Pilih dari Daftar'
                : '+ Ketik Kategori Manual'}
            </button>
          </div>

          {values.isCustomCategory ? (
            <Input
              value={values.customCategory}
              onChange={(e) => onChange('customCategory', e.target.value)}
              placeholder="Ketik kategori kegiatan (misal: Pelatihan Jenazah, Rihlah, dll)"
              required
              error={errors.customCategory}
            />
          ) : (
            <Select
              value={values.category}
              onChange={(e) => handleCategorySelectChange(e.target.value)}
              error={errors.category}
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value={ACTIVITY_CUSTOM_CATEGORY_VALUE}>
                + Kategori Lainnya (Ketik Manual)...
              </option>
            </Select>
          )}
        </div>

        <Select
          label="Target Jamaah"
          value={values.targetAudience}
          onChange={(e) => onChange('targetAudience', e.target.value)}
          error={errors.targetAudience}
        >
          {ACTIVITY_TARGET_AUDIENCES.map((aud) => (
            <option key={aud} value={aud}>
              {aud}
            </option>
          ))}
        </Select>

        <Input
          label="Tanggal Pelaksanaan *"
          type="date"
          value={values.date}
          onChange={(e) => handleDateChange(e.target.value)}
          required
          error={errors.date}
        />

        <Input
          label="Waktu / Jam *"
          value={values.time}
          onChange={(e) => handleTimeChange(e.target.value)}
          placeholder="Contoh: 18:30 - 20:00 WIB"
          required
          error={errors.time}
        />

        <Input
          label="Lokasi *"
          value={values.location}
          onChange={(e) => onChange('location', e.target.value)}
          required
          error={errors.location}
        />

        <Input
          label="Narasumber / Pemateri"
          value={values.speaker}
          onChange={(e) => onChange('speaker', e.target.value)}
          error={errors.speaker}
        />

        <div className="space-y-1.5">
          <Select
            label="Status Kegiatan"
            value={values.status}
            onChange={(e) =>
              handleStatusChange(e.target.value as ActivityStatus)
            }
          >
            <option value="terencana">Terencana</option>
            <option value="berlangsung">Sedang Berlangsung</option>
            <option value="selesai">Selesai</option>
            <option value="dibatalkan">Dibatalkan</option>
          </Select>
          <p className="text-[11px] leading-snug text-[#64748B]">
            Terencana, Sedang Berlangsung, dan Selesai mengikuti Waktu / Jam
            secara otomatis, atau pilih Dibatalkan.
          </p>
        </div>

        <div className="flex items-center justify-between self-start rounded-lg border border-slate-200 px-3.5 py-2.5 sm:mt-6">
          <span className="text-xs font-bold text-[#172033]">
            Tampilkan di Portal Publik
          </span>
          <Switch
            checked={values.isPublic}
            onChange={(val) => onChange('isPublic', val)}
            label="Tampilkan publik"
          />
        </div>
      </div>

      {/* Kotak Pengaturan Otomatisasi Pengumuman Terjadwal */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 transition-all">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B5137] text-white shadow-xs">
              <Radio className="h-4 w-4 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#0B5137]">
                  Otomatisasi Pengumuman &amp; Pengingat Terjadwal
                </span>
                {values.autoAnnounce ? (
                  <span className="rounded-full bg-emerald-200/80 px-2 py-0.5 text-[10px] font-extrabold text-[#063827]">
                    Aktif Otomatis
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-extrabold text-slate-600">
                    Nonaktif
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#14532D]">
                Otomatis menerbitkan maklumat ke Informasi Publik, Portal
                Jamaah, dan Portal Tamu. Notifikasi live berpatokan pada waktu
                jam mulai tanpa admin repot menginfokan ulang setiap sesi.
              </p>
            </div>
          </div>
          <Switch
            checked={values.autoAnnounce}
            onChange={(val) => onChange('autoAnnounce', val)}
            label="Otomatisasi Pengumuman Terjadwal"
          />
        </div>
      </div>

      <Textarea
        label="Deskripsi Kegiatan"
        rows={3}
        value={values.description}
        onChange={(e) => onChange('description', e.target.value)}
        error={errors.description}
      />
    </>
  );
};
