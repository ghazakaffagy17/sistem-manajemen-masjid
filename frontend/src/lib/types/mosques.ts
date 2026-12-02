import type {
  Mosque,
  MosqueModuleConfig,
  MosqueRegistrationRequest,
} from '@/types';

export type { Mosque, MosqueModuleConfig, MosqueRegistrationRequest };

export type MosqueTab = 'mosques' | 'requests';

export type RegistrationStatusFilter = 'all' | 'PENDING' | 'APPROVED' | 'REJECTED';

export interface MosqueFormValues {
  name: string;
  type: string;
  address: string;
  city: string;
  district?: string;
  province: string;
  postal_code: string;
  phone: string;
  email: string;
  website: string;
  google_maps_url?: string;
  latitude?: number | null;
  longitude?: number | null;
  timezone?: string | null;
  takmir_leader: string;
  bank_name: string;
  bank_account: string;
  qris_image: string;
  zakat_qris_image?: string;
  description: string;
  is_active: boolean;
}

export interface MosqueStatsSummary {
  totalMosques: number;
  activeMosques: number;
  pendingRegistrations: number;
  withQris: number;
}

export interface RegistrationStatusBadge {
  label: string;
  tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

