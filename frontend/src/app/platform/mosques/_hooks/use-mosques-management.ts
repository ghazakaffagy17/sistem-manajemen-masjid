import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { mosquesApi } from '@/lib/api/mosques-api';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type {
  Mosque,
  MosqueRegistrationRequest,
  MosqueTab,
  RegistrationStatusFilter,
} from '@/lib/types/mosques';
import { extractErrorMessage } from '@/services/api/axiosClient';
import {
  computeMosqueStats,
  filterMosques,
  filterRegistrationRequests,
  getPendingRegistrationRequests,
  paginateItems,
} from '@/app/platform/mosques/_components/formatters';

const DEFAULT_PAGE_SIZE = 10;

export function useMosquesManagement() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const tabParam = searchParams.get('tab');
  const activeTab: MosqueTab = tabParam === 'requests' ? 'requests' : 'mosques';

  const [searchQuery, setSearchQuery] = useState('');
  const [reqSearchQuery, setReqSearchQuery] = useState('');
  const [reqStatusFilter, setReqStatusFilter] = useState<RegistrationStatusFilter>('all');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Mosque | null>(null);
  const [detailTarget, setDetailTarget] = useState<Mosque | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Mosque | null>(null);
  const [detailRequestTarget, setDetailRequestTarget] =
    useState<MosqueRegistrationRequest | null>(null);
  const [approveTarget, setApproveTarget] = useState<MosqueRegistrationRequest | null>(null);
  const [rejectTarget, setRejectTarget] = useState<MosqueRegistrationRequest | null>(null);

  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const debouncedReqSearchQuery = useDebouncedValue(reqSearchQuery, 300);

  const setActiveTab = useCallback(
    (nextTab: MosqueTab) => {
      const nextParams = new URLSearchParams(searchParams);
      if (nextTab === 'mosques') {
        nextParams.delete('tab');
      } else {
        nextParams.set('tab', nextTab);
      }
      setSearchParams(nextParams, { replace: true });
      setPage(1);
    },
    [searchParams, setSearchParams],
  );

  useEffect(() => {
    setPage(1);
  }, [activeTab, debouncedSearchQuery, debouncedReqSearchQuery, reqStatusFilter]);

  const mosquesQuery = useQuery({
    queryKey: ['mosques', 'ADMIN_PLATFORM'],
    queryFn: () => mosquesApi.list(),
  });

  const requestsQuery = useQuery({
    queryKey: ['mosque-registration-requests'],
    queryFn: () => mosquesApi.getRegistrationRequests(),
    refetchInterval: 15_000,
  });

  const mosques = useMemo(() => mosquesQuery.data ?? [], [mosquesQuery.data]);
  const registrationRequests = useMemo(() => requestsQuery.data ?? [], [requestsQuery.data]);

  const stats = useMemo(
    () => computeMosqueStats(mosques, registrationRequests),
    [mosques, registrationRequests],
  );

  const pendingRequests = useMemo(
    () => getPendingRegistrationRequests(registrationRequests),
    [registrationRequests],
  );

  const filteredMosques = useMemo(
    () => filterMosques(mosques, debouncedSearchQuery),
    [mosques, debouncedSearchQuery],
  );

  const filteredRequests = useMemo(
    () =>
      filterRegistrationRequests(
        registrationRequests,
        debouncedReqSearchQuery,
        reqStatusFilter,
      ),
    [registrationRequests, debouncedReqSearchQuery, reqStatusFilter],
  );

  const mosquesPagination = useMemo(
    () => paginateItems(filteredMosques, page, DEFAULT_PAGE_SIZE),
    [filteredMosques, page],
  );

  const requestsPagination = useMemo(
    () => paginateItems(filteredRequests, page, DEFAULT_PAGE_SIZE),
    [filteredRequests, page],
  );

  const activePagination = activeTab === 'mosques' ? mosquesPagination : requestsPagination;

  const errorMessage = mosquesQuery.isError
    ? extractErrorMessage(mosquesQuery.error, 'Gagal memuat data entitas masjid.')
    : null;

  const requestsErrorMessage = requestsQuery.isError
    ? extractErrorMessage(requestsQuery.error, 'Gagal memuat permohonan pendaftaran masjid.')
    : null;

  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['mosques'] }),
      queryClient.invalidateQueries({ queryKey: ['mosque-registration-requests'] }),
      queryClient.invalidateQueries({ queryKey: ['platform-dashboard'] }),
    ]);
  }, [queryClient]);

  const retryMosques = useCallback(() => {
    void mosquesQuery.refetch();
  }, [mosquesQuery]);

  const retryRequests = useCallback(() => {
    void requestsQuery.refetch();
  }, [requestsQuery]);

  const handleApproveFromDetail = useCallback((req: MosqueRegistrationRequest) => {
    setDetailRequestTarget(null);
    setApproveTarget(req);
  }, []);

  const handleRejectFromDetail = useCallback((req: MosqueRegistrationRequest) => {
    setDetailRequestTarget(null);
    setRejectTarget(req);
  }, []);

  return {
    activeTab,
    setActiveTab,
    mosques,
    registrationRequests,
    pendingRequests,
    stats,
    isLoading: mosquesQuery.isLoading,
    isLoadingRequests: requestsQuery.isLoading,
    errorMessage,
    requestsErrorMessage,
    searchQuery,
    setSearchQuery,
    reqSearchQuery,
    setReqSearchQuery,
    reqStatusFilter,
    setReqStatusFilter,
    paginatedMosques: mosquesPagination.items,
    paginatedRequests: requestsPagination.items,
    page: activePagination.page,
    pageSize: activePagination.pageSize,
    totalItems: activePagination.totalItems,
    totalPages: activePagination.totalPages,
    setPage,
    refresh,
    retryMosques,
    retryRequests,
    createOpen,
    setCreateOpen,
    editTarget,
    setEditTarget,
    detailTarget,
    setDetailTarget,
    deleteTarget,
    setDeleteTarget,
    detailRequestTarget,
    setDetailRequestTarget,
    approveTarget,
    setApproveTarget,
    rejectTarget,
    setRejectTarget,
    handleApproveFromDetail,
    handleRejectFromDetail,
  };
}

