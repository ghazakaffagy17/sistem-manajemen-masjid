import type React from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import {
  PUBLIC_INFO_CUSTOM_CATEGORY_VALUE,
  type PublicInfoFormInput,
} from '@/lib/schemas/public-info.schema';
import { ANNOUNCEMENT_CATEGORIES } from '@/utils/formatters';

export type PublicInfoFormErrors = Partial<
  Record<keyof PublicInfoFormInput, string>
>;

interface PublicInfoFormFieldsProps {
  values: PublicInfoFormInput;
  errors: PublicInfoFormErrors;
  onChange: <K extends keyof PublicInfoFormInput>(
    field: K,
    value: PublicInfoFormInput[K],
  ) => void;
}

export const PublicInfoFormFields: React.FC<PublicInfoFormFieldsProps> = ({
  values,
  errors,
  onChange,
}) => {
  const handleToggleCustomCategory = () => {
    const next = !values.isCustomCategory;
    onChange('isCustomCategory', next);
    if (next) {
      onChange('category', PUBLIC_INFO_CUSTOM_CATEGORY_VALUE);
    } else {
      onChange('category', ANNOUNCEMENT_CATEGORIES[0]);
      onChange('customCategory', '');
    }
  };

  const handleCategorySelectChange = (nextVal: string) => {
    if (nextVal === PUBLIC_INFO_CUSTOM_CATEGORY_VALUE) {
      onChange('isCustomCategory', true);
      onChange('category', PUBLIC_INFO_CUSTOM_CATEGORY_VALUE);
    } else {
      onChange('category', nextVal);
    }
  };

  return (
    <>
      <Input
        label="Judul Pengumuman *"
        value={values.title}
        onChange={(e) => onChange('title', e.target.value)}
        required
        error={errors.title}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-semibold text-[#172033]">
              Kategori *
            </label>
            <button
              type="button"
              onClick={handleToggleCustomCategory}
              className="text-xs font-semibold text-[#0F6B48] hover:text-[#0b5035] hover:underline"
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
              placeholder="Ketik kategori pengumuman (misal: Gotong Royong, dll)"
              required
              error={errors.customCategory}
            />
          ) : (
            <Select
              value={values.category}
              onChange={(e) => handleCategorySelectChange(e.target.value)}
              error={errors.category}
            >
              {ANNOUNCEMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value={PUBLIC_INFO_CUSTOM_CATEGORY_VALUE}>
                + Kategori Lainnya (Ketik Manual)...
              </option>
            </Select>
          )}
        </div>

        <Input
          label="Nama Penerbit / Penulis"
          value={values.author}
          onChange={(e) => onChange('author', e.target.value)}
          error={errors.author}
        />
      </div>

      <Textarea
        label="Isi Pengumuman *"
        rows={5}
        value={values.content}
        onChange={(e) => onChange('content', e.target.value)}
        required
        error={errors.content}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5">
          <span className="text-xs font-bold text-[#172033]">
            Sematkan di Atas (Pin)
          </span>
          <Switch
            checked={values.isPinned}
            onChange={(val) => onChange('isPinned', val)}
            label="Sematkan pengumuman"
          />
        </div>
        <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5">
          <span className="text-xs font-bold text-[#172033]">
            Tampilkan ke Portal Publik
          </span>
          <Switch
            checked={values.isPublic}
            onChange={(val) => onChange('isPublic', val)}
            label="Tampilkan ke publik"
          />
        </div>
      </div>
    </>
  );
};
