import type { FinanceRecord, FinanceSummary, FinanceType } from '@/types';

export type { FinanceRecord, FinanceSummary, FinanceType };

export type FinanceTab = 'cash' | 'infaq' | 'inventory';

export type FinancePeriodFilter =
  | 'all'
  | 'today'
  | 'last7days'
  | 'thisMonth'
  | 'thisYear'
  | 'custom';

export interface CreateFinancePayload {
  type: FinanceType;
  category: string;
  amount: number;
  date: string;
  description: string;
  recorded_by: string;
  receipt_number?: string;
}

export interface FinanceFilterState {
  searchQuery: string;
  typeFilter: 'all' | FinanceType;
  periodFilter: FinancePeriodFilter;
  customStartDate: string;
  customEndDate: string;
}

export interface FinancePdfPreview {
  blob: Blob;
  title: string;
  filename: string;
}

export interface FinancePaginationResult {
  items: FinanceRecord[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
