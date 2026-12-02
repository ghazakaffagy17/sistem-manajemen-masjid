import type {
  FinancePaginationResult,
  FinancePeriodFilter,
  FinanceRecord,
  FinanceSummary,
  FinanceTab,
  FinanceType,
} from '@/lib/types/finances';
import { formatDateID, toInputDateValue } from '@/utils/formatters';

function parseLocalDate(value: string | Date, endOfDay = false): Date | null {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    const copy = new Date(value.getTime());
    if (endOfDay) {
      copy.setHours(23, 59, 59, 999);
    } else {
      copy.setHours(0, 0, 0, 0);
    }
    return copy;
  }

  const trimmed = value.trim();
  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (ymdMatch) {
    const year = Number(ymdMatch[1]);
    const month = Number(ymdMatch[2]) - 1;
    const day = Number(ymdMatch[3]);
    return endOfDay
      ? new Date(year, month, day, 23, 59, 59, 999)
      : new Date(year, month, day, 0, 0, 0, 0);
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  if (endOfDay) {
    parsed.setHours(23, 59, 59, 999);
  } else {
    parsed.setHours(0, 0, 0, 0);
  }
  return parsed;
}

export function parseFinanceTab(
  rawTab: string | null | undefined,
  isInventoryEnabled: boolean,
): FinanceTab {
  if (rawTab === 'infaq') {
    return 'infaq';
  }
  if (rawTab === 'inventory' && isInventoryEnabled) {
    return 'inventory';
  }
  return 'cash';
}

export function isAutoRecordedFinance(record: FinanceRecord): boolean {
  const receipt = record.receipt_number.trim().toUpperCase();
  const recorder = record.recorded_by.trim().toLowerCase();
  return receipt.startsWith('AUTO-') || recorder.startsWith('otomatis');
}

export function filterInfaqSedekahRecords(records: FinanceRecord[]): FinanceRecord[] {
  return records.filter((item) => item.type === 'income');
}

export function filterFinanceByPeriod(
  records: FinanceRecord[],
  periodFilter: FinancePeriodFilter,
  customStartDate = '',
  customEndDate = '',
  referenceDate: Date = new Date(),
): FinanceRecord[] {
  if (periodFilter === 'all') {
    return records;
  }

  const today = parseLocalDate(referenceDate, false);
  if (!today) return records;

  return records.filter((item) => {
    const itemDate = parseLocalDate(item.date, false);
    if (!itemDate) return false;

    if (periodFilter === 'today') {
      return itemDate.getTime() === today.getTime();
    }

    if (periodFilter === 'last7days') {
      const past7 = new Date(today.getTime());
      past7.setDate(past7.getDate() - 7);
      return itemDate >= past7 && itemDate <= today;
    }

    if (periodFilter === 'thisMonth') {
      return (
        itemDate.getMonth() === today.getMonth() &&
        itemDate.getFullYear() === today.getFullYear()
      );
    }

    if (periodFilter === 'thisYear') {
      return itemDate.getFullYear() === today.getFullYear();
    }

    if (periodFilter === 'custom') {
      const start = customStartDate ? parseLocalDate(customStartDate, false) : null;
      const end = customEndDate ? parseLocalDate(customEndDate, true) : null;

      if (start && end) {
        return itemDate >= start && itemDate <= end;
      }
      if (start) {
        return itemDate >= start;
      }
      if (end) {
        return itemDate <= end;
      }
    }

    return true;
  });
}

export function filterFinanceRecords(
  records: FinanceRecord[],
  searchQuery: string,
  typeFilter: 'all' | FinanceType,
): FinanceRecord[] {
  const query = searchQuery.trim().toLowerCase();

  return records.filter((item) => {
    const matchType = typeFilter === 'all' || item.type === typeFilter;
    const matchSearch =
      !query ||
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.receipt_number.toLowerCase().includes(query) ||
      item.recorded_by.toLowerCase().includes(query);

    return matchType && matchSearch;
  });
}

export function computeFinanceStats(
  periodRecords: FinanceRecord[],
  periodFilter: FinancePeriodFilter,
  globalSummary?: FinanceSummary | null,
): FinanceSummary {
  if (periodFilter === 'all' && globalSummary) {
    return {
      total_income: globalSummary.total_income,
      total_expense: globalSummary.total_expense,
      balance: globalSummary.balance,
    };
  }

  let totalIncome = 0;
  let totalExpense = 0;

  for (const record of periodRecords) {
    if (record.type === 'income') {
      totalIncome += record.amount;
    } else {
      totalExpense += record.amount;
    }
  }

  return {
    total_income: totalIncome,
    total_expense: totalExpense,
    balance: totalIncome - totalExpense,
  };
}

export function getFinancePeriodLabel(
  periodFilter: FinancePeriodFilter,
  customStartDate = '',
  customEndDate = '',
  referenceDate: Date = new Date(),
): string {
  if (periodFilter === 'today') {
    return `Hari Ini (${formatDateID(referenceDate)})`;
  }
  if (periodFilter === 'last7days') {
    return '7 Hari Terakhir';
  }
  if (periodFilter === 'thisMonth') {
    return referenceDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  }
  if (periodFilter === 'thisYear') {
    return `Tahun ${referenceDate.getFullYear()}`;
  }
  if (periodFilter === 'custom') {
    if (customStartDate && customEndDate) {
      return `${formatDateID(customStartDate)} s/d ${formatDateID(customEndDate)}`;
    }
    return 'Rentang Tanggal Khusus';
  }
  return 'Semua Periode Transaksi';
}

export function paginateFinanceRecords(
  records: FinanceRecord[],
  page: number,
  pageSize: number,
): FinancePaginationResult {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = records.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * safePageSize;

  return {
    items: records.slice(startIndex, startIndex + safePageSize),
    page: safePage,
    pageSize: safePageSize,
    totalItems,
    totalPages,
  };
}

export function buildFinancePdfFilename(
  kind: 'income' | 'expense' | 'combined',
  mosqueName: string | undefined,
  referenceDate: string | Date | null = null,
): string {
  const safeMosque = (mosqueName?.trim() || 'Masjid').replace(/\s+/g, '_');
  const dateSegment = toInputDateValue(referenceDate);
  if (kind === 'income') {
    return `Kas_Masuk_${safeMosque}_${dateSegment}.pdf`;
  }
  if (kind === 'expense') {
    return `Kas_Keluar_${safeMosque}_${dateSegment}.pdf`;
  }
  return `Laporan_Keuangan_${safeMosque}_${dateSegment}.pdf`;
}
