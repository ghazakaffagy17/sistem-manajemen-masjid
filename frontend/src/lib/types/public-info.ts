import type { Announcement } from '@/types';

export type { Announcement };

export interface AnnouncementPayload {
  title: string;
  content: string;
  category: string;
  author?: string;
  is_pinned: boolean;
  is_public: boolean;
  date?: string;
}

export interface PublicInfoFilterState {
  searchQuery: string;
  categoryFilter: string;
}

export interface PublicInfoStatsSummary {
  total: number;
  pinnedCount: number;
  publicCount: number;
  internalCount: number;
}
