import { describe, expect, it } from 'vitest';
import type { Mosque, MosqueRegistrationRequest } from '@/lib/types/mosques';
import {
  mosqueFormSchema,
  rejectRegistrationSchema,
} from '@/lib/schemas/mosques.schema';
import {
  computeMosqueStats,
  filterMosques,
  filterRegistrationRequests,
  getPendingRegistrationRequests,
  getRegistrationStatusBadge,
  mosqueToFormValues,
  paginateItems,
} from '@/app/platform/mosques/_components/formatters';

const sampleMosques: Mosque[] = [
  {
    id: 'm-1',
    name: 'Masjid Al-Falah',
    type: 'Masjid Umum',
    address: 'Jl. Darmo 137A',
    city: 'Surabaya',
    province: 'Jawa Timur',
    postal_code: '60241',
    phone: '031-567890',
    email: 'info@alfalah.id',
    website: 'https://alfalah.id',
    takmir_leader: 'Ust. Ahmad Fauzi',
    bank_account: '7001234567',
    bank_name: 'Bank Syariah Indonesia (BSI)',
    qris_image: 'https://cdn.example.com/qris-1.png',
    description: 'Masjid besar di pusat kota',
    is_active: true,
    created_at: '2026-01-10T00:00:00.000Z',
  },
  {
    id: 'm-2',
    name: 'Masjid Salman',
    type: 'Masjid Kampus',
    address: 'Jl. Ganesha 7',
    city: 'Bandung',
    province: 'Jawa Barat',
    postal_code: '40132',
    phone: '022-2501234',
    email: 'salman@campus.id',
    website: '',
    takmir_leader: 'Dr. Budi Santoso',
    bank_account: '11223344',
    bank_name: 'Bank Muamalat',
    qris_image: null,
    description: 'Masjid kampus ITB',
    is_active: false,
    created_at: '2026-02-10T00:00:00.000Z',
  },
];

const sampleRequests: MosqueRegistrationRequest[] = [
  {
    id: 'r-1',
    mosque_name: 'Masjid Nurul Huda',
    mosque_type: 'Masjid Umum',
    address: 'Jl. Merdeka 10',
    city: 'Malang',
    province: 'Jawa Timur',
    admin_name: 'Hasan Basri',
    admin_email: 'hasan@nurulhuda.id',
    status: 'PENDING',
    created_at: '2026-03-01T08:00:00.000Z',
  },
  {
    id: 'r-2',
    mosque_name: 'Masjid At-Taqwa',
    mosque_type: 'Masjid Pesantren',
    address: 'Jl. Pesantren 5',
    city: 'Semarang',
    province: 'Jawa Tengah',
    admin_name: 'Kiai Zaini',
    admin_email: 'zaini@attaqwa.id',
    status: 'APPROVED',
    created_at: '2026-03-02T08:00:00.000Z',
  },
  {
    id: 'r-3',
    mosque_name: 'Masjid Darussalam',
    mosque_type: 'Masjid Umum',
    address: 'Jl. Melati 9',
    city: 'Yogyakarta',
    province: 'DI Yogyakarta',
    admin_name: 'Rahmat Hidayat',
    admin_email: 'rahmat@darussalam.id',
    status: 'REJECTED',
    reject_reason: 'Alamat kurang lengkap',
    created_at: '2026-03-03T08:00:00.000Z',
  },
];

describe('mosques management pure logic', () => {
  it('filters mosques by name, city, province, or takmir leader', () => {
    expect(filterMosques(sampleMosques, '')).toHaveLength(2);
    expect(filterMosques(sampleMosques, 'surabaya')).toHaveLength(1);
    expect(filterMosques(sampleMosques, 'budi santoso')).toHaveLength(1);
    expect(filterMosques(sampleMosques, 'jawa barat')[0]?.id).toBe('m-2');
    expect(filterMosques(sampleMosques, 'tidak-ada')).toHaveLength(0);
  });

  it('filters registration requests by status and search query', () => {
    expect(filterRegistrationRequests(sampleRequests, '', 'all')).toHaveLength(3);
    expect(filterRegistrationRequests(sampleRequests, '', 'PENDING')).toHaveLength(1);
    expect(filterRegistrationRequests(sampleRequests, 'zaini@attaqwa', 'APPROVED')).toHaveLength(1);
    expect(filterRegistrationRequests(sampleRequests, 'zaini@attaqwa', 'PENDING')).toHaveLength(0);
    expect(filterRegistrationRequests(sampleRequests, 'yogyakarta', 'REJECTED')[0]?.id).toBe('r-3');
  });

  it('returns only pending registration requests', () => {
    const pending = getPendingRegistrationRequests(sampleRequests);
    expect(pending).toHaveLength(1);
    expect(pending[0]?.id).toBe('r-1');
  });

  it('computes mosque stats accurately', () => {
    const stats = computeMosqueStats(sampleMosques, sampleRequests);
    expect(stats).toEqual({
      totalMosques: 2,
      activeMosques: 1,
      pendingRegistrations: 1,
      withQris: 1,
    });
  });

  it('maps registration request status to badge metadata', () => {
    expect(getRegistrationStatusBadge('APPROVED')).toEqual({
      label: 'Disetujui',
      tone: 'success',
    });
    expect(getRegistrationStatusBadge('REJECTED')).toEqual({
      label: 'Ditolak',
      tone: 'danger',
    });
    expect(getRegistrationStatusBadge('PENDING')).toEqual({
      label: 'Menunggu Persetujuan',
      tone: 'warning',
    });
  });

  it('paginates items safely and clamps out-of-range page numbers', () => {
    const items = Array.from({ length: 12 }, (_, idx) => idx + 1);
    const page1 = paginateItems(items, 1, 5);
    expect(page1).toEqual({
      items: [1, 2, 3, 4, 5],
      page: 1,
      pageSize: 5,
      totalItems: 12,
      totalPages: 3,
    });

    const overflow = paginateItems(items, 99, 5);
    expect(overflow.page).toBe(3);
    expect(overflow.items).toEqual([11, 12]);

    const empty = paginateItems([], 2, 5);
    expect(empty).toEqual({
      items: [],
      page: 1,
      pageSize: 5,
      totalItems: 0,
      totalPages: 1,
    });
  });

  it('converts mosque entity to form values with null-safe qris_image', () => {
    const values = mosqueToFormValues(sampleMosques[1]!);
    expect(values.qris_image).toBe('');
    expect(values.name).toBe('Masjid Salman');
    expect(values.is_active).toBe(false);
  });
});

describe('mosques Zod schemas', () => {
  it('validates complete mosque form payload and trims strings', () => {
    const parsed = mosqueFormSchema.safeParse({
      name: '  Masjid Al-Muhajirin  ',
      type: 'Masjid Umum',
      address: 'Jl. Kenanga 12',
      city: 'Bekasi',
      province: 'Jawa Barat',
      email: 'admin@muhajirin.id',
      is_active: true,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe('Masjid Al-Muhajirin');
      expect(parsed.data.bank_name).toBe('Bank Syariah Indonesia (BSI)');
    }
  });

  it('rejects missing required fields and malformed email', () => {
    const missing = mosqueFormSchema.safeParse({
      name: '  ',
      address: '',
      city: '',
      province: '',
      email: 'bukan-email',
    });

    expect(missing.success).toBe(false);
    if (!missing.success) {
      const fields = missing.error.issues.map((i) => i.path[0]);
      expect(fields).toContain('name');
      expect(fields).toContain('address');
      expect(fields).toContain('city');
      expect(fields).toContain('province');
      expect(fields).toContain('email');
    }
  });

  it('validates rejectRegistrationSchema with optional reason', () => {
    const emptyReason = rejectRegistrationSchema.safeParse({ reason: '   ' });
    expect(emptyReason.success).toBe(true);
    if (emptyReason.success) {
      expect(emptyReason.data.reason).toBeUndefined();
    }

    const validReason = rejectRegistrationSchema.safeParse({ reason: '  Dokumen belum sesuai ' });
    expect(validReason.success).toBe(true);
    if (validReason.success) {
      expect(validReason.data.reason).toBe('Dokumen belum sesuai');
    }

    const tooLong = rejectRegistrationSchema.safeParse({ reason: 'a'.repeat(501) });
    expect(tooLong.success).toBe(false);
  });
});

