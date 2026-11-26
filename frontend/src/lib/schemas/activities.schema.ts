import { z } from 'zod';
import type { ActivityPayload } from '@/lib/types/activities';
import { resolveActivityStatusByTime } from '@/utils/formatters';

export const ACTIVITY_CUSTOM_CATEGORY_VALUE = '__CUSTOM__';
export const ACTIVITY_CUSTOM_FILTER_VALUE = '__CUSTOM_FILTER__';

export const ACTIVITY_TARGET_AUDIENCES = [
  'Umum',
  'Ikhwan',
  'Akhwat',
  'Remaja',
  'Anak-anak',
] as const;

export const activityStatusSchema = z.enum([
  'terencana',
  'berlangsung',
  'selesai',
  'dibatalkan',
]);

export const activityFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Judul kegiatan wajib diisi'),
    category: z.string(),
    customCategory: z.string(),
    isCustomCategory: z.boolean(),
    date: z.string().trim().min(1, 'Tanggal pelaksanaan wajib diisi'),
    time: z.string().trim().min(1, 'Waktu / jam kegiatan wajib diisi'),
    location: z.string().trim().min(1, 'Lokasi kegiatan wajib diisi'),
    speaker: z.string(),
    targetAudience: z.string().trim().min(1, 'Target jamaah wajib dipilih'),
    status: activityStatusSchema,
    isPublic: z.boolean(),
    autoAnnounce: z.boolean(),
    description: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.isCustomCategory) {
      if (!data.customCategory.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['customCategory'],
          message: 'Kategori manual wajib diisi',
        });
      }
    } else if (
      !data.category.trim() ||
      data.category.trim() === ACTIVITY_CUSTOM_CATEGORY_VALUE
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['category'],
        message: 'Kategori kegiatan wajib dipilih',
      });
    }
  });

export type ActivityFormInput = z.infer<typeof activityFormSchema>;

export function buildActivityPayload(
  parsed: ActivityFormInput,
  now: Date = new Date(),
): ActivityPayload {
  const trimmedTime = parsed.time.trim();
  const resolvedCategory = parsed.isCustomCategory
    ? parsed.customCategory.trim()
    : parsed.category.trim();
  const resolvedStatus =
    parsed.status === 'dibatalkan'
      ? 'dibatalkan'
      : resolveActivityStatusByTime(
          trimmedTime,
          'terencana',
          null,
          null,
          now,
          parsed.date,
        );

  return {
    title: parsed.title.trim(),
    category: resolvedCategory,
    date: parsed.date.trim(),
    time: trimmedTime,
    location: parsed.location.trim(),
    speaker: parsed.speaker.trim() || '-',
    target_audience: parsed.targetAudience.trim() || 'Umum',
    status: resolvedStatus,
    is_public: parsed.isPublic,
    auto_announce: parsed.autoAnnounce,
    description: parsed.description.trim(),
  };
}
