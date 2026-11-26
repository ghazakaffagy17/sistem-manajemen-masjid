import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope } from '@/types';
import type {
  ArticlePayload,
  ArticlePublicListParams,
  MosqueArticle,
} from '@/lib/types/articles';
import { toBool } from '@/utils/formatters';

export type { ArticlePayload, ArticlePublicListParams, MosqueArticle };

export function mapArticle(raw: Record<string, unknown>): MosqueArticle {
  return {
    id: String(raw.id ?? ''),
    ...(raw.slug ? { slug: String(raw.slug) } : {}),
    mosque_id: String(raw.mosque_id ?? ''),
    mosque_name: raw.mosque_name ? String(raw.mosque_name) : undefined,
    mosque_city: raw.mosque_city ? String(raw.mosque_city) : null,
    ...(raw.mosque_address ? { mosque_address: String(raw.mosque_address) } : {}),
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

export const articlesApi = {
  async listByMosque(mosqueId: string): Promise<MosqueArticle[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/mosques/${mosqueId}/articles`,
    );
    return (res.data.data ?? []).map(mapArticle);
  },

  async create(mosqueId: string, payload: ArticlePayload): Promise<MosqueArticle> {
    const res = await axiosClient.post<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/articles`,
      payload,
    );
    return mapArticle(res.data.data ?? {});
  },

  async update(
    mosqueId: string,
    articleId: string,
    payload: ArticlePayload,
  ): Promise<MosqueArticle> {
    const res = await axiosClient.put<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/articles/${articleId}`,
      payload,
    );
    return mapArticle(res.data.data ?? {});
  },

  async remove(mosqueId: string, articleId: string): Promise<void> {
    await axiosClient.delete(`/mosques/${mosqueId}/articles/${articleId}`);
  },

  async listPublic(params?: ArticlePublicListParams): Promise<MosqueArticle[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>('/public/articles', {
      params,
    });
    return (res.data.data ?? []).map(mapArticle);
  },

  async getPublicBySlugOrId(slugOrId: string): Promise<MosqueArticle> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>>>(
      `/public/articles/${encodeURIComponent(slugOrId)}`,
    );
    return mapArticle(res.data.data ?? {});
  },
};
