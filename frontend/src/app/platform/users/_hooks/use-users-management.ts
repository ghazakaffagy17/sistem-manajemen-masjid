import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { mosquesApi } from '@/lib/api/mosques-api';
import { usersApi } from '@/lib/api/users-api';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type {
  MosqueAccessRequest,
  User,
  UserManagementTab,
  UserRoleFilter,
} from '@/lib/types/users';
import { extractErrorMessage } from '@/services/api/axiosClient';
import {
  computeUserStats,
  filterUsers,
  paginateItems,
} from '@/app/platform/users/_components/formatters';

const DEFAULT_PAGE_SIZE = 10;

function parseActiveTab(param: string | null): UserManagementTab {
  if (param === 'requests') return 'requests';
  if (param === 'history') return 'history';
  return 'users';
}

export function useUsersManagement() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const activeTab = parseActiveTab(searchParams.get('tab'));

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRoleFilter>('all');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [approveTarget, setApproveTarget] = useState<MosqueAccessRequest | null>(null);
  const [rejectTarget, setRejectTarget] = useState<MosqueAccessRequest | null>(null);

  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);

  const setActiveTab = useCallback(
    (nextTab: UserManagementTab) => {
      const nextParams = new URLSearchParams(searchParams);
      if (nextTab === 'users') {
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
  }, [activeTab, debouncedSearchQuery, roleFilter]);

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.list(),
  });

  const accessRequestsQuery = useQuery({
    queryKey: ['access-requests'],
    queryFn: () => usersApi.getAccessRequests(),
    refetchInterval: 15_000,
  });

  const loginHistoryQuery = useQuery({
    queryKey: ['login-history'],
    queryFn: () => usersApi.getLoginHistory(50),
    enabled: activeTab === 'history',
  });

  const mosquesQuery = useQuery({
    queryKey: ['mosques', 'ADMIN_PLATFORM'],
    queryFn: () => mosquesApi.list(),
  });

  const users = useMemo(() => usersQuery.data ?? [], [usersQuery.data]);
  const accessRequests = useMemo(
    () => accessRequestsQuery.data ?? [],
    [accessRequestsQuery.data],
  );
  const loginHistory = useMemo(
    () => loginHistoryQuery.data ?? [],
    [loginHistoryQuery.data],
  );
  const mosques = useMemo(() => mosquesQuery.data ?? [], [mosquesQuery.data]);

  const stats = useMemo(
    () => computeUserStats(users, accessRequests),
    [users, accessRequests],
  );

  const filteredUsers = useMemo(
    () => filterUsers(users, debouncedSearchQuery, roleFilter),
    [users, debouncedSearchQuery, roleFilter],
  );

  const usersPagination = useMemo(
    () => paginateItems(filteredUsers, page, DEFAULT_PAGE_SIZE),
    [filteredUsers, page],
  );

  const requestsPagination = useMemo(
    () => paginateItems(accessRequests, page, DEFAULT_PAGE_SIZE),
    [accessRequests, page],
  );

  const historyPagination = useMemo(
    () => paginateItems(loginHistory, page, DEFAULT_PAGE_SIZE),
    [loginHistory, page],
  );

  const activePagination =
    activeTab === 'users'
      ? usersPagination
      : activeTab === 'requests'
        ? requestsPagination
        : historyPagination;

  const usersErrorMessage = usersQuery.isError
    ? extractErrorMessage(usersQuery.error, 'Gagal memuat daftar pengguna.')
    : null;

  const requestsErrorMessage = accessRequestsQuery.isError
    ? extractErrorMessage(accessRequestsQuery.error, 'Gagal memuat permohonan akses pengurus.')
    : null;

  const historyErrorMessage = loginHistoryQuery.isError
    ? extractErrorMessage(loginHistoryQuery.error, 'Gagal memuat riwayat login pengguna.')
    : null;

  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['users'] }),
      queryClient.invalidateQueries({ queryKey: ['access-requests'] }),
      queryClient.invalidateQueries({ queryKey: ['login-history'] }),
      queryClient.invalidateQueries({ queryKey: ['platform-dashboard'] }),
    ]);
  }, [queryClient]);

  const retryUsers = useCallback(() => {
    void usersQuery.refetch();
  }, [usersQuery]);

  const retryRequests = useCallback(() => {
    void accessRequestsQuery.refetch();
  }, [accessRequestsQuery]);

  const retryHistory = useCallback(() => {
    void loginHistoryQuery.refetch();
  }, [loginHistoryQuery]);

  return {
    activeTab,
    setActiveTab,
    users,
    accessRequests,
    loginHistory,
    mosques,
    stats,
    isLoadingUsers: usersQuery.isLoading,
    isLoadingRequests: accessRequestsQuery.isLoading,
    isLoadingHistory: loginHistoryQuery.isLoading,
    usersErrorMessage,
    requestsErrorMessage,
    historyErrorMessage,
    searchQuery,
    setSearchQuery,
    roleFilter,
    setRoleFilter,
    paginatedUsers: usersPagination.items,
    paginatedRequests: requestsPagination.items,
    paginatedHistory: historyPagination.items,
    page: activePagination.page,
    pageSize: activePagination.pageSize,
    totalItems: activePagination.totalItems,
    totalPages: activePagination.totalPages,
    setPage,
    refresh,
    retryUsers,
    retryRequests,
    retryHistory,
    createOpen,
    setCreateOpen,
    editTarget,
    setEditTarget,
    deleteTarget,
    setDeleteTarget,
    approveTarget,
    setApproveTarget,
    rejectTarget,
    setRejectTarget,
  };
}

