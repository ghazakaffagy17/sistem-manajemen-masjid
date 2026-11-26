import { create } from 'zustand';
import type { User, UserRole } from '@/types';
import { TOKEN_STORAGE_KEY } from '@/services/api/axiosClient';
import { toBool } from '@/utils/formatters';

interface AuthState {
  token: string | null;
  user: User | null;
  isHydrated: boolean;
  setSession: (token: string, rawUser: Record<string, unknown>) => User;
  setUser: (rawUser: Record<string, unknown>) => User;
  clearSession: () => void;
  setHydrated: (value: boolean) => void;
}

export function normalizeUser(raw: Record<string, unknown>): User {
  const roleVal = String(raw.role ?? 'JEMAAH').toUpperCase();
  let role: UserRole = 'JEMAAH';
  if (roleVal === 'ADMIN_PLATFORM') role = 'ADMIN_PLATFORM';
  else if (roleVal === 'ADMIN_MASJID') role = 'ADMIN_MASJID';

  const regIds = Array.isArray(raw.registered_activity_ids)
    ? raw.registered_activity_ids.map(String)
    : Array.isArray(raw.registeredActivityIds)
      ? raw.registeredActivityIds.map(String)
      : [];

  return {
    id: String(raw.id ?? ''),
    name: String(raw.name ?? ''),
    email: String(raw.email ?? ''),
    role,
    mosque_id: (raw.mosque_id ?? raw.mosqueId ?? null) as string | null,
    mosque_name: (raw.mosque_name ?? raw.mosqueName ?? null) as string | null,
    phone: String(raw.phone ?? ''),
    membership_number: (raw.membership_number ?? raw.membershipNumber ?? null) as string | null,
    registered_activity_ids: regIds,
    is_active: toBool(raw.is_active ?? raw.isActive, true),
    last_login: String(raw.last_login ?? new Date().toISOString()),
  };
}

export const useAuthStore = create<AuthState>((set) => ({
  token: typeof window !== 'undefined' ? localStorage.getItem(TOKEN_STORAGE_KEY) : null,
  user: null,
  isHydrated: false,

  setSession: (token, rawUser) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    const normalized = normalizeUser(rawUser);
    set({ token, user: normalized, isHydrated: true });
    return normalized;
  },

  setUser: (rawUser) => {
    const normalized = normalizeUser(rawUser);
    set({ user: normalized, isHydrated: true });
    return normalized;
  },

  clearSession: () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    set({ token: null, user: null, isHydrated: true });
  },

  setHydrated: (value) => set({ isHydrated: value }),
}));

