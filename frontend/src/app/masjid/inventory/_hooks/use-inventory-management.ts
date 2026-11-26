import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '@/lib/api/inventory-api';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type {
  InventoryCondition,
  InventoryPdfPreview,
  InventoryReport,
  InventoryReportStatus,
} from '@/lib/types/inventory';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { mosqueService } from '@/services/endpoints/mosqueService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import type { Mosque } from '@/types';
import { generateInventoryReportPdf } from '@/utils/pdfGenerator';
import {
  buildCombinedInventoryPdfFilename,
  buildInventoryPdfFilename,
  buildLocationOptions,
  filterInventoryReports,
  paginateInventoryReports,
} from '../_components/formatters';

const DEFAULT_PAGE_SIZE = 10;

export interface UseInventoryManagementOptions {
  mosqueId?: string;
  mosque?: Mosque | null;
}

export function useInventoryManagement(options: UseInventoryManagementOptions = {}) {
  const user = useAuthStore((s) => s.user);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();

  const fallbackMosqueId =
    user?.role === 'ADMIN_MASJID'
      ? user.mosque_id || selectedMosqueId
      : selectedMosqueId;

  const mosqueId = options.mosqueId ?? fallbackMosqueId;
  const defaultInspectorName = user?.name ?? 'Petugas Sarpras';

  const shouldFetchMosque = options.mosque === undefined && Boolean(mosqueId);
  const { data: fetchedMosque } = useQuery({
    queryKey: ['mosque-detail', mosqueId],
    queryFn: () => mosqueService.getById(mosqueId),
    enabled: shouldFetchMosque,
  });

  const mosque: Mosque | null =
    options.mosque !== undefined ? options.mosque : (fetchedMosque ?? null);

  const mosqueDisplayName = mosque?.name ?? user?.mosque_name ?? 'Masjid';

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [locationFilter, setLocationFilter] = useState('all');
  const [conditionFilter, setConditionFilter] = useState<'all' | InventoryCondition>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | InventoryReportStatus>('all');
  const [page, setPage] = useState(1);

  // Dialog targets
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<InventoryReport | null>(null);
  const [detailTarget, setDetailTarget] = useState<InventoryReport | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InventoryReport | null>(null);
  const [pdfPreviewTarget, setPdfPreviewTarget] = useState<InventoryPdfPreview | null>(null);

  const {
    data: reports = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['inventory-reports', mosqueId],
    queryFn: () => inventoryApi.list(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const { data: summary } = useQuery({
    queryKey: ['inventory-summary', mosqueId],
    queryFn: () => inventoryApi.getSummary(mosqueId),
    enabled: Boolean(mosqueId),
  });

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, locationFilter, conditionFilter, statusFilter, mosqueId]);

  const errorMessage = useMemo(
    () => (isError ? extractErrorMessage(error, 'Gagal memuat laporan inventaris.') : null),
    [isError, error],
  );

  const locationOptions = useMemo(
    () => buildLocationOptions(reports, summary?.locations),
    [reports, summary?.locations],
  );

  const filteredReports = useMemo(
    () =>
      filterInventoryReports(reports, {
        searchQuery: debouncedSearch,
        locationFilter,
        conditionFilter,
        statusFilter,
      }),
    [reports, debouncedSearch, locationFilter, conditionFilter, statusFilter],
  );

  const pagination = useMemo(
    () => paginateInventoryReports(filteredReports, page, DEFAULT_PAGE_SIZE),
    [filteredReports, page],
  );

  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['inventory-reports', mosqueId] }),
      queryClient.invalidateQueries({ queryKey: ['inventory-summary', mosqueId] }),
    ]);
  }, [queryClient, mosqueId]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const openSinglePdfPreview = useCallback(
    (report: InventoryReport) => {
      try {
        const doc = generateInventoryReportPdf(report, mosque);
        const blob = doc.output('blob');
        const filename = buildInventoryPdfFilename(
          mosque?.name,
          report.inspection_date,
          report.location,
        );
        setPdfPreviewTarget({
          blob,
          title: `Laporan Inventaris — ${report.location}`,
          filename,
        });
      } catch (err: unknown) {
        pushToast(
          extractErrorMessage(err, 'Gagal membuat pratinjau PDF inventaris.'),
          'error',
        );
      }
    },
    [mosque, pushToast],
  );

  const openCombinedPdfPreview = useCallback(() => {
    if (filteredReports.length === 0) {
      pushToast('Tidak ada data laporan inventaris untuk diekspor.', 'error');
      return;
    }
    try {
      const doc = generateInventoryReportPdf(filteredReports[0], mosque, {
        combinedReports: filteredReports,
      });
      const blob = doc.output('blob');
      const filename = buildCombinedInventoryPdfFilename(mosque?.name);
      setPdfPreviewTarget({
        blob,
        title: `Rekap Gabungan Seluruh Inventaris (${filteredReports.length} Lokasi)`,
        filename,
      });
    } catch (err: unknown) {
      pushToast(
        extractErrorMessage(err, 'Gagal membuat pratinjau rekap inventaris.'),
        'error',
      );
    }
  }, [filteredReports, mosque, pushToast]);

  const closePdfPreview = useCallback(() => {
    setPdfPreviewTarget(null);
  }, []);

  return {
    mosqueId,
    mosque,
    mosqueDisplayName,
    defaultInspectorName,
    reports,
    filteredReports,
    paginatedReports: pagination.items,
    summary,
    locationOptions,
    isLoading,
    errorMessage,
    searchQuery,
    setSearchQuery,
    locationFilter,
    setLocationFilter,
    conditionFilter,
    setConditionFilter,
    statusFilter,
    setStatusFilter,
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
    pdfPreviewTarget,
    openSinglePdfPreview,
    openCombinedPdfPreview,
    closePdfPreview,
    refresh,
    retry,
  };
}
