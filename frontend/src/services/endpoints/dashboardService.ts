import { axiosClient } from '@/services/api/axiosClient';
import { mapActivity } from '@/services/endpoints/activityService';
import { mapAnnouncement } from '@/services/endpoints/announcementService';
import { mapMosque } from '@/services/endpoints/mosqueService';
import { mapLoginHistory } from '@/services/endpoints/userService';
import type {
  ApiEnvelope,
  MosqueDashboardStats,
  PlatformDashboardStats,
  PlatformPerformanceReport,
} from '@/types';
import { toNumber } from '@/utils/formatters';

export const dashboardService = {
  async getPlatformDashboard(): Promise<PlatformDashboardStats> {
    const res = await axiosClient.get<
      ApiEnvelope<{
        stats?: Record<string, unknown>;
        recent_mosques?: Record<string, unknown>[];
        recent_logins?: Record<string, unknown>[];
      }>
    >('/dashboard/platform');

    const d = res.data.data ?? {};
    const stats = (d.stats ?? d) as Record<string, unknown>;

    return {
      total_mosques: toNumber(stats.total_mosques, 0),
      active_mosques: toNumber(stats.active_mosques, 0),
      pending_mosques: toNumber(stats.pending_mosques, 0),
      total_users: toNumber(stats.total_users, 0),
      total_jemaah: toNumber(stats.total_jemaah ?? stats.total_jamaah, 0),
      total_activities: toNumber(stats.total_activities, 0),
      total_announcements: toNumber(stats.total_announcements, 0),
      recent_mosques: (d.recent_mosques ?? []).map(mapMosque),
      recent_logins: (d.recent_logins ?? []).map(mapLoginHistory),
    };
  },

  async getMosqueDashboard(mosqueId: string): Promise<MosqueDashboardStats> {
    const res = await axiosClient.get<
      ApiEnvelope<{
        stats?: Record<string, unknown>;
        upcoming_activities?: Record<string, unknown>[];
        recent_announcements?: Record<string, unknown>[];
      }>
    >(`/dashboard/mosque/${mosqueId}`);

    const d = res.data.data ?? {};
    const stats = (d.stats ?? d) as Record<string, unknown>;

    return {
      total_activities: toNumber(stats.total_activities, 0),
      upcoming_activities_count: toNumber(stats.upcoming_activities, 0),
      total_announcements: toNumber(stats.total_announcements, 0),
      total_income: toNumber(stats.total_income, 0),
      total_expense: toNumber(stats.total_expense, 0),
      balance: toNumber(stats.balance, 0),
      follower_count: toNumber(stats.follower_count, 0),
      total_schedules_today: toNumber(stats.total_schedules_today, 0),
      total_study_sessions: toNumber(stats.total_study_sessions, 0),
      upcoming_activities: (d.upcoming_activities ?? []).map(mapActivity),
      recent_announcements: (d.recent_announcements ?? []).map(mapAnnouncement),
    };
  },

  async getPlatformPerformance(): Promise<PlatformPerformanceReport> {
    const res = await axiosClient.get<ApiEnvelope<PlatformPerformanceReport>>(
      '/dashboard/platform/performance',
    );
    return res.data.data;
  },

  async pingHealth(): Promise<{ status: string; rttMs: number; uptimeSeconds: number }> {
    const start = performance.now();
    const res = await axiosClient.get<{ status?: string; uptime_seconds?: number }>('/health');
    const rttMs = Number(Math.max(0, performance.now() - start).toFixed(1));
    return {
      status: res.data?.status || 'OK',
      rttMs,
      uptimeSeconds: Number(res.data?.uptime_seconds || 0),
    };
  },
};

