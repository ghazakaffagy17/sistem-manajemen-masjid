import { describe, expect, it } from 'vitest';
import type { MosqueAccessRequest, User } from '@/lib/types/users';
import { createUserSchema, editUserSchema } from '@/lib/schemas/users.schema';
import {
  computeUserStats,
  createEmptyUserFormValues,
  filterUsers,
  getAccessRequestStatusBadge,
  getUserRoleBadge,
  paginateItems,
  userToFormValues,
} from '@/app/platform/users/_components/formatters';

const sampleUsers: User[] = [
  {
    id: 'u-1',
    name: 'Super Admin IMARUNA',
    email: 'admin@imaruna.id',
    role: 'ADMIN_PLATFORM',
    mosque_id: null,
    mosque_name: null,
    phone: '0811000111',
    registered_activity_ids: [],
    is_active: true,
    last_login: '2026-03-10T08:00:00.000Z',
  },
  {
    id: 'u-2',
    name: 'Ust. Abdullah',
    email: 'takmir@alfalah.id',
    role: 'ADMIN_MASJID',
    mosque_id: 'm-1',
    mosque_name: 'Masjid Al-Falah',
    phone: '0812000222',
    registered_activity_ids: [],
    is_active: true,
    last_login: '2026-03-10T09:00:00.000Z',
  },
  {
    id: 'u-3',
    name: 'Siti Aisyah',
    email: 'siti@jamaah.id',
    role: 'JEMAAH',
    mosque_id: 'm-1',
    mosque_name: 'Masjid Al-Falah',
    phone: '0813000333',
    registered_activity_ids: ['a-1'],
    is_active: false,
    last_login: '2026-03-09T09:00:00.000Z',
  },
];

const sampleAccessRequests: MosqueAccessRequest[] = [
  {
    id: 'ar-1',
    mosque_id: 'm-1',
    mosque_name: 'Masjid Al-Falah',
    applicant_name: 'Zainal Abidin',
    applicant_email: 'zainal@alfalah.id',
    applicant_phone: '081222333',
    position: 'Sekretaris Takmir',
    notes: 'Mohon aktivasi',
    status: 'PENDING',
    created_at: '2026-03-10T10:00:00.000Z',
  },
  {
    id: 'ar-2',
    mosque_id: 'm-2',
    mosque_name: 'Masjid Salman',
    applicant_name: 'Rina',
    applicant_email: 'rina@salman.id',
    applicant_phone: '081444555',
    position: 'Bendahara',
    notes: '',
    status: 'APPROVED',
    created_at: '2026-03-08T10:00:00.000Z',
  },
];

describe('users management pure logic', () => {
  it('filters users by role and search query across name, email, and mosque_name', () => {
    expect(filterUsers(sampleUsers, '', 'all')).toHaveLength(3);
    expect(filterUsers(sampleUsers, '', 'ADMIN_MASJID')).toHaveLength(1);
    expect(filterUsers(sampleUsers, 'al-falah', 'all')).toHaveLength(2);
    expect(filterUsers(sampleUsers, 'siti@jamaah', 'JEMAAH')[0]?.id).toBe('u-3');
    expect(filterUsers(sampleUsers, 'siti@jamaah', 'ADMIN_PLATFORM')).toHaveLength(0);
  });

  it('computes user statistics accurately', () => {
    expect(computeUserStats(sampleUsers, sampleAccessRequests)).toEqual({
      totalUsers: 3,
      adminMosques: 1,
      jemaah: 1,
      pendingAccessRequests: 1,
    });
  });

  it('returns proper role and access request status badges', () => {
    expect(getUserRoleBadge('ADMIN_PLATFORM')).toEqual({
      label: 'Admin Platform',
      tone: 'info',
    });
    expect(getUserRoleBadge('ADMIN_MASJID')).toEqual({
      label: 'Admin Masjid',
      tone: 'success',
    });
    expect(getUserRoleBadge('JEMAAH')).toEqual({
      label: 'Jamaah',
      tone: 'neutral',
    });
    expect(getUserRoleBadge(undefined)).toEqual({
      label: '-',
      tone: 'neutral',
    });

    expect(getAccessRequestStatusBadge('APPROVED')).toEqual({
      label: 'Disetujui',
      tone: 'success',
    });
    expect(getAccessRequestStatusBadge('REJECTED')).toEqual({
      label: 'Ditolak',
      tone: 'danger',
    });
    expect(getAccessRequestStatusBadge('PENDING')).toEqual({
      label: 'Menunggu Verifikasi',
      tone: 'warning',
    });
  });

  it('converts user and empty form values cleanly', () => {
    const empty = createEmptyUserFormValues('m-1');
    expect(empty.mosque_id).toBe('m-1');
    expect(empty.role).toBe('ADMIN_MASJID');

    const fromUser = userToFormValues(sampleUsers[0]!);
    expect(fromUser.mosque_id).toBe('');
    expect(fromUser.password).toBe('');
    expect(fromUser.role).toBe('ADMIN_PLATFORM');
  });

  it('paginates user list cleanly', () => {
    const res = paginateItems(sampleUsers, 2, 2);
    expect(res.page).toBe(2);
    expect(res.totalPages).toBe(2);
    expect(res.items).toHaveLength(1);
    expect(res.items[0]?.id).toBe('u-3');
  });
});

describe('users Zod schemas', () => {
  it('enforces password min 6 chars in createUserSchema', () => {
    const shortPassword = createUserSchema.safeParse({
      name: 'Ahmad',
      email: 'ahmad@test.id',
      phone: '08123',
      password: '123',
      role: 'ADMIN_MASJID',
      mosque_id: 'm-1',
      is_active: true,
    });
    expect(shortPassword.success).toBe(false);

    const validCreate = createUserSchema.safeParse({
      name: '  Ahmad  ',
      email: ' ahmad@test.id ',
      phone: '08123',
      password: 'password123',
      role: 'ADMIN_MASJID',
      mosque_id: 'm-1',
      is_active: true,
    });
    expect(validCreate.success).toBe(true);
    if (validCreate.success) {
      expect(validCreate.data.name).toBe('Ahmad');
      expect(validCreate.data.email).toBe('ahmad@test.id');
    }
  });

  it('allows empty password in editUserSchema but rejects short non-empty passwords', () => {
    const emptyPass = editUserSchema.safeParse({
      name: 'Ahmad',
      email: 'ahmad@test.id',
      phone: '08123',
      password: '',
      role: 'ADMIN_PLATFORM',
      mosque_id: '',
      is_active: true,
    });
    expect(emptyPass.success).toBe(true);

    const shortPass = editUserSchema.safeParse({
      name: 'Ahmad',
      email: 'ahmad@test.id',
      phone: '08123',
      password: '12345',
      role: 'ADMIN_PLATFORM',
      mosque_id: '',
      is_active: true,
    });
    expect(shortPass.success).toBe(false);

    const validNewPass = editUserSchema.safeParse({
      name: 'Ahmad',
      email: 'ahmad@test.id',
      phone: '08123',
      password: 'newpassword',
      role: 'JEMAAH',
      mosque_id: 'm-1',
      is_active: false,
    });
    expect(validNewPass.success).toBe(true);
  });
});

