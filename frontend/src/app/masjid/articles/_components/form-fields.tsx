import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ImagePlus, Loader2, RefreshCw, X } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import {
  CUSTOM_ARTICLE_CATEGORY_VALUE,
  type ArticleFormSchemaValues,
} from '@/lib/schemas/articles.schema';
import { ARTICLE_CATEGORIES } from '@/utils/formatters';
import { optimizeArticleImage } from '@/utils/imageOptimizer';
import { formatFileSizeLabel, validateArticleImageFile } from './formatters';

export type ArticleFormFieldErrors = Partial<
  Record<'title' | 'category' | 'custom_category' | 'author_name' | 'content', string>
>;

interface ArticleFormFieldsProps {
  values: ArticleFormSchemaValues;
  errors: ArticleFormFieldErrors;
  onChange: <K extends keyof ArticleFormSchemaValues>(
    field: K,
    value: ArticleFormSchemaValues[K],
  ) => void;
  onPhotoValidationError: (message: string) => void;
  onPhotoProcessingChange?: (processing: boolean) => void;
  resetKey?: number;
}

export const FormFields: React.FC<ArticleFormFieldsProps> = ({
  values,
  errors,
  onChange,
  onPhotoValidationError,
  onPhotoProcessingChange,
  resetKey = 0,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoInfo, setPhotoInfo] = useState<string | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => {
    setPhotoError(null);
    setPhotoInfo(null);
  }, [resetKey]);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationError = validateArticleImageFile(file);
    if (validationError) {
      setPhotoError(validationError);
      onPhotoValidationError(validationError);
      return;
    }

    setPhotoError(null);
    setIsOptimizing(true);
    onPhotoProcessingChange?.(true);

    try {
      const result = await optimizeArticleImage(file);
      onChange('image_url', result.dataUrl);
      if (result.optimizedBytes < result.originalBytes * 0.92) {
        setPhotoInfo(
          `Siap terbit • Dioptimalkan ${formatFileSizeLabel(result.originalBytes)} → ${formatFileSizeLabel(result.optimizedBytes)}`,
        );
      } else {
        setPhotoInfo(`Siap terbit • Ukuran ${formatFileSizeLabel(result.optimizedBytes)}`);
      }
    } catch {
      const fallbackMessage = 'Gagal memproses foto. Silakan pilih file foto lain.';
      setPhotoError(fallbackMessage);
      onPhotoValidationError(fallbackMessage);
    } finally {
      setIsOptimizing(false);
      onPhotoProcessingChange?.(false);
    }
  };

  return (
    <div className="space-y-4">
      <Input
        label="Judul Berita / Nasihat / Ceramah *"
        value={values.title}
        onChange={(e) => onChange('title', e.target.value)}
        placeholder="Contoh: Keutamaan Memakmurkan Masjid di Era Modern"
        required
        error={errors.title}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-semibold text-[#172033]">Kategori *</label>
            <button
              type="button"
              onClick={() => {
                const next = !values.is_custom_category;
                onChange('is_custom_category', next);
                onChange(
                  'category',
                  next ? CUSTOM_ARTICLE_CATEGORY_VALUE : ARTICLE_CATEGORIES[0],
                );
              }}
              className="text-xs font-semibold text-[#0B5137] hover:text-[#073B28] hover:underline"
            >
              {values.is_custom_category ? '← Pilih dari Daftar' : '+ Ketik Kategori Manual'}
            </button>
          </div>

          {values.is_custom_category ? (
            <Input
              value={values.custom_category}
              onChange={(e) => onChange('custom_category', e.target.value)}
              placeholder="Ketik kategori berita (misal: Opini, Fiqih, dll)"
              required
              error={errors.custom_category}
            />
          ) : (
            <Select
              value={values.category}
              onChange={(e) => {
                if (e.target.value === CUSTOM_ARTICLE_CATEGORY_VALUE) {
                  onChange('is_custom_category', true);
                  onChange('category', CUSTOM_ARTICLE_CATEGORY_VALUE);
                } else {
                  onChange('category', e.target.value);
                }
              }}
              error={errors.category}
            >
              {ARTICLE_CATEGORIES.map((categoryOption) => (
                <option key={categoryOption} value={categoryOption}>
                  {categoryOption}
                </option>
              ))}
              <option value={CUSTOM_ARTICLE_CATEGORY_VALUE}>
                + Kategori Lainnya (Ketik Manual)...
              </option>
            </Select>
          )}
        </div>

        <Input
          label="Penulis / Penceramah *"
          value={values.author_name}
          onChange={(e) => onChange('author_name', e.target.value)}
          placeholder="Nama ustadz atau takmir penulis"
          required
          error={errors.author_name}
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-semibold text-[#172033]">
          Foto Pendukung / Utama (Opsional, maksimal 10 MB)
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={(e) => void handlePhotoChange(e)}
          className="hidden"
          aria-label="Unggah foto artikel"
        />
        {values.image_url ? (
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <img
              src={values.image_url}
              alt="Pratinjau foto artikel"
              className="max-h-64 w-full object-cover sm:max-h-72"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-[#64748B]">
                {isOptimizing
                  ? 'Mengoptimalkan ukuran foto...'
                  : photoInfo || 'Preview foto aktif • Maksimal 10 MB (JPG, JPEG, PNG, WEBP)'}
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={isOptimizing}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0B5137] hover:underline disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Ganti Foto
                </button>
                <button
                  type="button"
                  disabled={isOptimizing}
                  onClick={() => {
                    onChange('image_url', null);
                    setPhotoError(null);
                    setPhotoInfo(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline disabled:opacity-50"
                >
                  <X className="h-3.5 w-3.5" /> Hapus Foto
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={isOptimizing}
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-center text-xs font-semibold text-[#64748B] transition hover:border-[#0B5137] hover:bg-[#E8F4ED]/40 hover:text-[#0B5137] disabled:opacity-60"
          >
            <div className="flex items-center gap-2">
              {isOptimizing ? (
                <Loader2 className="h-5 w-5 animate-spin text-[#0B5137]" />
              ) : (
                <ImagePlus className="h-5 w-5 text-[#0B5137]" />
              )}
              <span>
                {isOptimizing
                  ? 'Sedang memproses dan mengoptimalkan foto...'
                  : 'Klik untuk mengunggah foto berita / dokumentasi kajian'}
              </span>
            </div>
            <span className="text-[11px] font-normal text-[#64748B]">
              Format didukung: JPG, JPEG, PNG, WEBP • Ukuran maksimal 10 MB per foto
            </span>
          </button>
        )}

        {photoError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{photoError}</span>
          </div>
        )}
      </div>

      <Textarea
        label="Isi Nasihat, Ringkasan Ceramah, atau Berita *"
        rows={6}
        value={values.content}
        onChange={(e) => onChange('content', e.target.value)}
        placeholder="Tuliskan isi artikel lengkap agar mudah dibaca oleh jamaah..."
        required
        error={errors.content}
      />

      <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5">
        <div>
          <div className="text-xs font-bold text-[#172033]">Terbitkan ke Portal Jamaah</div>
          <div className="text-[11px] text-[#64748B]">
            Jika aktif, artikel tampil di Portal Jamaah dan mengirim notifikasi ke pengikut.
          </div>
        </div>
        <Switch
          checked={values.is_published}
          onChange={(checked) => onChange('is_published', checked)}
          label="Terbitkan artikel"
        />
      </div>
    </div>
  );
};
