import type {
  OfficerType,
  PrayerSchedule,
  PrayerTime,
  ScheduleStatus,
} from '@/types';

export type { OfficerType, PrayerSchedule, PrayerTime, ScheduleStatus };

export type SchedulePrayerFilter = 'all' | PrayerTime;
export type ScheduleOfficerFilter = 'all' | OfficerType;

export interface SchedulePayload {
  officer_name: string;
  officer_type: OfficerType;
  prayer_time: PrayerTime;
  schedule_date: string;
  time_start?: string | null;
  notes?: string | null;
  status: ScheduleStatus;
}

export interface ScheduleFilterState {
  searchQuery: string;
  prayerFilter: SchedulePrayerFilter;
  officerFilter: ScheduleOfficerFilter;
}

export interface ScheduleStatsSummary {
  total: number;
  imamCount: number;
  muazinCount: number;
  activeCount: number;
}
