import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope } from '@/types';
import type {
  MosqueArticle,
  PlatformArticleRecapParams,
  PlatformArticlesRecap,
} from '@/lib/types/platform-articles';
import { toBool, toNumber } from '@/utils/formatters';

function parseByCategory(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const result: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw)) {
    result[key] = toNumber(value, 0);
  }
  return result;
}

export function mapPlatformArticle(raw: Record<string, unknown>): MosqueArticle {
  return {
    id: String(raw.id ?? ''),
    mosque_id: String(raw.mosque_id ?? ''),
    mosque_name: raw.mosque_name ? String(raw.mosque_name) : undefined,
    mosque_city: raw.mosque_city ? String(raw.mosque_city) : null,
    title: String(raw.title ?? ''),
    category: String(raw.category ?? 'Berita Masjid'),
    content: String(raw.content ?? ''),
    author_name: String(raw.author_name ?? 'Admin Masjid'),
    image_url: raw.image_url ? String(raw.image_url) : null,
    is_published: toBool(raw.is_published, true),
    created_at: String(raw.created_at ?? new Date().toISOString()),
    updated_at: raw.updated_at ? String(raw.updated_at) : undefined,
  };
}

export const platformArticlesApi = {
  async getPlatformRecap(params?: PlatformArticleRecapParams): Promise<PlatformArticlesRecap> {
    const res = await axiosClient.get<
      ApiEnvelope<{
        articles?: Record<string, unknown>[];
        stats?: Record<string, unknown>;
      }>
    >('/articles/platform-recap', { params });

    const data = res.data.data ?? {};
    const stats: Record<string, unknown> = data.stats ?? {};

    return {
      articles: (data.articles ?? []).map(mapPlatformArticle),
      stats: {
        total_articles: toNumber(stats.total_articles, 0),
        published_articles: toNumber(stats.published_articles, 0),
        draft_articles: toNumber(stats.draft_articles, 0),
        contributing_mosques: toNumber(stats.contributing_mosques, 0),
        by_category: parseByCategory(stats.by_category),
      },
    };
  },

  async removeAsPlatform(articleId: string): Promise<void> {
    await axiosClient.delete(`/articles/platform-recap/${articleId}`);
  },
};

