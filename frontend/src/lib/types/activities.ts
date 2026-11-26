import type { Activity, ActivityStatus } from '@/types';

export type { Activity, ActivityStatus };

export type ActivityStatusFilter = 'all' | ActivityStatus;

export interface ActivityPayload {
  mosque_id?: string;
  title: string;
  category: string;
  date: string;
  time: string;
  location: string;
  speaker: string;
  description: string;
  target_audience: string;
  is_public: boolean;
  auto_announce?: boolean;
  status: ActivityStatus;
}

export interface ActivityFilterState {
  searchQuery: string;
  categoryFilter: string;
  statusFilter: ActivityStatusFilter;
}

export interface ActivityStatsSummary {
  counts: Record<ActivityStatusFilter, number>;
  autoAnnounceKajianCount: number;
}
