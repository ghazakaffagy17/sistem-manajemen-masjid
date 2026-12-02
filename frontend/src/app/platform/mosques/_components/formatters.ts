import type {
  Mosque,
  MosqueFormValues,
  MosqueRegistrationRequest,
  MosqueStatsSummary,
  PaginatedResult,
  RegistrationStatusBadge,
  RegistrationStatusFilter,
} from '@/lib/types/mosques';
import { MOSQUE_TYPES } from '@/utils/formatters';

export const EMPTY_MOSQUE_FORM_VALUES: MosqueFormValues = {
  name: '',
  type: MOSQUE_TYPES[0],
  address: '',
  city: '',
  district: '',
  province: '',
  postal_code: '',
  phone: '',
  email: '',
  website: '',
  google_maps_url: '',
  latitude: null,
  longitude: null,
  timezone: null,
  takmir_leader: '',
  bank_name: 'Bank Syariah Indonesia (BSI)',
  bank_account: '',
  qris_image: '',
  description: '',
  is_active: true,
};

export function mosqueToFormValues(mosque: Mosque): MosqueFormValues {
  return {
    name: mosque.name,
    type: mosque.type || MOSQUE_TYPES[0],
    address: mosque.address,
    city: mosque.city,
    district: mosque.district ?? '',
    province: mosque.province,
    postal_code: mosque.postal_code,
    phone: mosque.phone,
    email: mosque.email,
    website: mosque.website,
    google_maps_url: mosque.google_maps_url ?? '',
    latitude: mosque.latitude ?? null,
    longitude: mosque.longitude ?? null,
    timezone: mosque.timezone ?? null,
    takmir_leader: mosque.takmir_leader,
    bank_name: mosque.bank_name || 'Bank Syariah Indonesia (BSI)',
    bank_account: mosque.bank_account,
    qris_image: mosque.qris_image ?? '',
    description: mosque.description,
    is_active: mosque.is_active,
  };
}

export function filterMosques(mosques: Mosque[], searchQuery: string): Mosque[] {
  const q = searchQuery.trim().toLowerCase();
  if (!q) return mosques;
  return mosques.filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.city.toLowerCase().includes(q) ||
      m.province.toLowerCase().includes(q) ||
      m.takmir_leader.toLowerCase().includes(q),
  );
}

export function filterRegistrationRequests(
  requests: MosqueRegistrationRequest[],
  searchQuery: string,
  statusFilter: RegistrationStatusFilter,
): MosqueRegistrationRequest[] {
  const q = searchQuery.trim().toLowerCase();
  return requests.filter((r) => {
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchSearch =
      !q ||
      r.mosque_name.toLowerCase().includes(q) ||
      r.city.toLowerCase().includes(q) ||
      r.province.toLowerCase().includes(q) ||
      r.admin_name.toLowerCase().includes(q) ||
      r.admin_email.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });
}

export function getPendingRegistrationRequests(
  requests: MosqueRegistrationRequest[],
): MosqueRegistrationRequest[] {
  return requests.filter((r) => r.status === 'PENDING');
}

export function computeMosqueStats(
  mosques: Mosque[],
  registrationRequests: MosqueRegistrationRequest[],
): MosqueStatsSummary {
  const totalMosques = mosques.length;
  const activeMosques = mosques.filter((m) => m.is_active).length;
  const pendingRegistrations = registrationRequests.filter((r) => r.status === 'PENDING').length;
  const withQris = mosques.filter((m) => Boolean(m.qris_image && m.qris_image.trim())).length;

  return {
    totalMosques,
    activeMosques,
    pendingRegistrations,
    withQris,
  };
}

export function getRegistrationStatusBadge(
  status: MosqueRegistrationRequest['status'],
): RegistrationStatusBadge {
  if (status === 'APPROVED') {
    return { label: 'Disetujui', tone: 'success' };
  }
  if (status === 'REJECTED') {
    return { label: 'Ditolak', tone: 'danger' };
  }
  return { label: 'Menunggu Persetujuan', tone: 'warning' };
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

