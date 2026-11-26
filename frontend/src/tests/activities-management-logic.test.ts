import { describe, expect, it } from 'vitest';
import {
  ACTIVITY_CUSTOM_CATEGORY_VALUE,
  ACTIVITY_CUSTOM_FILTER_VALUE,
  activityFormSchema,
  buildActivityPayload,
} from '@/lib/schemas/activities.schema';
import type { Activity } from '@/lib/types/activities';
import {
  activityToFormValues,
  buildActivityCategoryOptions,
  computeActivityStats,
  createDefaultActivityFormValues,
  filterActivities,
  getActivityStatusLabel,
  isAutoScheduledKajian,
  isPredefinedActivityCategory,
  paginateActivities,
  resolveLiveActivities,
} from '@/app/masjid/activities/_components/formatters';

const sampleActivities: Activity[] = [
  {
    id: '1',
    mosque_id: 'msq-1',
    title: 'Kajian Tafsir Juz Amma',
    category: 'Kajian Rutin',
    date: '2026-11-24',
    time: '18:30 - 20:00 WIB',
    time_start: '18:30',
    time_end: '20:00',
    location: 'Ruang Utama Masjid',
    speaker: 'Ust. Abdullah',
    description: 'Kajian rutin pekanan',
    target_audience: 'Umum',
    is_public: true,
    auto_announce: true,
    status: 'terencana',
  },
  {
    id: '2',
    mosque_id: 'msq-1',
    title: 'Pelatihan Perawatan Jenazah',
    category: 'Pelatihan Khusus',
    date: '2026-11-24',
    time: '08:00 - 10:00 WIB',
    time_start: '08:00',
    time_end: '10:00',
    location: 'Aula Serbaguna',
    speaker: 'Ust. Hakim',
    description: 'Praktek fardhu kifayah',
    target_audience: 'Ikhwan',
    is_public: true,
    auto_announce: false,
    status: 'selesai',
  },
  {
    id: '3',
    mosque_id: 'msq-1',
    title: 'Kajian Rutin Fiqih Muamalah',
    category: 'Kajian Rutin',
    date: '2026-11-24',
    time: '15:30 - 17:00 WIB',
    time_start: '15:30',
    time_end: '17:00',
    location: 'Lantai 2',
    speaker: 'Ust. Zainal',
    description: 'Dibatalkan sementara',
    target_audience: 'Umum',
    is_public: false,
    auto_announce: false,
    status: 'dibatalkan',
  },
];

describe('activities management pure logic & Zod schema', () => {
  it('menyelesaikan status live berdasarkan jam saat ini sambil mempertahankan status dibatalkan', () => {
    const now = new Date(2026, 10, 24, 19, 0);
    const live = resolveLiveActivities(sampleActivities, now);

    expect(live[0].status).toBe('berlangsung');
    expect(live[1].status).toBe('selesai');
    expect(live[2].status).toBe('dibatalkan');
  });

  it('membangun daftar kategori dinamis tanpa memasukkan "Remaja Masjid" lama', () => {
    const withLegacy: Activity[] = [
      ...sampleActivities,
      { ...sampleActivities[0], id: '4', category: 'Remaja Masjid' },
    ];
    const options = buildActivityCategoryOptions(withLegacy);

    expect(options).toContain('Kajian Rutin');
    expect(options).toContain('Pelatihan Khusus');
    expect(options).not.toContain('Remaja Masjid');
  });

  it('membedakan kategori bawaan dan kategori kustom serta mendeteksi kajian otomatis', () => {
    expect(isPredefinedActivityCategory('Kajian Rutin')).toBe(true);
    expect(isPredefinedActivityCategory('Pelatihan Khusus')).toBe(false);

    expect(isAutoScheduledKajian(sampleActivities[0])).toBe(true);
    expect(isAutoScheduledKajian(sampleActivities[2])).toBe(false);
    expect(getActivityStatusLabel('berlangsung')).toBe('Sedang Berlangsung');
  });

  it('menghitung ringkasan statistik per status dan jumlah kajian otomatis aktif', () => {
    const now = new Date(2026, 10, 24, 19, 0);
    const live = resolveLiveActivities(sampleActivities, now);
    const stats = computeActivityStats(live);

    expect(stats.counts.all).toBe(3);
    expect(stats.counts.berlangsung).toBe(1);
    expect(stats.counts.selesai).toBe(1);
    expect(stats.counts.dibatalkan).toBe(1);
    expect(stats.counts.terencana).toBe(0);
    expect(stats.autoAnnounceKajianCount).toBe(1);
  });

  it('menyaring kegiatan berdasarkan pencarian, kategori kustom, dan status', () => {
    const customOnly = filterActivities(sampleActivities, {
      searchQuery: '',
      categoryFilter: ACTIVITY_CUSTOM_FILTER_VALUE,
      statusFilter: 'all',
    });
    expect(customOnly.map((a) => a.id)).toEqual(['2']);

    const bySearch = filterActivities(sampleActivities, {
      searchQuery: 'abdullah',
      categoryFilter: 'all',
      statusFilter: 'all',
    });
    expect(bySearch.map((a) => a.id)).toEqual(['1']);

    const byStatus = filterActivities(sampleActivities, {
      searchQuery: '',
      categoryFilter: 'all',
      statusFilter: 'dibatalkan',
    });
    expect(byStatus.map((a) => a.id)).toEqual(['3']);
  });

  it('melakukan paginasi dengan clamp halaman aman', () => {
    const page1 = paginateActivities(sampleActivities, 1, 2);
    expect(page1.paginatedItems.map((a) => a.id)).toEqual(['1', '2']);
    expect(page1.totalItems).toBe(3);
    expect(page1.totalPages).toBe(2);
    expect(page1.safePage).toBe(1);

    const outOfBounds = paginateActivities(sampleActivities, 9, 2);
    expect(outOfBounds.safePage).toBe(2);
    expect(outOfBounds.paginatedItems.map((a) => a.id)).toEqual(['3']);
  });

  it('mengkonversi kegiatan kategori kustom ke nilai form edit dengan benar', () => {
    const editValues = activityToFormValues(
      sampleActivities[1],
      new Date(2026, 10, 24, 12, 0),
    );
    expect(editValues.isCustomCategory).toBe(true);
    expect(editValues.category).toBe(ACTIVITY_CUSTOM_CATEGORY_VALUE);
    expect(editValues.customCategory).toBe('Pelatihan Khusus');
    expect(editValues.autoAnnounce).toBe(false);
  });

  it('memvalidasi skema Zod termasuk kategori manual dan membangun payload dengan auto_announce', () => {
    const defaults = createDefaultActivityFormValues(new Date(2026, 10, 24, 10, 0));

    const invalidEmpty = activityFormSchema.safeParse({
      ...defaults,
      title: '   ',
    });
    expect(invalidEmpty.success).toBe(false);

    const invalidCustom = activityFormSchema.safeParse({
      ...defaults,
      title: 'Rihlah Pemuda',
      isCustomCategory: true,
      category: ACTIVITY_CUSTOM_CATEGORY_VALUE,
      customCategory: '   ',
    });
    expect(invalidCustom.success).toBe(false);

    const validCustom = activityFormSchema.safeParse({
      ...defaults,
      title: 'Rihlah Pemuda',
      isCustomCategory: true,
      category: ACTIVITY_CUSTOM_CATEGORY_VALUE,
      customCategory: 'Rihlah Dakwah',
      date: '2099-12-01',
      time: '07:00 - 11:00 WIB',
      location: 'Halaman Masjid',
      speaker: '',
      autoAnnounce: false,
    });
    expect(validCustom.success).toBe(true);
    if (validCustom.success) {
      const payload = buildActivityPayload(validCustom.data, new Date(2026, 10, 24));
      expect(payload.category).toBe('Rihlah Dakwah');
      expect(payload.speaker).toBe('-');
      expect(payload.auto_announce).toBe(false);
      expect(payload.status).toBe('terencana');
    }
  });
});
