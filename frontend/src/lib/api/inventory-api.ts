import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope } from '@/types';
import type {
  InventoryCondition,
  InventoryFilterParams,
  InventoryItem,
  InventoryReport,
  InventoryReportStatus,
  InventorySummary,
  SaveInventoryReportPayload,
} from '@/lib/types/inventory';
import { toNumber } from '@/utils/formatters';

export type {
  InventoryCondition,
  InventoryFilterParams,
  InventoryItem,
  InventoryReport,
  InventoryReportStatus,
  InventorySummary,
  SaveInventoryReportPayload,
};

function normalizeInventoryCondition(value: unknown): InventoryCondition {
  const normalized = String(value ?? 'baik').trim().toLowerCase();
  if (normalized === 'rusak_ringan') return 'rusak_ringan';
  if (normalized === 'rusak_berat') return 'rusak_berat';
  return 'baik';
}

function normalizeInventoryStatus(value: unknown): InventoryReportStatus {
  return String(value ?? 'FINAL').trim().toUpperCase() === 'DRAFT' ? 'DRAFT' : 'FINAL';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function mapInventoryItem(raw: Record<string, unknown>): InventoryItem {
  return {
    id: String(raw.id ?? ''),
    report_id: String(raw.report_id ?? ''),
    item_name: String(raw.item_name ?? ''),
    quantity: String(raw.quantity ?? '1'),
    condition_status: normalizeInventoryCondition(raw.condition_status),
    notes: raw.notes ? String(raw.notes) : null,
    sort_order: toNumber(raw.sort_order, 1),
  };
}

export function mapInventoryReport(raw: Record<string, unknown>): InventoryReport {
  const rawItems = Array.isArray(raw.items) ? raw.items.filter(isRecord) : [];
  return {
    id: String(raw.id ?? ''),
    mosque_id: String(raw.mosque_id ?? ''),
    mosque_name: raw.mosque_name ? String(raw.mosque_name) : undefined,
    takmir_leader: raw.takmir_leader ? String(raw.takmir_leader) : undefined,
    location: String(raw.location ?? ''),
    inspection_date: String(raw.inspection_date ?? new Date().toISOString()),
    status: normalizeInventoryStatus(raw.status),
    inspector_name: raw.inspector_name ? String(raw.inspector_name) : null,
    notes: raw.notes ? String(raw.notes) : null,
    created_at: String(raw.created_at ?? ''),
    updated_at: String(raw.updated_at ?? ''),
    item_count: toNumber(raw.item_count, rawItems.length),
    total_quantity: toNumber(raw.total_quantity, 0),
    count_baik: toNumber(raw.count_baik, 0),
    count_rusak_ringan: toNumber(raw.count_rusak_ringan, 0),
    count_rusak_berat: toNumber(raw.count_rusak_berat, 0),
    items: rawItems.map(mapInventoryItem),
  };
}

export const inventoryApi = {
  async list(mosqueId: string, params?: InventoryFilterParams): Promise<InventoryReport[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/mosques/${mosqueId}/inventory`,
      { params },
    );
    return (res.data.data ?? []).map(mapInventoryReport);
  },

  async getSummary(mosqueId: string): Promise<InventorySummary> {
    const res = await axiosClient.get<ApiEnvelope<InventorySummary>>(
      `/mosques/${mosqueId}/inventory/summary`,
    );
    return (
      res.data.data ?? {
        total_items: 0,
        total_recorded_rows: 0,
        total_quantity: 0,
        count_baik: 0,
        count_rusak_ringan: 0,
        count_rusak_berat: 0,
        locations: [],
      }
    );
  },

  async getDetail(mosqueId: string, reportId: string): Promise<InventoryReport> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/inventory/${reportId}`,
    );
    return mapInventoryReport(res.data.data ?? {});
  },

  async create(mosqueId: string, payload: SaveInventoryReportPayload): Promise<InventoryReport> {
    const res = await axiosClient.post<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/inventory`,
      payload,
    );
    return mapInventoryReport(res.data.data ?? {});
  },

  async update(
    mosqueId: string,
    reportId: string,
    payload: Partial<SaveInventoryReportPayload>,
  ): Promise<InventoryReport> {
    const res = await axiosClient.put<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/inventory/${reportId}`,
      payload,
    );
    return mapInventoryReport(res.data.data ?? {});
  },

  async remove(mosqueId: string, reportId: string): Promise<void> {
    await axiosClient.delete(`/mosques/${mosqueId}/inventory/${reportId}`);
  },
};

export const inventoryService = inventoryApi;
