import { z } from 'zod';
import type { AnnouncementPayload } from '@/lib/types/public-info';
import { ANNOUNCEMENT_CATEGORIES } from '@/utils/formatters';

export const PUBLIC_INFO_CUSTOM_CATEGORY_VALUE = '__CUSTOM__';

export const publicInfoFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Judul pengumuman wajib diisi'),
    category: z.string(),
    isCustomCategory: z.boolean(),
    customCategory: z.string(),
    author: z.string(),
    content: z.string().trim().min(1, 'Isi pengumuman wajib diisi'),
    isPinned: z.boolean(),
    isPublic: z.boolean(),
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
      data.category.trim() === PUBLIC_INFO_CUSTOM_CATEGORY_VALUE
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['category'],
        message: 'Kategori pengumuman wajib dipilih',
      });
    }
  });

export type PublicInfoFormInput = z.infer<typeof publicInfoFormSchema>;

export function buildAnnouncementPayload(
  parsed: PublicInfoFormInput,
): AnnouncementPayload {
  const resolvedCategory = parsed.isCustomCategory
    ? parsed.customCategory.trim()
    : parsed.category.trim();

  return {
    title: parsed.title.trim(),
    category: resolvedCategory || ANNOUNCEMENT_CATEGORIES[0],
    author: parsed.author.trim() || 'Takmir Masjid',
    content: parsed.content.trim(),
    is_pinned: parsed.isPinned,
    is_public: parsed.isPublic,
  };
}
