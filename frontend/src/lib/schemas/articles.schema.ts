import { z } from 'zod';
import type { ArticlePayload } from '@/lib/types/articles';
import { ARTICLE_CATEGORIES } from '@/utils/formatters';

export const CUSTOM_ARTICLE_CATEGORY_VALUE = '__CUSTOM__';
export const MAX_ARTICLE_IMAGE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_ARTICLE_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;
export const ALLOWED_ARTICLE_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

export const articleFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Judul artikel wajib diisi.'),
    category: z.string().trim(),
    is_custom_category: z.boolean(),
    custom_category: z.string().trim(),
    author_name: z.string().trim().min(1, 'Nama penulis / penceramah wajib diisi.'),
    content: z.string().trim().min(1, 'Isi artikel wajib diisi.'),
    image_url: z.string().nullable().optional(),
    is_published: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.is_custom_category) {
      if (!data.custom_category.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['custom_category'],
          message: 'Kategori manual wajib diisi.',
        });
      }
      return;
    }

    if (!data.category.trim() || data.category === CUSTOM_ARTICLE_CATEGORY_VALUE) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['category'],
        message: 'Kategori artikel wajib dipilih.',
      });
    }
  });

export type ArticleFormSchemaValues = z.infer<typeof articleFormSchema>;

export function toArticlePayload(
  values: ArticleFormSchemaValues,
  fallbackAuthor = 'Admin Masjid',
): ArticlePayload {
  const resolvedCategory = values.is_custom_category
    ? values.custom_category.trim()
    : values.category.trim();

  return {
    title: values.title.trim(),
    category: resolvedCategory || ARTICLE_CATEGORIES[0],
    content: values.content.trim(),
    author_name: values.author_name.trim() || fallbackAuthor,
    image_url: values.image_url ?? null,
    is_published: values.is_published,
  };
}
