import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope, SystemModule } from '@/types';
import { enrichSystemModule } from '@/utils/moduleCatalog';

export const moduleService = {
  async list(): Promise<SystemModule[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>('/modules');
    return (res.data.data ?? []).map(enrichSystemModule);
  },

  async getById(moduleId: string): Promise<SystemModule> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>>>(
      `/modules/${moduleId}`,
    );
    return enrichSystemModule(res.data.data);
  },
};

