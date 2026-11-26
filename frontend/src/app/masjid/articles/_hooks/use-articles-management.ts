import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { articlesApi } from '@/lib/api/articles-api';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { MosqueArticle } from '@/lib/types/articles';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import {
  buildArticleCategoryOptions,
  computeArticleStats,
  filterArticles,
  paginateArticles,
} from '../_components/formatters';

const DEFAULT_PAGE_SIZE = 10;

export function useArticlesManagement() {
  const user = useAuthStore((s) => s.user);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const queryClient = useQueryClient();

  const mosqueId =
    user?.role === 'ADMIN_MASJID'
      ? user.mosque_id || selectedMosqueId
      : selectedMosqueId;

  const defaultAuthorName = user?.name ?? 'Admin Masjid';

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<MosqueArticle | null>(null);
  const [detailTarget, setDetailTarget] = useState<MosqueArticle | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MosqueArticle | null>(null);
  const [shareTarget, setShareTarget] = useState<MosqueArticle | null>(null);

  const {
    data: articles = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['mosque-articles', mosqueId],
    queryFn: () => articlesApi.listByMosque(mosqueId),
    enabled: Boolean(mosqueId),
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, categoryFilter, mosqueId]);

  const errorMessage = useMemo(
    () => (isError ? extractErrorMessage(error, 'Gagal memuat daftar artikel.') : null),
    [isError, error],
  );

  const categoryOptions = useMemo(() => buildArticleCategoryOptions(articles), [articles]);
  const stats = useMemo(() => computeArticleStats(articles), [articles]);

  const filteredArticles = useMemo(
    () =>
      filterArticles(articles, {
        searchQuery: debouncedSearch,
        categoryFilter,
      }),
    [articles, debouncedSearch, categoryFilter],
  );

  const pagination = useMemo(
    () => paginateArticles(filteredArticles, page, DEFAULT_PAGE_SIZE),
    [filteredArticles, page],
  );

  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['mosque-articles', mosqueId] }),
      queryClient.invalidateQueries({ queryKey: ['public-articles'] }),
      queryClient.invalidateQueries({ queryKey: ['platform-articles-recap'] }),
    ]);
  }, [queryClient, mosqueId]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  return {
    mosqueId,
    defaultAuthorName,
    articles,
    paginatedArticles: pagination.items,
    stats,
    categoryOptions,
    isLoading,
    errorMessage,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    page: pagination.page,
    pageSize: pagination.pageSize,
    totalItems: pagination.totalItems,
    totalPages: pagination.totalPages,
    setPage,
    createOpen,
    setCreateOpen,
    editTarget,
    setEditTarget,
    detailTarget,
    setDetailTarget,
    deleteTarget,
    setDeleteTarget,
    shareTarget,
    setShareTarget,
    refresh,
    retry,
  };
}
