import {
  PUBLIC_INFO_CUSTOM_CATEGORY_VALUE,
  type PublicInfoFormInput,
} from '@/lib/schemas/public-info.schema';
import type {
  Announcement,
  PublicInfoFilterState,
  PublicInfoStatsSummary,
} from '@/lib/types/public-info';
import { ANNOUNCEMENT_CATEGORIES } from '@/utils/formatters';

export const PUBLIC_INFO_PAGE_SIZE = 10;

export { PUBLIC_INFO_CUSTOM_CATEGORY_VALUE };

export function isPredefinedAnnouncementCategory(category: string): boolean {
  return (ANNOUNCEMENT_CATEGORIES as readonly string[]).includes(category);
}

export function isAutoScheduledAnnouncement(
  item: Pick<Announcement, 'title' | 'category'>,
): boolean {
  return (
    item.title.includes('[Pengingat Kajian') || item.category === 'Kajian Rutin'
  );
}

export function buildAnnouncementCategoryOptions(
  announcements: readonly Announcement[],
): string[] {
  const set = new Set<string>(ANNOUNCEMENT_CATEGORIES);
  for (const item of announcements) {
    if (item.category) {
      set.add(item.category);
    }
  }
  return Array.from(set);
}

export function computePublicInfoStats(
  announcements: readonly Announcement[],
): PublicInfoStatsSummary {
  let pinnedCount = 0;
  let publicCount = 0;
  let internalCount = 0;

  for (const item of announcements) {
    if (item.is_pinned) {
      pinnedCount += 1;
    }
    if (item.is_public) {
      publicCount += 1;
    } else {
      internalCount += 1;
    }
  }

  return {
    total: announcements.length,
    pinnedCount,
    publicCount,
    internalCount,
  };
}

export function filterAndSortAnnouncements(
  announcements: readonly Announcement[],
  filters: PublicInfoFilterState,
): Announcement[] {
  const q = filters.searchQuery.trim().toLowerCase();

  return [...announcements]
    .sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned))
    .filter((item) => {
      const matchCategory =
        filters.categoryFilter === 'all' ||
        item.category === filters.categoryFilter;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
}

export interface PaginatedAnnouncementsResult {
  paginatedItems: Announcement[];
  totalItems: number;
  totalPages: number;
  safePage: number;
}

export function paginateAnnouncements(
  items: readonly Announcement[],
  page: number,
  pageSize: number = PUBLIC_INFO_PAGE_SIZE,
): PaginatedAnnouncementsResult {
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

export function createDefaultPublicInfoFormValues(
  defaultAuthor = 'Takmir Masjid',
): PublicInfoFormInput {
  return {
    title: '',
    category: ANNOUNCEMENT_CATEGORIES[0],
    isCustomCategory: false,
    customCategory: '',
    author: defaultAuthor || 'Takmir Masjid',
    content: '',
    isPinned: false,
    isPublic: true,
  };
}

export function announcementToFormValues(
  item: Announcement,
): PublicInfoFormInput {
  const isPredefined = isPredefinedAnnouncementCategory(item.category);

  return {
    title: item.title,
    category: isPredefined ? item.category : PUBLIC_INFO_CUSTOM_CATEGORY_VALUE,
    isCustomCategory: !isPredefined,
    customCategory: isPredefined ? '' : item.category,
    author: item.author,
    content: item.content,
    isPinned: item.is_pinned,
    isPublic: item.is_public,
  };
}
