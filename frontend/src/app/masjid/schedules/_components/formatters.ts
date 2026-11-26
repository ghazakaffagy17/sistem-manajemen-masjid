import type { ScheduleFormInput } from '@/lib/schemas/schedules.schema';
import type {
  OfficerType,
  PrayerSchedule,
  PrayerTime,
  ScheduleFilterState,
  ScheduleStatsSummary,
  ScheduleStatus,
} from '@/lib/types/schedules';
import {
  PRAYER_TIME_LABELS,
  SCHEDULE_STATUS_LABELS,
  toInputDateValue,
} from '@/utils/formatters';

export const SCHEDULE_PAGE_SIZE = 10;

export function getPrayerTimeLabel(prayerTime: PrayerTime | string): string {
  return PRAYER_TIME_LABELS[prayerTime] ?? prayerTime;
}

export function getOfficerTypeLabel(officerType: OfficerType | string): string {
  return officerType === 'muazin' ? 'Muazin' : 'Imam';
}

export function getScheduleStatusLabel(status: ScheduleStatus | string): string {
  return SCHEDULE_STATUS_LABELS[status] ?? status;
}

export function computeScheduleStats(
  schedules: readonly PrayerSchedule[],
): ScheduleStatsSummary {
  let imamCount = 0;
  let muazinCount = 0;
  let activeCount = 0;

  for (const item of schedules) {
    if (item.officer_type === 'muazin') {
      muazinCount += 1;
    } else {
      imamCount += 1;
    }
    if (item.status === 'terjadwal') {
      activeCount += 1;
    }
  }

  return {
    total: schedules.length,
    imamCount,
    muazinCount,
    activeCount,
  };
}

export function filterSchedules(
  schedules: readonly PrayerSchedule[],
  filters: ScheduleFilterState,
): PrayerSchedule[] {
  const q = filters.searchQuery.trim().toLowerCase();

  return schedules.filter((item) => {
    const matchPrayer =
      filters.prayerFilter === 'all' ||
      item.prayer_time === filters.prayerFilter;
    const matchOfficer =
      filters.officerFilter === 'all' ||
      item.officer_type === filters.officerFilter;
    const matchSearch =
      !q ||
      item.officer_name.toLowerCase().includes(q) ||
      (item.notes ?? '').toLowerCase().includes(q);

    return matchPrayer && matchOfficer && matchSearch;
  });
}

export interface PaginatedSchedulesResult {
  paginatedItems: PrayerSchedule[];
  totalItems: number;
  totalPages: number;
  safePage: number;
}

export function paginateSchedules(
  items: readonly PrayerSchedule[],
  page: number,
  pageSize: number = SCHEDULE_PAGE_SIZE,
): PaginatedSchedulesResult {
  const safeSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * safeSize;

  return {
    paginatedItems: items.slice(startIndex, startIndex + safeSize),
    totalItems,
    totalPages,
    safePage,
  };
}

export function createDefaultScheduleFormValues(
  now: Date = new Date(),
): ScheduleFormInput {
  return {
    officerName: '',
    officerType: 'imam',
    prayerTime: 'subuh',
    scheduleDate: toInputDateValue(now),
    timeStart: '04:30',
    status: 'terjadwal',
    notes: '',
  };
}

export function scheduleToFormValues(item: PrayerSchedule): ScheduleFormInput {
  return {
    officerName: item.officer_name,
    officerType: item.officer_type,
    prayerTime: item.prayer_time,
    scheduleDate: toInputDateValue(item.schedule_date),
    timeStart: item.time_start ?? '',
    status: item.status,
    notes: item.notes ?? '',
  };
}
