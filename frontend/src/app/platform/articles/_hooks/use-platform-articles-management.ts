import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { mosquesApi } from '@/lib/api/mosques-api';
import { platformArticlesApi } from '@/lib/api/platform-articles-api';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { MosqueArticle } from '@/lib/types/platform-articles';
import { extractErrorMessage } from '@/services/api/axiosClient';
import {
  buildPlatformArticleCategories,
  computePlatformArticleStats,
  filterPlatformArticles,
  paginateItems,
} from '@/app/platform/articles/_components/formatters';

const DEFAULT_PAGE_SIZE = 10;

export function usePlatformArticlesManagement() {
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState('');
  const [mosqueFilter, setMosqueFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [detailTarget, setDetailTarget] = useState<MosqueArticle | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MosqueArticle | null>(null);

  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearchQuery, mosqueFilter, categoryFilter]);

  const recapQuery = useQuery({
    queryKey: ['platform-articles-recap'],
    queryFn: () => platformArticlesApi.getPlatformRecap(),
    refetchInterval: 15_000,
  });

  const mosquesQuery = useQuery({
    queryKey: ['mosques', 'ADMIN_PLATFORM'],
    queryFn: () => mosquesApi.list(),
  });

  const articles = useMemo(() => recapQuery.data?.articles ?? [], [recapQuery.data]);
  const mosques = useMemo(() => mosquesQuery.data ?? [], [mosquesQuery.data]);

  const categories = useMemo(
    () => buildPlatformArticleCategories(articles),
    [articles],
  );

  const stats = useMemo(
    () => computePlatformArticleStats(articles, recapQuery.data?.stats),
    [articles, recapQuery.data?.stats],
  );

  const filteredArticles = useMemo(
    () =>
      filterPlatformArticles(
        articles,
        debouncedSearchQuery,
        mosqueFilter,
        categoryFilter,
      ),
    [articles, debouncedSearchQuery, mosqueFilter, categoryFilter],
  );

  const pagination = useMemo(
    () => paginateItems(filteredArticles, page, DEFAULT_PAGE_SIZE),
    [filteredArticles, page],
  );

  const errorMessage = recapQuery.isError
    ? extractErrorMessage(recapQuery.error, 'Gagal memuat rekap artikel platform.')
    : null;

  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['platform-articles-recap'] }),
      queryClient.invalidateQueries({ queryKey: ['public-articles'] }),
    ]);
  }, [queryClient]);

  const retry = useCallback(() => {
    void recapQuery.refetch();
  }, [recapQuery]);

  return {
    articles,
    mosques,
    categories,
    stats,
    isLoading: recapQuery.isLoading,
    errorMessage,
    searchQuery,
    setSearchQuery,
    mosqueFilter,
    setMosqueFilter,
    categoryFilter,
    setCategoryFilter,
    paginatedArticles: pagination.items,
    page: pagination.page,
    pageSize: pagination.pageSize,
    totalItems: pagination.totalItems,
    totalPages: pagination.totalPages,
    setPage,
    refresh,
    retry,
    detailTarget,
    setDetailTarget,
    deleteTarget,
    setDeleteTarget,
  };
}

