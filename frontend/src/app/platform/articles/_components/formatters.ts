import type {
  MosqueArticle,
  PaginatedResult,
  PlatformArticlesRecap,
  PlatformArticleStatsSummary,
} from '@/lib/types/platform-articles';
import { ARTICLE_CATEGORIES } from '@/utils/formatters';

export function buildPlatformArticleCategories(articles: MosqueArticle[]): string[] {
  const seen = new Set<string>(ARTICLE_CATEGORIES);
  const categories: string[] = [...ARTICLE_CATEGORIES];

  for (const article of articles) {
    const trimmed = article.category.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      categories.push(trimmed);
    }
  }

  return categories;
}

export function filterPlatformArticles(
  articles: MosqueArticle[],
  searchQuery: string,
  mosqueFilter: string,
  categoryFilter: string,
): MosqueArticle[] {
  const q = searchQuery.trim().toLowerCase();
  return articles.filter((item) => {
    const matchMosque = mosqueFilter === 'all' || item.mosque_id === mosqueFilter;
    const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q) ||
      item.author_name.toLowerCase().includes(q) ||
      (item.mosque_name ?? '').toLowerCase().includes(q);
    return matchMosque && matchCategory && matchSearch;
  });
}

export function computePlatformArticleStats(
  articles: MosqueArticle[],
  apiStats?: PlatformArticlesRecap['stats'],
): PlatformArticleStatsSummary {
  if (apiStats) {
    return {
      totalArticles: apiStats.total_articles,
      publishedArticles: apiStats.published_articles,
      draftArticles: apiStats.draft_articles,
      contributingMosques: apiStats.contributing_mosques,
    };
  }

  const publishedArticles = articles.filter((a) => a.is_published).length;
  const draftArticles = articles.length - publishedArticles;
  const mosqueIds = new Set(articles.map((a) => a.mosque_id).filter(Boolean));

  return {
    totalArticles: articles.length,
    publishedArticles,
    draftArticles,
    contributingMosques: mosqueIds.size,
  };
}

export function paginateItems<T>(items: T[], page: number, pageSize: number): PaginatedResult<T> {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (safePage - 1) * safePageSize;

  return {
    items: items.slice(start, start + safePageSize),
    page: safePage,
    pageSize: safePageSize,
    totalItems,
    totalPages,
  };
}

