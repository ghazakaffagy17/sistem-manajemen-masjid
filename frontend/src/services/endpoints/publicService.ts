import { axiosClient } from '@/services/api/axiosClient';
import { mapActivity } from '@/services/endpoints/activityService';
import { mapAnnouncement } from '@/services/endpoints/announcementService';
import { mapMosque } from '@/services/endpoints/mosqueService';
import { mapSchedule } from '@/services/endpoints/scheduleService';
import { mapStudySession } from '@/services/endpoints/studySessionService';
import type {
  Activity,
  Announcement,
  ApiEnvelope,
  Mosque,
  PrayerSchedule,
  StudySession,
} from '@/types';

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
};

