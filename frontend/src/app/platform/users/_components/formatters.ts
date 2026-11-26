import type {
  MosqueAccessRequest,
  PaginatedResult,
  User,
  UserBadgeDescriptor,
  UserFormValues,
  UserRole,
  UserRoleFilter,
  UserStatsSummary,
} from '@/lib/types/users';

export function createEmptyUserFormValues(defaultMosqueId = ''): UserFormValues {
  return {
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'ADMIN_MASJID',
    mosque_id: defaultMosqueId,
    is_active: true,
  };
}

export function userToFormValues(user: User): UserFormValues {
  return {
    name: user.name,
    email: user.email,
    phone: user.phone,
    password: '',
    role: user.role,
    mosque_id: user.mosque_id ?? '',
    is_active: user.is_active,
  };
}

export function filterUsers(
  users: User[],
  searchQuery: string,
  roleFilter: UserRoleFilter | string,
): User[] {
  const q = searchQuery.trim().toLowerCase();
  return users.filter((u) => {
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const matchSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.mosque_name ?? '').toLowerCase().includes(q);
    return matchRole && matchSearch;
  });
}

export function computeUserStats(
  users: User[],
  accessRequests: MosqueAccessRequest[],
): UserStatsSummary {
  return {
    totalUsers: users.length,
    adminMosques: users.filter((u) => u.role === 'ADMIN_MASJID').length,
    jemaah: users.filter((u) => u.role === 'JEMAAH').length,
    pendingAccessRequests: accessRequests.filter((r) => r.status === 'PENDING').length,
  };
}

export function getUserRoleBadge(role?: UserRole | string): UserBadgeDescriptor {
  if (role === 'ADMIN_PLATFORM') {
    return { label: 'Admin Platform', tone: 'info' };
  }
  if (role === 'ADMIN_MASJID') {
    return { label: 'Admin Masjid', tone: 'success' };
  }
  if (role === 'JEMAAH') {
    return { label: 'Jamaah', tone: 'neutral' };
  }
  return { label: role ? String(role) : '-', tone: 'neutral' };
}

export function getAccessRequestStatusBadge(
  status: MosqueAccessRequest['status'],
): UserBadgeDescriptor {
  if (status === 'APPROVED') {
    return { label: 'Disetujui', tone: 'success' };
  }
  if (status === 'REJECTED') {
    return { label: 'Ditolak', tone: 'danger' };
  }
  return { label: 'Menunggu Verifikasi', tone: 'warning' };
}

export function paginateItems<T>(items: T[], page: number, pageSize: number): PaginatedResult<T> {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(Math.max(1, Math.floor(page)), totalPages);
  const start = (safePage - 1) * safePageSize;

  return {
    items: items.slice(start, start + safePageSize),
    page: safePage,
    pageSize: safePageSize,
    totalItems,
    totalPages,
  };
}

