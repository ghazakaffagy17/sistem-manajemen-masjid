import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope } from '@/types';
import type {
  OfficerType,
  PrayerSchedule,
  PrayerTime,
  SchedulePayload,
  ScheduleStatus,
} from '@/lib/types/schedules';

export type { PrayerSchedule, SchedulePayload };

const VALID_PRAYERS: readonly PrayerTime[] = [
  'subuh',
  'zuhur',
  'asar',
  'magrib',
  'isya',
];

const VALID_STATUSES: readonly ScheduleStatus[] = [
  'terjadwal',
  'selesai',
  'diganti',
  'dibatalkan',
];

function isPrayerTime(value: string): value is PrayerTime {
  return (VALID_PRAYERS as readonly string[]).includes(value);
}

function isScheduleStatus(value: string): value is ScheduleStatus {
  return (VALID_STATUSES as readonly string[]).includes(value);
}

export function mapSchedule(raw: Record<string, unknown>): PrayerSchedule {
  const officerRaw = String(raw.officer_type ?? 'imam').toLowerCase();
  const officer_type: OfficerType = officerRaw === 'muazin' ? 'muazin' : 'imam';

  const prayerRaw = String(raw.prayer_time ?? 'subuh').toLowerCase();
  const prayer_time: PrayerTime = isPrayerTime(prayerRaw) ? prayerRaw : 'subuh';

  const statusRaw = String(raw.status ?? 'terjadwal').toLowerCase();
  const status: ScheduleStatus = isScheduleStatus(statusRaw)
    ? statusRaw
    : 'terjadwal';

  return {
    id: String(raw.id ?? ''),
    mosque_id: String(raw.mosque_id ?? ''),
    officer_name: String(raw.officer_name ?? ''),
    officer_type,
    prayer_time,
    schedule_date: String(
      raw.schedule_date ?? new Date().toISOString().split('T')[0],
    ),
    time_start: raw.time_start ? String(raw.time_start) : null,
    notes: raw.notes ? String(raw.notes) : null,
    status,
    created_at: String(raw.created_at ?? new Date().toISOString()),
    mosque_name: raw.mosque_name ? String(raw.mosque_name) : undefined,
  };
}

export const schedulesApi = {
  async list(mosqueId: string): Promise<PrayerSchedule[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/mosques/${mosqueId}/schedules`,
    );
    return (res.data.data ?? []).map(mapSchedule);
  },

  async create(
    mosqueId: string,
    payload: SchedulePayload,
  ): Promise<PrayerSchedule> {
    const res = await axiosClient.post<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/schedules`,
      { ...payload, mosque_id: mosqueId },
    );
    return mapSchedule(res.data.data);
  },

  async update(
    mosqueId: string,
    scheduleId: string,
    payload: SchedulePayload,
  ): Promise<PrayerSchedule> {
    const res = await axiosClient.put<ApiEnvelope<Record<string, unknown>>>(
      `/mosques/${mosqueId}/schedules/${scheduleId}`,
      { ...payload, mosque_id: mosqueId },
    );
    return mapSchedule(res.data.data);
  },

  async remove(mosqueId: string, scheduleId: string): Promise<void> {
    await axiosClient.delete(`/mosques/${mosqueId}/schedules/${scheduleId}`);
  },
};

export const scheduleService = schedulesApi;
