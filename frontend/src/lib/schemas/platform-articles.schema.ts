import { z } from 'zod';

export const platformArticleRecapFilterSchema = z.object({
  mosque_id: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value !== 'all' ? value : undefined)),
  category: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value !== 'all' ? value : undefined)),
  search: z
    .string()
    .trim()
    .max(200, 'Kata kunci pencarian maksimal 200 karakter')
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
});

export const deletePlatformArticleSchema = z.object({
  articleId: z.string().trim().min(1, 'ID artikel wajib diisi'),
  reason: z
    .string()
    .trim()
    .max(500, 'Alasan moderasi maksimal 500 karakter')
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
});

export type PlatformArticleRecapFilterInput = z.input<typeof platformArticleRecapFilterSchema>;
export type PlatformArticleRecapFilterOutput = z.output<typeof platformArticleRecapFilterSchema>;
export type DeletePlatformArticleInput = z.input<typeof deletePlatformArticleSchema>;
export type DeletePlatformArticleOutput = z.output<typeof deletePlatformArticleSchema>;

