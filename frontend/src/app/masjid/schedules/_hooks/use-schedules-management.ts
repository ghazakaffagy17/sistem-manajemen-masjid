import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { schedulesApi } from '@/lib/api/schedules-api';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type {
  PrayerSchedule,
  ScheduleOfficerFilter,
  SchedulePrayerFilter,
} from '@/lib/types/schedules';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import {
  SCHEDULE_PAGE_SIZE,
  computeScheduleStats,
  filterSchedules,
  paginateSchedules,
} from '../_components/formatters';

export function useSchedulesManagement() {
  const user = useAuthStore((s) => s.user);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const queryClient = useQueryClient();

  const mosqueId =
    user?.role === 'ADMIN_MASJID'
      ? user.mosque_id || selectedMosqueId
      : selectedMosqueId;

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [prayerFilter, setPrayerFilter] = useState<SchedulePrayerFilter>('all');
  const [officerFilter, setOfficerFilter] =
    useState<ScheduleOfficerFilter>('all');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<PrayerSchedule | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PrayerSchedule | null>(null);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearchQuery, prayerFilter, officerFilter]);

  const {
    data: schedules = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['schedules', mosqueId],
    queryFn: () => schedulesApi.list(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const errorMessage = isError
    ? extractErrorMessage(error, 'Gagal memuat jadwal imam dan muazin.')
    : null;

  const stats = useMemo(() => computeScheduleStats(schedules), [schedules]);

  const filteredSchedules = useMemo(
    () =>
      filterSchedules(schedules, {
        searchQuery: debouncedSearchQuery,
        prayerFilter,
        officerFilter,
      }),
    [schedules, debouncedSearchQuery, prayerFilter, officerFilter],
  );

  const { paginatedItems, totalItems, totalPages, safePage } = useMemo(
    () => paginateSchedules(filteredSchedules, page, SCHEDULE_PAGE_SIZE),
    [filteredSchedules, page],
  );

  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['schedules', mosqueId] }),
      queryClient.invalidateQueries({
        queryKey: ['mosque-dashboard', mosqueId],
      }),
    ]);
  }, [queryClient, mosqueId]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  return {
    mosqueId,
    isLoading,
    errorMessage,
    stats,
    searchQuery,
    setSearchQuery,
    prayerFilter,
    setPrayerFilter,
    officerFilter,
    setOfficerFilter,
    page: safePage,
    pageSize: SCHEDULE_PAGE_SIZE,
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
    openEdit: (item: PrayerSchedule) => setEditTarget(item),
    closeEdit: () => setEditTarget(null),
    deleteTarget,
    openDelete: (item: PrayerSchedule) => setDeleteTarget(item),
    closeDelete: () => setDeleteTarget(null),
  };
}
