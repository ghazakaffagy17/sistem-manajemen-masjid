import type { MosqueArticle } from '@/types';

export type { MosqueArticle };

export interface ArticlePayload {
  title: string;
  category: string;
  content: string;
  author_name: string;
  image_url?: string | null;
  is_published: boolean;
}

export interface ArticlePublicListParams {
  mosque_id?: string;
  category?: string;
  search?: string;
}

export interface ArticleFilterState {
  searchQuery: string;
  categoryFilter: string;
}

export interface ArticleStatsSummary {
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  categoryCount: number;
}

export interface ArticlePaginationResult {
  items: MosqueArticle[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
