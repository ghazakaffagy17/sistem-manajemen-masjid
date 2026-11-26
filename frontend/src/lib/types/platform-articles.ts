import type { MosqueArticle, PlatformArticlesRecap } from '@/types';

export type { MosqueArticle, PlatformArticlesRecap };

export interface PlatformArticleRecapParams {
  mosque_id?: string;
  category?: string;
  search?: string;
}

export interface PlatformArticleStatsSummary {
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  contributingMosques: number;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

