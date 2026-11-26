import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { activitiesApi } from '@/lib/api/activities-api';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type { Activity, ActivityStatusFilter } from '@/lib/types/activities';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { resolveActivityStatusByTime, toInputDateValue } from '@/utils/formatters';
import {
  ACTIVITY_PAGE_SIZE,
  buildActivityCategoryOptions,
  computeActivityStats,
  filterActivities,
  getActivityStatusLabel,
  paginateActivities,
  resolveLiveActivities,
} from '../_components/formatters';

export function useActivitiesManagement() {
  const user = useAuthStore((s) => s.user);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();

  const mosqueId =
    user?.role === 'ADMIN_MASJID'
      ? user.mosque_id || selectedMosqueId
      : selectedMosqueId;

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<ActivityStatusFilter>('all');
  const [page, setPage] = useState(1);
  const [nowTick, setNowTick] = useState(() => Date.now());

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Activity | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Activity | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Activity | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNowTick(Date.now());
    }, 10_000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearchQuery, categoryFilter, statusFilter]);

  const {
    data: activities = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['activities', mosqueId],
    queryFn: () => activitiesApi.list(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const errorMessage = isError
    ? extractErrorMessage(error, 'Gagal memuat daftar kegiatan masjid.')
    : null;

  const liveActivities = useMemo(
    () => resolveLiveActivities(activities, new Date(nowTick)),
    [activities, nowTick],
  );

  const categoryOptions = useMemo(
    () => buildActivityCategoryOptions(liveActivities),
    [liveActivities],
  );

  const stats = useMemo(
    () => computeActivityStats(liveActivities),
    [liveActivities],
  );

  const filteredActivities = useMemo(
    () =>
      filterActivities(liveActivities, {
        searchQuery: debouncedSearchQuery,
        categoryFilter,
        statusFilter,
      }),
    [liveActivities, debouncedSearchQuery, categoryFilter, statusFilter],
  );

  const { paginatedItems, totalItems, totalPages, safePage } = useMemo(
    () => paginateActivities(filteredActivities, page, ACTIVITY_PAGE_SIZE),
    [filteredActivities, page],
  );

  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['activities', mosqueId] }),
      queryClient.invalidateQueries({ queryKey: ['mosque-dashboard', mosqueId] }),
      queryClient.invalidateQueries({ queryKey: ['public-activities', mosqueId] }),
      queryClient.invalidateQueries({ queryKey: ['announcements', mosqueId] }),
      queryClient.invalidateQueries({
        queryKey: ['public-announcements', mosqueId],
      }),
    ]);
  }, [queryClient, mosqueId]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const handleRestore = useCallback(
    async (item: Activity) => {
      if (!mosqueId || restoringId === item.id) return;
      setRestoringId(item.id);
      try {
        const resolvedStatus = resolveActivityStatusByTime(
          item.time,
          'terencana',
          item.time_start,
          item.time_end,
          new Date(),
          item.date,
        );

        const updated = await activitiesApi.update(mosqueId, item.id, {
          title: item.title,
          category: item.category,
          date: toInputDateValue(item.date),
          time: item.time,
          location: item.location,
          speaker: item.speaker || '-',
          target_audience: item.target_audience || 'Umum',
          status: resolvedStatus,
          is_public: item.is_public,
          auto_announce: item.auto_announce !== false,
          description: item.description || '',
        });

        await refresh();
        pushToast(
          `Kegiatan "${updated.title}" berhasil dipulihkan (${getActivityStatusLabel(updated.status)}).`,
          'success',
        );
      } catch (err: unknown) {
        pushToast(
          extractErrorMessage(err, 'Gagal mengubah status kegiatan.'),
          'error',
        );
      } finally {
        setRestoringId(null);
      }
    },
    [mosqueId, restoringId, refresh, pushToast],
  );

  return {
    mosqueId,
    isLoading,
    errorMessage,
    stats,
    categoryOptions,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    page: safePage,
    pageSize: ACTIVITY_PAGE_SIZE,
    totalItems,
    totalPages,
    paginatedItems,
    setPage,
    refresh,
    retry,
    restoringId,
    handleRestore,
    createOpen,
    openCreate: () => setCreateOpen(true),
    closeCreate: () => setCreateOpen(false),
    editTarget,
    openEdit: (item: Activity) => setEditTarget(item),
    closeEdit: () => setEditTarget(null),
    cancelTarget,
    openCancel: (item: Activity) => setCancelTarget(item),
    closeCancel: () => setCancelTarget(null),
    deleteTarget,
    openDelete: (item: Activity) => setDeleteTarget(item),
    closeDelete: () => setDeleteTarget(null),
  };
}
