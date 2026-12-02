import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { zakatApi } from '@/lib/api/zakat-api';
import { useDebouncedValue } from '@/lib/hooks/use-debounced-value';
import type {
  ZakatActiveTab,
  ZakatRecord,
  ZakatRecordKind,
} from '@/lib/types/zakat';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { mosqueService } from '@/services/endpoints/mosqueService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { generateZakatReportPdf } from '@/utils/pdfGenerator';
import {
  DEFAULT_PERIOD_LABEL,
  computeZakatSummary,
  filterZakatRecords,
} from '../_components/formatters';

const DEFAULT_PAGE_SIZE = 10;

export interface ZakatPdfPreview {
  title: string;
  subtitle: string;
  blob: Blob;
  filename: string;
}

export function useZakatManagement() {
  const user = useAuthStore((s) => s.user);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();

  const mosqueId =
    user?.role === 'ADMIN_MASJID'
      ? user.mosque_id || selectedMosqueId
      : selectedMosqueId || user?.mosque_id || '';

  const defaultOfficerName = user?.name ?? 'Amil Masjid';

  const [activeTab, setActiveTab] = useState<ZakatActiveTab>('overview');
  const [periodFilter, setPeriodFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [page, setPage] = useState(1);

  // Dialog states
  const [createKind, setCreateKind] = useState<ZakatRecordKind | null>(null);
  const [editTarget, setEditTarget] = useState<ZakatRecord | null>(null);
  const [detailTarget, setDetailTarget] = useState<ZakatRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ZakatRecord | null>(null);
  const [pdfPreview, setPdfPreview] = useState<ZakatPdfPreview | null>(null);

  const zakatQuery = useQuery({
    queryKey: ['mosque-zakat', mosqueId],
    queryFn: () => zakatApi.list(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const mosqueQuery = useQuery({
    queryKey: ['mosque-detail', mosqueId],
    queryFn: () => mosqueService.getById(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const records = useMemo(() => zakatQuery.data?.items ?? [], [zakatQuery.data?.items]);

  const availablePeriods = useMemo(() => {
    const unique = new Set<string>([DEFAULT_PERIOD_LABEL]);
    for (const p of zakatQuery.data?.periods ?? []) {
      if (p) unique.add(p);
    }
    for (const rec of records) {
      if (rec.period_label) unique.add(rec.period_label);
    }
    return Array.from(unique);
  }, [zakatQuery.data?.periods, records]);

  const summary = useMemo(
    () => computeZakatSummary(records, periodFilter),
    [records, periodFilter],
  );

  const filteredRecords = useMemo(
    () =>
      filterZakatRecords(records, {
        activeTab,
        periodFilter,
        searchQuery: debouncedSearch,
      }),
    [records, activeTab, periodFilter, debouncedSearch],
  );

  useEffect(() => {
    setPage(1);
  }, [activeTab, periodFilter, debouncedSearch]);

  const totalItems = filteredRecords.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / DEFAULT_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedRecords = useMemo(() => {
    const start = (safePage - 1) * DEFAULT_PAGE_SIZE;
    return filteredRecords.slice(start, start + DEFAULT_PAGE_SIZE);
  }, [filteredRecords, safePage]);

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['mosque-zakat', mosqueId] });
  }, [queryClient, mosqueId]);

  const openPdfPreview = useCallback(() => {
    try {
      const scopedRecords =
        periodFilter === 'ALL'
          ? records
          : records.filter((r) => r.period_label === periodFilter);
      const doc = generateZakatReportPdf(
        scopedRecords,
        summary,
        mosqueQuery.data ?? null,
        { periodLabel: periodFilter },
      );
      const blob = doc.output('blob');
      const safePeriod =
        periodFilter === 'ALL'
          ? 'semua-periode'
          : periodFilter.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      setPdfPreview({
        title: 'Laporan Pengelolaan Zakat Masjid',
        subtitle: `${mosqueQuery.data?.name || 'Masjid'} • Periode: ${
          periodFilter === 'ALL' ? 'Semua Periode' : periodFilter
        }`,
        blob,
        filename: `laporan-zakat-${safePeriod}.pdf`,
      });
    } catch (error) {
      pushToast(`Gagal membuat laporan PDF zakat: ${extractErrorMessage(error)}`, 'error');
    }
  }, [records, summary, mosqueQuery.data, periodFilter, pushToast]);

  return {
    mosqueId,
    mosque: mosqueQuery.data ?? null,
    defaultOfficerName,
    activeTab,
    setActiveTab,
    periodFilter,
    setPeriodFilter,
    availablePeriods,
    searchQuery,
    setSearchQuery,
    page: safePage,
    totalPages,
    totalItems,
    pageSize: DEFAULT_PAGE_SIZE,
    setPage,
    summary,
    paginatedRecords,
    isLoading: zakatQuery.isLoading,
    errorMessage: zakatQuery.isError ? extractErrorMessage(zakatQuery.error) : null,
    refresh,
    createKind,
    setCreateKind,
    editTarget,
    setEditTarget,
    detailTarget,
    setDetailTarget,
    deleteTarget,
    setDeleteTarget,
    pdfPreview,
    setPdfPreview,
    openPdfPreview,
  };
}
