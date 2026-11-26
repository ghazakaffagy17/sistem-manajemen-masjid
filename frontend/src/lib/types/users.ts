import type {
  LoginHistoryItem,
  MosqueAccessRequest,
  User,
  UserRole,
} from '@/types';

export type { LoginHistoryItem, MosqueAccessRequest, User, UserRole };

export type UserManagementTab = 'users' | 'requests' | 'history';

export type UserRoleFilter = 'all' | UserRole;

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  mosque_id?: string | null;
  phone: string;
  is_active?: boolean;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  mosque_id?: string | null;
  phone?: string;
  is_active?: boolean;
}

export interface UserFormValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  mosque_id: string;
  is_active: boolean;
}

export interface UserStatsSummary {
  totalUsers: number;
  adminMosques: number;
  jemaah: number;
  pendingAccessRequests: number;
}

export interface UserBadgeDescriptor {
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

