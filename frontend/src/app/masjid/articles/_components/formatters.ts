import type {
  ArticleFilterState,
  ArticlePaginationResult,
  ArticleStatsSummary,
  MosqueArticle,
} from '@/lib/types/articles';
import {
  ALLOWED_ARTICLE_IMAGE_EXTENSIONS,
  ALLOWED_ARTICLE_IMAGE_MIME_TYPES,
  MAX_ARTICLE_IMAGE_BYTES,
} from '@/lib/schemas/articles.schema';
import { ARTICLE_CATEGORIES } from '@/utils/formatters';

export function isPredefinedArticleCategory(category: string): boolean {
  return ARTICLE_CATEGORIES.some((predefined) => predefined === category);
}

export function buildArticleCategoryOptions(articles: MosqueArticle[]): string[] {
  const categorySet = new Set<string>(ARTICLE_CATEGORIES);
  for (const article of articles) {
    if (article.category) {
      categorySet.add(article.category);
    }
  }
  return Array.from(categorySet);
}

export function computeArticleStats(articles: MosqueArticle[]): ArticleStatsSummary {
  let publishedArticles = 0;
  let draftArticles = 0;
  const distinctCategories = new Set<string>();

  for (const article of articles) {
    if (article.is_published) {
      publishedArticles += 1;
    } else {
      draftArticles += 1;
    }
    const normalizedCategory = article.category.trim();
    if (normalizedCategory) {
      distinctCategories.add(normalizedCategory);
    }
  }

  return {
    totalArticles: articles.length,
    publishedArticles,
    draftArticles,
    categoryCount: distinctCategories.size,
  };
}

export function filterArticles(
  articles: MosqueArticle[],
  filters: ArticleFilterState,
): MosqueArticle[] {
  const normalizedQuery = filters.searchQuery.trim().toLowerCase();

  return articles.filter((item) => {
    const matchCategory =
      filters.categoryFilter === 'all' || item.category === filters.categoryFilter;
    const matchSearch =
      !normalizedQuery ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.content.toLowerCase().includes(normalizedQuery) ||
      item.author_name.toLowerCase().includes(normalizedQuery);
    return matchCategory && matchSearch;
  });
}

export function paginateArticles(
  articles: MosqueArticle[],
  page: number,
  pageSize: number,
): ArticlePaginationResult {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = articles.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * safePageSize;

  return {
    items: articles.slice(startIndex, startIndex + safePageSize),
    page: safePage,
    pageSize: safePageSize,
    totalItems,
    totalPages,
  };
}

export function validateArticleImageFile(file: {
  name?: string;
  type: string;
  size: number;
}): string | null {
  const mime = file.type.trim().toLowerCase();
  const extMatch = /\.([a-z0-9]+)$/i.exec(file.name ?? '');
  const ext = extMatch ? `.${extMatch[1].toLowerCase()}` : '';

  const isAllowedMime = (ALLOWED_ARTICLE_IMAGE_MIME_TYPES as readonly string[]).includes(mime);
  const isAllowedExtFallback =
    !mime &&
    ext !== '' &&
    (ALLOWED_ARTICLE_IMAGE_EXTENSIONS as readonly string[]).includes(ext);

  if (!isAllowedMime && !isAllowedExtFallback) {
    return 'Format foto tidak didukung. Gunakan format JPG, JPEG, PNG, atau WEBP.';
  }
  if (file.size <= 0) {
    return 'File foto tidak valid atau kosong.';
  }
  if (file.size > MAX_ARTICLE_IMAGE_BYTES) {
    return 'Ukuran foto melebihi batas maksimal 10 MB. Silakan pilih foto maksimal 10 MB.';
  }
  return null;
}

export function formatFileSizeLabel(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}
