import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { publicInfoApi } from '@/lib/api/public-info-api';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Announcement } from '@/lib/types/public-info';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import {
  PUBLIC_INFO_PAGE_SIZE,
  buildAnnouncementCategoryOptions,
  computePublicInfoStats,
  filterAndSortAnnouncements,
  paginateAnnouncements,
} from '../_components/formatters';

export function usePublicInfoManagement() {
  const user = useAuthStore((s) => s.user);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const queryClient = useQueryClient();

  const mosqueId =
    user?.role === 'ADMIN_MASJID'
      ? user.mosque_id || selectedMosqueId
      : selectedMosqueId;
  const defaultAuthor = user?.name ?? 'Takmir Masjid';

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Announcement | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearchQuery, categoryFilter]);

  const {
    data: announcements = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['announcements', mosqueId],
    queryFn: () => publicInfoApi.list(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const errorMessage = isError
    ? extractErrorMessage(error, 'Gagal memuat daftar pengumuman masjid.')
    : null;

  const categoryOptions = useMemo(
    () => buildAnnouncementCategoryOptions(announcements),
    [announcements],
  );

  const stats = useMemo(
    () => computePublicInfoStats(announcements),
    [announcements],
  );

  const filteredAnnouncements = useMemo(
    () =>
      filterAndSortAnnouncements(announcements, {
        searchQuery: debouncedSearchQuery,
        categoryFilter,
      }),
    [announcements, debouncedSearchQuery, categoryFilter],
  );

  const { paginatedItems, totalItems, totalPages, safePage } = useMemo(
    () => paginateAnnouncements(filteredAnnouncements, page, PUBLIC_INFO_PAGE_SIZE),
    [filteredAnnouncements, page],
  );

  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['announcements', mosqueId] }),
      queryClient.invalidateQueries({
        queryKey: ['mosque-dashboard', mosqueId],
      }),
      queryClient.invalidateQueries({
        queryKey: ['public-announcements', mosqueId],
      }),
    ]);
  }, [queryClient, mosqueId]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  return {
    mosqueId,
    defaultAuthor,
    isLoading,
    errorMessage,
    stats,
    categoryOptions,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    page: safePage,
    pageSize: PUBLIC_INFO_PAGE_SIZE,
    totalItems,
    totalPages,
    paginatedItems,
    setPage,
    refresh,
    retry,
    createOpen,
    openCreate: () => setCreateOpen(true),
    closeCreate: () => setCreateOpen(false),
    editTarget,
    openEdit: (item: Announcement) => setEditTarget(item),
    closeEdit: () => setEditTarget(null),
    deleteTarget,
    openDelete: (item: Announcement) => setDeleteTarget(item),
    closeDelete: () => setDeleteTarget(null),
  };
}
