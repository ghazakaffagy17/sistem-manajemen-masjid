import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope } from '@/types';
import type {
  CreateFinancePayload,
  FinanceRecord,
  FinanceSummary,
  FinanceType,
} from '@/lib/types/finances';
import { toNumber } from '@/utils/formatters';

export type { CreateFinancePayload, FinanceRecord, FinanceSummary, FinanceType };

export function mapFinance(raw: Record<string, unknown>): FinanceRecord {
  const typeVal = String(raw.type ?? 'income').toLowerCase();
  const type: FinanceType =
    typeVal === 'expense' || typeVal === 'pengeluaran' ? 'expense' : 'income';

  return {
    id: String(raw.id ?? ''),
    mosque_id: String(raw.mosque_id ?? ''),
    type,
    category: String(raw.category ?? 'Infaq'),
    amount: toNumber(raw.amount, 0),
    date: String(raw.date ?? new Date().toISOString()),
    description: String(raw.description ?? ''),
    recorded_by: String(raw.recorded_by ?? 'Bendahara'),
    receipt_number: String(raw.receipt_number ?? ''),
  };
}

export const financesApi = {
  async list(mosqueId: string): Promise<FinanceRecord[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/mosques/${mosqueId}/finances`,
    );
    return (res.data.data ?? []).map(mapFinance);
  },

  async getSummary(mosqueId: string): Promise<FinanceSummary> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/finances/summary`,
    );
    const data = res.data.data ?? {};
    return {
      total_income: toNumber(data.total_income, 0),
      total_expense: toNumber(data.total_expense, 0),
      balance: toNumber(data.balance, 0),
    };
  },

  async create(mosqueId: string, payload: CreateFinancePayload): Promise<FinanceRecord> {
    const res = await axiosClient.post<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/finances`,
      { ...payload, mosque_id: mosqueId },
    );
    return mapFinance(res.data.data ?? {});
  },

  async remove(mosqueId: string, financeId: string): Promise<void> {
    await axiosClient.delete(`/mosques/${mosqueId}/finances/${financeId}`);
  },
};

export const financeService = financesApi;
