import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { financesApi } from '@/lib/api/finances-api';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type {
  FinancePdfPreview,
  FinancePeriodFilter,
  FinanceRecord,
  FinanceTab,
  FinanceType,
} from '@/lib/types/finances';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { mosqueService } from '@/services/endpoints/mosqueService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import {
  generateCashExpenseReportPdf,
  generateCashIncomeReportPdf,
  generateCombinedFinanceReportPdf,
} from '@/utils/pdfGenerator';
import {
  buildFinancePdfFilename,
  computeFinanceStats,
  filterFinanceByPeriod,
  filterFinanceRecords,
  getFinancePeriodLabel,
  paginateFinanceRecords,
  parseFinanceTab,
} from '../_components/formatters';

const DEFAULT_PAGE_SIZE = 10;

export function useFinancesManagement() {
  const user = useAuthStore((s) => s.user);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const mosqueId =
    user?.role === 'ADMIN_MASJID'
      ? user.mosque_id || selectedMosqueId
      : selectedMosqueId;

  const defaultRecordedBy = user?.name ?? 'Bendahara Masjid';

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [typeFilter, setTypeFilter] = useState<'all' | FinanceType>('all');
  const [periodFilter, setPeriodFilter] = useState<FinancePeriodFilter>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [page, setPage] = useState(1);

  // Dialog & Viewer Targets
  const [createOpen, setCreateOpen] = useState(false);
  const [createInitialType, setCreateInitialType] = useState<FinanceType>('income');
  const [deleteTarget, setDeleteTarget] = useState<FinanceRecord | null>(null);
  const [pdfPreviewTarget, setPdfPreviewTarget] = useState<FinancePdfPreview | null>(null);

  // Queries
  const { data: mosque } = useQuery({
    queryKey: ['mosque-detail', mosqueId],
    queryFn: () => mosqueService.getById(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const { data: mosqueModules = [] } = useQuery({
    queryKey: ['mosque-modules', mosqueId],
    queryFn: () => mosqueService.getModules(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const isInventoryEnabled = useMemo(() => {
    if (user?.role === 'ADMIN_PLATFORM') return true;
    const invMod = mosqueModules.find((mod) => mod.code?.toUpperCase() === 'INVENTORY');
    return invMod ? invMod.is_enabled : true;
  }, [user, mosqueModules]);

  const activeTab = useMemo(
    () => parseFinanceTab(searchParams.get('tab'), isInventoryEnabled),
    [searchParams, isInventoryEnabled],
  );

  const setActiveTab = useCallback(
    (nextTab: FinanceTab) => {
      const resolvedTab: FinanceTab =
        nextTab === 'infaq'
          ? 'infaq'
          : nextTab === 'inventory' && isInventoryEnabled
            ? 'inventory'
            : 'cash';
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('tab', resolvedTab);
          return next;
        },
        { replace: true },
      );
    },
    [isInventoryEnabled, setSearchParams],
  );

  const {
    data: records = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['finances', mosqueId],
    queryFn: () => financesApi.list(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const { data: globalSummary } = useQuery({
    queryKey: ['finance-summary', mosqueId],
    queryFn: () => financesApi.getSummary(mosqueId),
    enabled: Boolean(mosqueId),
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, typeFilter, periodFilter, customStartDate, customEndDate, mosqueId]);

  const errorMessage = useMemo(
    () => (isError ? extractErrorMessage(error, 'Gagal memuat catatan transaksi kas.') : null),
    [isError, error],
  );

  const periodFiltered = useMemo(
    () => filterFinanceByPeriod(records, periodFilter, customStartDate, customEndDate),
    [records, periodFilter, customStartDate, customEndDate],
  );

  const filteredRecords = useMemo(
    () => filterFinanceRecords(periodFiltered, debouncedSearch, typeFilter),
    [periodFiltered, debouncedSearch, typeFilter],
  );

  const activeStats = useMemo(
    () => computeFinanceStats(periodFiltered, periodFilter, globalSummary),
    [periodFiltered, periodFilter, globalSummary],
  );

  const currentPeriodLabel = useMemo(
    () => getFinancePeriodLabel(periodFilter, customStartDate, customEndDate),
    [periodFilter, customStartDate, customEndDate],
  );

  const pagination = useMemo(
    () => paginateFinanceRecords(filteredRecords, page, DEFAULT_PAGE_SIZE),
    [filteredRecords, page],
  );

  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['finances', mosqueId] }),
      queryClient.invalidateQueries({ queryKey: ['finance-summary', mosqueId] }),
      queryClient.invalidateQueries({ queryKey: ['mosque-dashboard', mosqueId] }),
    ]);
  }, [queryClient, mosqueId]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const openCreateModal = useCallback((initialType: FinanceType = 'income') => {
    setCreateInitialType(initialType);
    setCreateOpen(true);
  }, []);

  const closeCreateModal = useCallback(() => {
    setCreateOpen(false);
  }, []);

  const openIncomePdfPreview = useCallback(() => {
    try {
      const doc = generateCashIncomeReportPdf(periodFiltered, mosque ?? null, currentPeriodLabel);
      setPdfPreviewTarget({
        blob: doc.output('blob'),
        title: `Rekapitulasi Kas Masuk (${currentPeriodLabel})`,
        filename: buildFinancePdfFilename('income', mosque?.name),
      });
    } catch (err: unknown) {
      pushToast(extractErrorMessage(err, 'Gagal membuat file PDF kas masuk.'), 'error');
    }
  }, [periodFiltered, mosque, currentPeriodLabel, pushToast]);

  const openExpensePdfPreview = useCallback(() => {
    try {
      const doc = generateCashExpenseReportPdf(periodFiltered, mosque ?? null, currentPeriodLabel);
      setPdfPreviewTarget({
        blob: doc.output('blob'),
        title: `Rekapitulasi Kas Keluar (${currentPeriodLabel})`,
        filename: buildFinancePdfFilename('expense', mosque?.name),
      });
    } catch (err: unknown) {
      pushToast(extractErrorMessage(err, 'Gagal membuat file PDF kas keluar.'), 'error');
    }
  }, [periodFiltered, mosque, currentPeriodLabel, pushToast]);

  const openCombinedPdfPreview = useCallback(() => {
    try {
      const incomeRecords = periodFiltered.filter((r) => r.type === 'income');
      const expenseRecords = periodFiltered.filter((r) => r.type === 'expense');
      const doc = generateCombinedFinanceReportPdf(
        incomeRecords,
        expenseRecords,
        activeStats,
        mosque ?? null,
        currentPeriodLabel,
      );
      setPdfPreviewTarget({
        blob: doc.output('blob'),
        title: `Laporan Keuangan & Buku Kas (${currentPeriodLabel})`,
        filename: buildFinancePdfFilename('combined', mosque?.name),
      });
    } catch (err: unknown) {
      pushToast(extractErrorMessage(err, 'Gagal membuat file PDF laporan keuangan.'), 'error');
    }
  }, [periodFiltered, activeStats, mosque, currentPeriodLabel, pushToast]);

  const closePdfPreview = useCallback(() => {
    setPdfPreviewTarget(null);
  }, []);

  return {
    mosqueId,
    mosque: mosque ?? null,
    defaultRecordedBy,
    isInventoryEnabled,
    activeTab,
    setActiveTab,
    records,
    paginatedRecords: pagination.items,
    activeStats,
    currentPeriodLabel,
    isLoading,
    errorMessage,
    searchQuery,
    setSearchQuery,
    typeFilter,
    setTypeFilter,
    periodFilter,
    setPeriodFilter,
    customStartDate,
    setCustomStartDate,
    customEndDate,
    setCustomEndDate,
    page: pagination.page,
    pageSize: pagination.pageSize,
    totalItems: pagination.totalItems,
    totalPages: pagination.totalPages,
    setPage,
    createOpen,
    createInitialType,
    openCreateModal,
    closeCreateModal,
    deleteTarget,
    setDeleteTarget,
    pdfPreviewTarget,
    openIncomePdfPreview,
    openExpensePdfPreview,
    openCombinedPdfPreview,
    closePdfPreview,
    refresh,
    retry,
  };
}
