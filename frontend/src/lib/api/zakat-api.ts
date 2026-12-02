import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope } from '@/types';
import type {
  AsnafCategory,
  CreateZakatPayload,
  UpdateZakatPayload,
  ZakatDistributionStatus,
  ZakatListResponse,
  ZakatPaymentMethod,
  ZakatRecord,
  ZakatRecordKind,
  ZakatType,
} from '@/lib/types/zakat';
import { toNumber } from '@/utils/formatters';

function normalizeKind(val: unknown): ZakatRecordKind {
  return String(val ?? 'COLLECTION').toUpperCase() === 'DISTRIBUTION'
    ? 'DISTRIBUTION'
    : 'COLLECTION';
}

function normalizeType(val: unknown): ZakatType {
  const upper = String(val ?? 'FITRAH').toUpperCase();
  if (upper === 'MAL' || upper === 'FIDYAH' || upper === 'INFAQ_ZAKAT') {
    return upper;
  }
  return 'FITRAH';
}

function normalizeMethod(val: unknown): ZakatPaymentMethod {
  const upper = String(val ?? 'UANG').toUpperCase();
  if (upper === 'BERAS' || upper === 'MAKANAN' || upper === 'CAMPURAN') {
    return upper;
  }
  return 'UANG';
}

function normalizeStatus(val: unknown, kind: ZakatRecordKind): ZakatDistributionStatus {
  const upper = String(val ?? '').toUpperCase();
  if (upper === 'TERSALURKAN' || upper === 'SIAP_SALUR' || upper === 'DITERIMA') {
    return upper;
  }
  return kind === 'DISTRIBUTION' ? 'TERSALURKAN' : 'DITERIMA';
}

function normalizeAsnaf(val: unknown): AsnafCategory | null {
  if (!val) return null;
  const upper = String(val).toUpperCase();
  if (
    upper === 'FAKIR' ||
    upper === 'MISKIN' ||
    upper === 'AMIL' ||
    upper === 'MUALAF' ||
    upper === 'RIQAB' ||
    upper === 'GHARIMIN' ||
    upper === 'FISABILILLAH' ||
    upper === 'IBNU_SABIL'
  ) {
    return upper;
  }
  return null;
}

export function mapZakatRecord(raw: Record<string, unknown>): ZakatRecord {
  const kind = normalizeKind(raw.record_kind);
  return {
    id: String(raw.id ?? ''),
    mosque_id: String(raw.mosque_id ?? ''),
    record_kind: kind,
    zakat_type: normalizeType(raw.zakat_type),
    period_label: String(raw.period_label ?? 'Ramadhan 1447 H'),
    person_name: String(raw.person_name ?? ''),
    family_members: Math.max(1, toNumber(raw.family_members, 1)),
    phone: raw.phone ? String(raw.phone) : null,
    address: raw.address ? String(raw.address) : null,
    asnaf_category: normalizeAsnaf(raw.asnaf_category),
    payment_method: normalizeMethod(raw.payment_method),
    amount_idr: toNumber(raw.amount_idr, 0),
    rice_kg: toNumber(raw.rice_kg, 0),
    mal_subtype: raw.mal_subtype ? String(raw.mal_subtype) : null,
    gross_asset_idr: toNumber(raw.gross_asset_idr, 0),
    fidyah_days: Math.max(0, toNumber(raw.fidyah_days, 0)),
    officer_name: String(raw.officer_name ?? 'Amil Masjid'),
    distribution_status: normalizeStatus(raw.distribution_status, kind),
    transaction_date: String(raw.transaction_date ?? new Date().toISOString().slice(0, 10)),
    notes: raw.notes ? String(raw.notes) : null,
    created_by: raw.created_by ? String(raw.created_by) : null,
    created_at: String(raw.created_at ?? new Date().toISOString()),
  };
}

export const zakatApi = {
  async list(mosqueId: string, periodLabel?: string): Promise<ZakatListResponse> {
    const res = await axiosClient.get<
      ApiEnvelope<{ items?: Record<string, unknown>[]; periods?: string[] }>
    >(`/mosques/${mosqueId}/zakat`, {
      params: periodLabel && periodLabel !== 'ALL' ? { period_label: periodLabel } : undefined,
    });

    const data = res.data.data ?? {};
    const items = Array.isArray(data.items) ? data.items.map(mapZakatRecord) : [];
    const periods = Array.isArray(data.periods) ? data.periods.filter(Boolean) : [];
    return { items, periods };
  },

  async create(mosqueId: string, payload: CreateZakatPayload): Promise<ZakatRecord> {
    const res = await axiosClient.post<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/zakat`,
      payload,
    );
    return mapZakatRecord(res.data.data ?? {});
  },

  async update(
    mosqueId: string,
    recordId: string,
    payload: UpdateZakatPayload,
  ): Promise<ZakatRecord> {
    const res = await axiosClient.put<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/zakat/${recordId}`,
      payload,
    );
    return mapZakatRecord(res.data.data ?? {});
  },

  async remove(mosqueId: string, recordId: string): Promise<void> {
    await axiosClient.delete(`/mosques/${mosqueId}/zakat/${recordId}`);
  },
};

