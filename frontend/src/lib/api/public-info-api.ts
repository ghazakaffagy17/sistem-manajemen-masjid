import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope } from '@/types';
import type { Announcement, AnnouncementPayload } from '@/lib/types/public-info';
import { toBool } from '@/utils/formatters';

export type { Announcement, AnnouncementPayload };

export function mapAnnouncement(raw: Record<string, unknown>): Announcement {
  return {
    id: String(raw.id ?? ''),
    mosque_id: String(raw.mosque_id ?? ''),
    title: String(raw.title ?? ''),
    content: String(raw.content ?? ''),
    date: String(raw.created_at ?? raw.date ?? new Date().toISOString()),
    author: String(raw.author ?? 'Takmir'),
    is_pinned: toBool(raw.is_pinned, false),
    is_public: toBool(raw.is_public, true),
    category: String(raw.category ?? 'Informasi Umum'),
    mosque_name: raw.mosque_name ? String(raw.mosque_name) : undefined,
  };
}

export const publicInfoApi = {
  async list(mosqueId: string): Promise<Announcement[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/mosques/${mosqueId}/announcements`,
    );
    return (res.data.data ?? []).map(mapAnnouncement);
  },

  async create(
    mosqueId: string,
    payload: AnnouncementPayload,
  ): Promise<Announcement> {
    const res = await axiosClient.post<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/announcements`,
      { ...payload, mosque_id: mosqueId },
    );
    return mapAnnouncement(res.data.data);
  },

  async update(
    mosqueId: string,
    announcementId: string,
    payload: AnnouncementPayload,
  ): Promise<Announcement> {
    const res = await axiosClient.put<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/announcements/${announcementId}`,
      { ...payload, mosque_id: mosqueId },
    );
    return mapAnnouncement(res.data.data);
  },

  async remove(mosqueId: string, announcementId: string): Promise<void> {
    await axiosClient.delete(
      `/mosques/${mosqueId}/announcements/${announcementId}`,
    );
  },
};

export const announcementService = publicInfoApi;
