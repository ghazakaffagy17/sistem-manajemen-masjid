import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope } from '@/types';
import type {
  Mosque,
  MosqueModuleConfig,
  MosqueRegistrationRequest,
} from '@/lib/types/mosques';
import { toBool, toNumber } from '@/utils/formatters';

function toNullableString(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') return value;
  return String(value);
}

function toNullableCoordinate(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function mapMosque(raw: Record<string, unknown>): Mosque {
  return {
    id: String(raw.id ?? ''),
    name: String(raw.name ?? ''),
    type: String(raw.type ?? 'Masjid Umum'),
    address: String(raw.address ?? ''),
    city: String(raw.city ?? ''),
    district: toNullableString(raw.district),
    province: String(raw.province ?? ''),
    postal_code: String(raw.postal_code ?? ''),
    phone: String(raw.phone ?? ''),
    email: String(raw.email ?? ''),
    website: String(raw.website ?? ''),
    google_maps_url: toNullableString(raw.google_maps_url),
    latitude: toNullableCoordinate(raw.latitude),
    longitude: toNullableCoordinate(raw.longitude),
    timezone: toNullableString(raw.timezone),
    takmir_leader: String(raw.takmir_leader ?? ''),
    bank_account: String(raw.bank_account ?? ''),
    bank_name: String(raw.bank_name ?? 'Bank Syariah Indonesia (BSI)'),
    qris_image: toNullableString(raw.qris_image),
    zakat_qris_image: toNullableString(raw.zakat_qris_image),
    description: String(raw.description ?? ''),
    is_active: toBool(raw.is_active, true),
    is_verified: toBool(raw.is_verified, true),
    follower_count: toNumber(raw.follower_count, 0),
    is_following: raw.is_following !== undefined ? toBool(raw.is_following, false) : undefined,
    created_at: String(raw.created_at ?? new Date().toISOString()),
  };
}

export function mapMosqueModuleConfig(
  raw: Record<string, unknown>,
  mosqueId: string,
): MosqueModuleConfig {
  return {
    mosque_id: String(raw.mosque_id ?? mosqueId),
    module_id: String(raw.module_id ?? raw.id ?? ''),
    code: String(raw.code ?? ''),
    name: String(raw.name ?? 'Modul'),
    category: String(raw.category ?? 'Core Operasional'),
    description: String(raw.description ?? ''),
    icon_name: String(raw.icon_name ?? 'widgets'),
    is_system_core: toBool(raw.is_system_core, false),
    is_enabled: toBool(raw.is_enabled, true),
    updated_at: String(raw.updated_at ?? new Date().toISOString()),
    updated_by: String(raw.updated_by ?? 'Admin'),
  };
}

export const mosquesApi = {
  async list(params?: Record<string, unknown>): Promise<Mosque[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>('/mosques', {
      params,
    });
    return (res.data.data ?? []).map(mapMosque);
  },

  async getById(mosqueId: string): Promise<Mosque> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}`,
    );
    return mapMosque(res.data.data);
  },

  async create(payload: Partial<Mosque>): Promise<Mosque> {
    const res = await axiosClient.post<ApiEnvelope<Record<string, unknown>>>('/mosques', payload);
    return mapMosque(res.data.data);
  },

  async update(mosqueId: string, payload: Partial<Mosque>): Promise<Mosque> {
    const res = await axiosClient.put<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}`,
      payload,
    );
    return mapMosque(res.data.data);
  },

  async remove(mosqueId: string): Promise<void> {
    await axiosClient.delete(`/mosques/${mosqueId}`);
  },

  async getModules(mosqueId: string): Promise<MosqueModuleConfig[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/mosques/${mosqueId}/modules`,
    );
    return (res.data.data ?? []).map((item) => mapMosqueModuleConfig(item, mosqueId));
  },

  async toggleModule(mosqueId: string, moduleId: string, is_enabled: boolean): Promise<void> {
    await axiosClient.put(`/mosques/${mosqueId}/modules/${moduleId}`, { is_enabled });
  },

  async getRegistrationRequests(): Promise<MosqueRegistrationRequest[]> {
    const res = await axiosClient.get<ApiEnvelope<MosqueRegistrationRequest[]>>(
      '/mosques/registration-requests',
    );
    return res.data.data ?? [];
  },

  async approveRegistrationRequest(requestId: string): Promise<unknown> {
    const res = await axiosClient.post<ApiEnvelope<unknown>>(
      `/mosques/registration-requests/${requestId}/approve`,
    );
    return res.data;
  },

  async rejectRegistrationRequest(requestId: string, reason?: string): Promise<unknown> {
    const res = await axiosClient.post<ApiEnvelope<unknown>>(
      `/mosques/registration-requests/${requestId}/reject`,
      { reason },
    );
    return res.data;
  },
};

export const mosqueService = mosquesApi;

