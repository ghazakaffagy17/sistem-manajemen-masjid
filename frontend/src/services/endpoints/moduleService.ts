import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope, SystemModule } from '@/types';
import { enrichSystemModule } from '@/utils/moduleCatalog';

export type ModuleRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface MosqueModuleRequest {
  id: string;
  mosque_id: string;
  mosque_name?: string;
  mosque_city?: string;
  requested_by?: string | null;
  requested_by_name: string;
  module_name: string;
  category: string;
  description: string;
  status: ModuleRequestStatus;
  admin_note?: string | null;
  created_module_id?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface CreateModuleRequestPayload {
  module_name: string;
  category: string;
  description: string;
  mosque_id?: string;
}

export interface ReviewModuleRequestPayload {
  action: 'APPROVE' | 'REJECT';
  module_name?: string;
  module_code?: string;
  category?: string;
  description?: string;
  admin_note?: string;
}

export interface CreateSystemModulePayload {
  name: string;
  code?: string;
  category: string;
  description: string;
  icon_name?: string;
}

export interface ModuleRequestListResponse {
  items: MosqueModuleRequest[];
  pending_count: number;
}

export const moduleService = {
  async list(): Promise<SystemModule[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>('/modules');
    return (res.data.data ?? []).map(enrichSystemModule);
  },

  async getById(moduleId: string): Promise<SystemModule> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>>>(`/modules/${moduleId}`);
    return enrichSystemModule(res.data.data ?? {});
  },

  async createModule(payload: CreateSystemModulePayload): Promise<SystemModule> {
    const res = await axiosClient.post<ApiEnvelope<Record<string, unknown>>>('/modules', payload);
    return enrichSystemModule(res.data.data ?? {});
  },

  async listRequests(status?: ModuleRequestStatus): Promise<ModuleRequestListResponse> {
    const res = await axiosClient.get<ApiEnvelope<ModuleRequestListResponse>>('/modules/requests', {
      params: status ? { status } : undefined,
    });
    return res.data.data ?? { items: [], pending_count: 0 };
  },

  async createRequest(payload: CreateModuleRequestPayload): Promise<MosqueModuleRequest> {
    const res = await axiosClient.post<ApiEnvelope<MosqueModuleRequest>>('/modules/requests', payload);
    return res.data.data;
  },

  async reviewRequest(
    requestId: string,
    payload: ReviewModuleRequestPayload
  ): Promise<{ request: MosqueModuleRequest; created_module: SystemModule | null }> {
    const res = await axiosClient.post<
      ApiEnvelope<{ request: MosqueModuleRequest; created_module: SystemModule | null }>
    >(`/modules/requests/${requestId}/review`, payload);
    return res.data.data;
  },
};
