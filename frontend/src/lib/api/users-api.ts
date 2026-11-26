import { axiosClient } from '@/services/api/axiosClient';
import { normalizeUser } from '@/stores/useAuthStore';
import type { ApiEnvelope } from '@/types';
import type {
  CreateUserPayload,
  LoginHistoryItem,
  MosqueAccessRequest,
  UpdateUserPayload,
  User,
  UserRole,
} from '@/lib/types/users';
import { toBool } from '@/utils/formatters';

export type { CreateUserPayload, UpdateUserPayload };

function parseOptionalUserRole(value: unknown): UserRole | undefined {
  if (typeof value !== 'string' || value.trim().length === 0) return undefined;
  const normalized = value.trim().toUpperCase();
  if (normalized === 'ADMIN_PLATFORM') return 'ADMIN_PLATFORM';
  if (normalized === 'ADMIN_MASJID') return 'ADMIN_MASJID';
  if (normalized === 'JEMAAH') return 'JEMAAH';
  return undefined;
}

export function mapLoginHistory(raw: Record<string, unknown>): LoginHistoryItem {
  const rawId = raw.id;
  const id: string | number =
    typeof rawId === 'string' || typeof rawId === 'number'
      ? rawId
      : `${String(raw.user_id ?? '')}-${String(raw.created_at ?? '')}`;

  return {
    id,
    user_id: raw.user_id ? String(raw.user_id) : undefined,
    name: String(raw.name ?? raw.user_name ?? '-'),
    email: String(raw.email ?? raw.user_email ?? '-'),
    role: parseOptionalUserRole(raw.role),
    ip_address: raw.ip_address ? String(raw.ip_address) : undefined,
    user_agent: raw.user_agent ? String(raw.user_agent) : undefined,
    success: toBool(raw.success, true),
    created_at: String(raw.created_at ?? raw.login_at ?? new Date().toISOString()),
  };
}

export const usersApi = {
  async list(params?: Record<string, unknown>): Promise<User[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>('/users', { params });
    return (res.data.data ?? []).map(normalizeUser);
  },

  async getById(userId: string): Promise<User> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>>>(`/users/${userId}`);
    return normalizeUser(res.data.data);
  },

  async create(payload: CreateUserPayload): Promise<User> {
    const res = await axiosClient.post<ApiEnvelope<Record<string, unknown>>>('/users', payload);
    return normalizeUser(res.data.data);
  },

  async update(userId: string, payload: UpdateUserPayload): Promise<User> {
    const res = await axiosClient.put<ApiEnvelope<Record<string, unknown>>>(
      `/users/${userId}`,
      payload,
    );
    return normalizeUser(res.data.data);
  },

  async remove(userId: string): Promise<void> {
    await axiosClient.delete(`/users/${userId}`);
  },

  async getLoginHistory(limit = 50): Promise<LoginHistoryItem[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      '/users/login-history',
      { params: { limit } },
    );
    return (res.data.data ?? []).map(mapLoginHistory);
  },

  async getAccessRequests(): Promise<MosqueAccessRequest[]> {
    const res = await axiosClient.get<ApiEnvelope<MosqueAccessRequest[]>>('/users/access-requests');
    return res.data.data ?? [];
  },

  async approveAccessRequest(requestId: string): Promise<void> {
    await axiosClient.post(`/users/access-requests/${requestId}/approve`);
  },

  async rejectAccessRequest(requestId: string, reason?: string): Promise<void> {
    await axiosClient.post(`/users/access-requests/${requestId}/reject`, { reason });
  },
};

export const userService = usersApi;

