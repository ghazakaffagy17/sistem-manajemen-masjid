import { axiosClient } from '@/services/api/axiosClient';
import { mapFinance } from '@/lib/api/finances-api';
import { mapZakatRecord } from '@/lib/api/zakat-api';
import type { ZakatRecord, ZakatType } from '@/lib/types/zakat';
import { mapActivity } from '@/services/endpoints/activityService';
import { mapAnnouncement } from '@/services/endpoints/announcementService';
import { mapMosque } from '@/services/endpoints/mosqueService';
import { mapSchedule } from '@/services/endpoints/scheduleService';
import { mapStudySession } from '@/services/endpoints/studySessionService';
import type {
  Activity,
  Announcement,
  ApiEnvelope,
  FinanceRecord,
  Mosque,
  PrayerSchedule,
  StudySession,
} from '@/types';

export interface AutoInfaqPayload {
  donor_name: string;
  category: string;
  payment_method: string;
  amount: number;
  description: string;
}

export interface AutoZakatPayload {
  person_name: string;
  zakat_type: ZakatType;
  family_members: number;
  payment_channel: string;
  amount_idr: number;
  description: string;
  phone?: string | null;
  period_label?: string;
}

export interface AutoZakatResponse {
  zakat_record: ZakatRecord | null;
  finance_record: FinanceRecord | null;
  receipt_number: string;
}

export const publicService = {
  async getMosques(): Promise<Mosque[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>('/public/mosques');
    return (res.data.data ?? []).map(mapMosque);
  },

  async getMosqueDetail(mosqueId: string): Promise<Mosque> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>>>(
      `/public/mosques/${mosqueId}`,
    );
    return mapMosque(res.data.data);
  },

  async getActivities(mosqueId: string): Promise<Activity[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/public/mosques/${mosqueId}/activities`,
    );
    return (res.data.data ?? []).map(mapActivity);
  },

  async getAnnouncements(mosqueId: string): Promise<Announcement[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/public/mosques/${mosqueId}/announcements`,
    );
    return (res.data.data ?? []).map(mapAnnouncement);
  },

  async getSchedules(mosqueId: string): Promise<PrayerSchedule[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/public/mosques/${mosqueId}/schedules`,
    );
    return (res.data.data ?? []).map(mapSchedule);
  },

  async getStudySessions(mosqueId: string): Promise<StudySession[]> {
    const res = await axiosClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/public/mosques/${mosqueId}/study-sessions`,
    );
    return (res.data.data ?? []).map(mapStudySession);
  },

  async submitAutoInfaq(mosqueId: string, payload: AutoInfaqPayload): Promise<FinanceRecord> {
    const res = await axiosClient.post<ApiEnvelope<Record<string, unknown>>>(
      `/public/mosques/${mosqueId}/auto-donations/infaq`,
      payload,
    );
    return mapFinance(res.data.data ?? {});
  },

  async submitAutoZakat(mosqueId: string, payload: AutoZakatPayload): Promise<AutoZakatResponse> {
    const res = await axiosClient.post<
      ApiEnvelope<{
        zakat_record?: Record<string, unknown>;
        finance_record?: Record<string, unknown>;
        receipt_number?: string;
      }>
    >(`/public/mosques/${mosqueId}/auto-donations/zakat`, payload);

    const raw = res.data.data ?? {};
    return {
      zakat_record: raw.zakat_record ? mapZakatRecord(raw.zakat_record) : null,
      finance_record: raw.finance_record ? mapFinance(raw.finance_record) : null,
      receipt_number: String(raw.receipt_number ?? ''),
    };
  },
};
