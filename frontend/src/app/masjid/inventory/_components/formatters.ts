import type {
  InventoryCondition,
  InventoryFilterState,
  InventoryFormItemState,
  InventoryItem,
  InventoryPaginationResult,
  InventoryReport,
  InventoryReportStatus,
} from '@/lib/types/inventory';
import { toInputDateValue } from '@/utils/formatters';

export const COMMON_INVENTORY_LOCATIONS = [
  'Masjid lantai 1',
  'Masjid lantai 2',
  'Kantor takmir',
  'Kamar mandi putra',
  'Kamar mandi putri',
  'Tempat wudhu ikhwan',
  'Tempat wudhu akhwat',
  'Gudang atas',
  'Gudang bawah',
  'Halaman depan masjid',
  'Penitipan barang & sandal',
  'Ruang audio & sound',
] as const;

export function isPredefinedInventoryLocation(location: string): boolean {
  return COMMON_INVENTORY_LOCATIONS.some((predefined) => predefined === location);
}

export function buildLocationOptions(
  reports: InventoryReport[],
  summaryLocations?: string[],
): string[] {
  const set = new Set<string>(COMMON_INVENTORY_LOCATIONS);
  for (const location of summaryLocations ?? []) {
    if (location) set.add(location);
  }
  for (const report of reports) {
    if (report.location) set.add(report.location);
  }
  return Array.from(set);
}

export function filterInventoryReports(
  reports: InventoryReport[],
  filters: InventoryFilterState,
): InventoryReport[] {
  const query = filters.searchQuery.trim().toLowerCase();

  return reports.filter((report) => {
    const matchLocation =
      filters.locationFilter === 'all' || report.location === filters.locationFilter;
    const matchStatus =
      filters.statusFilter === 'all' || report.status === filters.statusFilter;
    const matchCondition =
      filters.conditionFilter === 'all' ||
      (filters.conditionFilter === 'baik' && report.count_baik > 0) ||
      (filters.conditionFilter === 'rusak_ringan' && report.count_rusak_ringan > 0) ||
      (filters.conditionFilter === 'rusak_berat' && report.count_rusak_berat > 0);

    const matchSearch =
      !query ||
      report.location.toLowerCase().includes(query) ||
      Boolean(report.inspector_name && report.inspector_name.toLowerCase().includes(query)) ||
      Boolean(report.notes && report.notes.toLowerCase().includes(query)) ||
      Boolean(report.items && report.items.some((item) => item.item_name.toLowerCase().includes(query)));

    return matchLocation && matchStatus && matchCondition && matchSearch;
  });
}

export function filterInventoryDetailItems(
  items: InventoryItem[] | undefined,
  conditionFilter: 'all' | InventoryCondition,
): InventoryItem[] {
  const list = items ?? [];
  if (conditionFilter === 'all') return list;
  return list.filter((item) => item.condition_status === conditionFilter);
}

function sanitizeFilenameSegment(value: string, fallback: string): string {
  const trimmed = value.trim();
  return (trimmed || fallback).replace(/\s+/g, '_');
}

export function buildInventoryPdfFilename(
  mosqueName: string | undefined,
  inspectionDate: string,
  location: string,
): string {
  const safeMosque = sanitizeFilenameSegment(mosqueName ?? '', 'Masjid');
  const safeDate = toInputDateValue(inspectionDate);
  const safeLocation = sanitizeFilenameSegment(location, 'Lokasi');
  return `Inventaris_${safeMosque}_${safeDate}_${safeLocation}.pdf`;
}

export function buildCombinedInventoryPdfFilename(
  mosqueName: string | undefined,
  referenceDate: string | Date | null = null,
): string {
  const safeMosque = sanitizeFilenameSegment(mosqueName ?? '', 'Masjid');
  const safeDate = toInputDateValue(referenceDate);
  return `Rekap_Inventaris_${safeMosque}_${safeDate}.pdf`;
}

export function paginateInventoryReports(
  reports: InventoryReport[],
  page: number,
  pageSize: number,
): InventoryPaginationResult {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = reports.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * safePageSize;

  return {
    items: reports.slice(startIndex, startIndex + safePageSize),
    page: safePage,
    pageSize: safePageSize,
    totalItems,
    totalPages,
  };
}

export function getConditionLabel(condition: InventoryCondition): string {
  if (condition === 'baik') return 'Baik';
  if (condition === 'rusak_ringan') return 'Rusak Ringan';
  return 'Rusak Berat';
}

export function getConditionTone(
  condition: InventoryCondition,
): 'success' | 'warning' | 'danger' {
  if (condition === 'baik') return 'success';
  if (condition === 'rusak_ringan') return 'warning';
  return 'danger';
}

export function getReportStatusLabel(
  status: InventoryReportStatus,
  variant: 'table' | 'detail' = 'table',
): string {
  if (status === 'FINAL') {
    return variant === 'detail' ? 'Laporan Final' : 'Resmi (Final)';
  }
  return 'Draft';
}

export function getReportStatusTone(status: InventoryReportStatus): 'success' | 'warning' {
  return status === 'FINAL' ? 'success' : 'warning';
}

export function createEmptyInventoryItem(): InventoryFormItemState {
  return {
    item_name: '',
    quantity: '1',
    condition_status: 'baik',
    notes: '',
  };
}

export function createDefaultInventoryItems(count = 3): InventoryFormItemState[] {
  return Array.from({ length: Math.max(1, count) }, () => createEmptyInventoryItem());
}
