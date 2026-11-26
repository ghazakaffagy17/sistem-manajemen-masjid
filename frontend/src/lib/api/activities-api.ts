import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope } from '@/types';
import type { Activity, ActivityPayload } from '@/lib/types/activities';
import {
  parseActivityTimeRange,
  resolveActivityStatusByTime,
  toBool,
} from '@/utils/formatters';

export type { Activity, ActivityPayload };

export function mapActivity(raw: Record<string, unknown>): Activity {
  const rawTimeLabel = String(
    raw.time_label ?? raw.time ?? raw.time_start ?? '18:30 WIB',
  );
  const rawTimeStart = raw.time_start ? String(raw.time_start) : undefined;
  const rawTimeEnd = raw.time_end ? String(raw.time_end) : undefined;

  const parsed = parseActivityTimeRange(rawTimeLabel, rawTimeStart, rawTimeEnd);
  const rawDate = raw.date ? String(raw.date) : null;
  const status = resolveActivityStatusByTime(
    rawTimeLabel,
    String(raw.status ?? 'terencana'),
    rawTimeStart,
    rawTimeEnd,
    new Date(),
    rawDate,
  );

  return {
    id: String(raw.id ?? ''),
    mosque_id: String(raw.mosque_id ?? ''),
    title: String(raw.title ?? ''),
    category: String(raw.category ?? 'Kajian Rutin'),
    date: String(raw.date ?? new Date().toISOString()),
    time: parsed.timeLabel,
    time_start: parsed.timeStart,
    time_end: parsed.timeEnd ?? undefined,
    time_label: parsed.timeLabel,
    location: String(raw.location ?? 'Ruang Utama Masjid'),
    speaker: String(raw.speaker ?? '-'),
    description: String(raw.description ?? ''),
    target_audience: String(raw.target_audience ?? 'Umum'),
    is_public: toBool(raw.is_public, true),
    auto_announce: toBool(raw.auto_announce, true),
    status,
    mosque_name: raw.mosque_name ? String(raw.mosque_name) : undefined,
    is_registered:
      raw.is_registered !== undefined ? toBool(raw.is_registered, false) : undefined,
  };
}

export const activitiesApi = {
  async list(mosqueId: string): Promise<Activity[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/mosques/${mosqueId}/activities`,
    );
    return (res.data.data ?? []).map(mapActivity);
  },

  async create(mosqueId: string, payload: ActivityPayload): Promise<Activity> {
    const parsed = parseActivityTimeRange(payload.time);
    const status =
      payload.status === 'dibatalkan'
        ? 'dibatalkan'
        : resolveActivityStatusByTime(
            parsed.timeLabel,
            payload.status,
            parsed.timeStart,
            parsed.timeEnd,
            new Date(),
            payload.date,
          );

    const res = await axiosClient.post<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/activities`,
      {
        ...payload,
        mosque_id: mosqueId,
        time: parsed.timeLabel,
        time_label: parsed.timeLabel,
        time_start: parsed.timeStart,
        time_end: parsed.timeEnd,
        auto_announce: payload.auto_announce ?? true,
        status,
      },
    );
    return mapActivity(res.data.data);
  },

  async update(
    mosqueId: string,
    activityId: string,
    payload: ActivityPayload,
  ): Promise<Activity> {
    const parsed = parseActivityTimeRange(payload.time);
    const status =
      payload.status === 'dibatalkan'
        ? 'dibatalkan'
        : resolveActivityStatusByTime(
            parsed.timeLabel,
            payload.status,
            parsed.timeStart,
            parsed.timeEnd,
            new Date(),
            payload.date,
          );

    const res = await axiosClient.put<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/activities/${activityId}`,
      {
        ...payload,
        mosque_id: mosqueId,
        time: parsed.timeLabel,
        time_label: parsed.timeLabel,
        time_start: parsed.timeStart,
        time_end: parsed.timeEnd,
        auto_announce: payload.auto_announce ?? true,
        status,
      },
    );
    return mapActivity(res.data.data);
  },

  async remove(mosqueId: string, activityId: string): Promise<void> {
    await axiosClient.delete(`/mosques/${mosqueId}/activities/${activityId}`);
  },

  async registerJemaah(mosqueId: string, activityId: string): Promise<void> {
    await axiosClient.post(`/mosques/${mosqueId}/activities/${activityId}/register`);
  },

  async unregisterJemaah(mosqueId: string, activityId: string): Promise<void> {
    await axiosClient.delete(`/mosques/${mosqueId}/activities/${activityId}/register`);
  },
};

export const activityService = activitiesApi;
