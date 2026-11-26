import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope, AppNotification, NotificationType } from '@/types';
import { toBool, toNumber } from '@/utils/formatters';

export function mapNotification(raw: Record<string, unknown>): AppNotification {
  const typeVal = String(raw.type ?? 'general');
  const validTypes: NotificationType[] = [
    'announcement',
    'activity',
    'study_session',
    'prayer_schedule',
    'general',
  ];
  const type = validTypes.includes(typeVal as NotificationType)
    ? (typeVal as NotificationType)
    : 'general';

  return {
    id: toNumber(raw.id, 0),
    user_id: String(raw.user_id ?? ''),
    mosque_id: String(raw.mosque_id ?? ''),
    mosque_name: String(raw.mosque_name ?? ''),
    type,
    title: String(raw.title ?? ''),
    message: String(raw.message ?? ''),
    ref_id: raw.ref_id ? String(raw.ref_id) : null,
    is_read: toBool(raw.is_read, false),
    created_at: String(raw.created_at ?? new Date().toISOString()),
    read_at: raw.read_at ? String(raw.read_at) : null,
  };
}

export const notificationService = {
  async list(): Promise<{ notifications: AppNotification[]; unread_count: number }> {
    const res = await axiosClient.get<
      ApiEnvelope<
        | { notifications?: Record<string, unknown>[]; unread_count?: number }
        | Record<string, unknown>[]
      >
    >('/notifications');

    const payload = res.data.data;
    const rawList = Array.isArray(payload) ? payload : payload?.notifications ?? [];
    const notifications = rawList.map(mapNotification);
    const unread_count =
      !Array.isArray(payload) && payload?.unread_count !== undefined
        ? toNumber(payload.unread_count, 0)
        : notifications.filter((n) => !n.is_read).length;

    return { notifications, unread_count };
  },

  async getUnreadCount(): Promise<number> {
    const res = await axiosClient.get<ApiEnvelope<{ unread_count?: number } | number>>(
      '/notifications/unread-count',
    );
    const data = res.data.data;
    if (typeof data === 'number') return data;
    return toNumber(data?.unread_count, 0);
  },

  async markAsRead(id: number): Promise<void> {
    await axiosClient.put(`/notifications/${id}/read`);
  },

  async markAllRead(): Promise<void> {
    await axiosClient.put('/notifications/read-all');
  },
};

