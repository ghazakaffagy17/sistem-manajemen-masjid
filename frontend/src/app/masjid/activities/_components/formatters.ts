import {
  ACTIVITY_CUSTOM_CATEGORY_VALUE,
  ACTIVITY_CUSTOM_FILTER_VALUE,
  type ActivityFormInput,
} from '@/lib/schemas/activities.schema';
import type {
  Activity,
  ActivityFilterState,
  ActivityStatsSummary,
  ActivityStatus,
  ActivityStatusFilter,
} from '@/lib/types/activities';
import {
  ACTIVITY_CATEGORIES,
  ACTIVITY_STATUS_LABELS,
  resolveActivityStatusByTime,
  toInputDateValue,
} from '@/utils/formatters';

export const ACTIVITY_PAGE_SIZE = 10;

export const ACTIVITY_STATUS_TABS: ReadonlyArray<{
  key: ActivityStatusFilter;
  label: string;
}> = [
  { key: 'all', label: 'Semua Status' },
  { key: 'terencana', label: 'Terencana' },
  { key: 'berlangsung', label: 'Sedang Berlangsung' },
  { key: 'selesai', label: 'Selesai' },
  { key: 'dibatalkan', label: 'Dibatalkan' },
];

export { ACTIVITY_CUSTOM_CATEGORY_VALUE, ACTIVITY_CUSTOM_FILTER_VALUE };

export function isPredefinedActivityCategory(category: string): boolean {
  return (ACTIVITY_CATEGORIES as readonly string[]).includes(category);
}

export function isAutoScheduledKajian(
  item: Pick<Activity, 'category' | 'auto_announce'>,
): boolean {
  return (
    item.auto_announce !== false &&
    item.category.toLowerCase().includes('kajian rutin')
  );
}

export function getActivityStatusLabel(status: ActivityStatus | string): string {
  return ACTIVITY_STATUS_LABELS[status] ?? status;
}

export function resolveLiveActivities(
  activities: readonly Activity[],
  now: Date = new Date(),
): Activity[] {
  return activities.map((item) => ({
    ...item,
    status: resolveActivityStatusByTime(
      item.time,
      item.status,
      item.time_start,
      item.time_end,
      now,
      item.date,
    ),
  }));
}

export function buildActivityCategoryOptions(
  activities: readonly Activity[],
): string[] {
  const set = new Set<string>(ACTIVITY_CATEGORIES);
  for (const item of activities) {
    if (item.category && item.category !== 'Remaja Masjid') {
      set.add(item.category);
    }
  }
  return Array.from(set);
}

export function computeActivityStats(
  activities: readonly Activity[],
): ActivityStatsSummary {
  const counts: Record<ActivityStatusFilter, number> = {
    all: activities.length,
    terencana: 0,
    berlangsung: 0,
    selesai: 0,
    dibatalkan: 0,
  };

  let autoAnnounceKajianCount = 0;

  for (const item of activities) {
    counts[item.status] += 1;
    if (isAutoScheduledKajian(item)) {
      autoAnnounceKajianCount += 1;
    }
  }

  return {
    counts,
    autoAnnounceKajianCount,
  };
}

export function filterActivities(
  activities: readonly Activity[],
  filters: ActivityFilterState,
): Activity[] {
  const q = filters.searchQuery.trim().toLowerCase();

  return activities.filter((item) => {
    const matchCategory =
      filters.categoryFilter === 'all'
        ? true
        : filters.categoryFilter === ACTIVITY_CUSTOM_FILTER_VALUE
          ? !isPredefinedActivityCategory(item.category)
          : item.category === filters.categoryFilter;

    const matchStatus =
      filters.statusFilter === 'all' || item.status === filters.statusFilter;

    const matchSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.speaker.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);

    return matchCategory && matchStatus && matchSearch;
  });
}

export interface PaginatedActivitiesResult {
  paginatedItems: Activity[];
  totalItems: number;
  totalPages: number;
  safePage: number;
}

export function paginateActivities(
  items: readonly Activity[],
  page: number,
  pageSize: number = ACTIVITY_PAGE_SIZE,
): PaginatedActivitiesResult {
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

export function createDefaultActivityFormValues(
  now: Date = new Date(),
): ActivityFormInput {
  const defaultDate = toInputDateValue(now);
  const defaultTime = '18:30 - 20:00 WIB';

  return {
    title: '',
    category: ACTIVITY_CATEGORIES[0],
    customCategory: '',
    isCustomCategory: false,
    date: defaultDate,
    time: defaultTime,
    location: 'Ruang Utama Masjid',
    speaker: '',
    targetAudience: 'Umum',
    status: resolveActivityStatusByTime(
      defaultTime,
      'terencana',
      null,
      null,
      now,
      defaultDate,
    ),
    isPublic: true,
    autoAnnounce: true,
    description: '',
  };
}

export function activityToFormValues(
  item: Activity,
  now: Date = new Date(),
): ActivityFormInput {
  const inputDate = toInputDateValue(item.date);
  const isPredefined = isPredefinedActivityCategory(item.category);

  return {
    title: item.title,
    category: isPredefined ? item.category : ACTIVITY_CUSTOM_CATEGORY_VALUE,
    customCategory: isPredefined ? '' : item.category,
    isCustomCategory: !isPredefined,
    date: inputDate,
    time: item.time,
    location: item.location,
    speaker: item.speaker,
    targetAudience: item.target_audience,
    status: resolveActivityStatusByTime(
      item.time,
      item.status,
      item.time_start,
      item.time_end,
      now,
      inputDate,
    ),
    isPublic: item.is_public,
    autoAnnounce: item.auto_announce !== false,
    description: item.description,
  };
}
