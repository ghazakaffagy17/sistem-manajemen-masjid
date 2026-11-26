import { describe, expect, it } from 'vitest';
import {
  buildSchedulePayload,
  scheduleFormSchema,
} from '@/lib/schemas/schedules.schema';
import type { PrayerSchedule } from '@/lib/types/schedules';
import {
  computeScheduleStats,
  createDefaultScheduleFormValues,
  filterSchedules,
  getOfficerTypeLabel,
  getPrayerTimeLabel,
  getScheduleStatusLabel,
  paginateSchedules,
  scheduleToFormValues,
} from '@/app/masjid/schedules/_components/formatters';

const sampleSchedules: PrayerSchedule[] = [
  {
    id: 's1',
    mosque_id: 'msq-1',
    officer_name: 'Ust. Ahmad Fauzi',
    officer_type: 'imam',
    prayer_time: 'subuh',
    schedule_date: '2026-11-24',
    time_start: '04:30',
    notes: 'Bacaan surat pendek',
    status: 'terjadwal',
    created_at: '2026-11-20T00:00:00.000Z',
  },
  {
    id: 's2',
    mosque_id: 'msq-1',
    officer_name: 'Sdr. Bilal',
    officer_type: 'muazin',
    prayer_time: 'subuh',
    schedule_date: '2026-11-24',
    time_start: '04:15',
    notes: null,
    status: 'terjadwal',
    created_at: '2026-11-20T00:00:00.000Z',
  },
  {
    id: 's3',
    mosque_id: 'msq-1',
    officer_name: 'H. Sulaiman',
    officer_type: 'imam',
    prayer_time: 'magrib',
    schedule_date: '2026-11-24',
    time_start: '17:50',
    notes: 'Diganti sementara',
    status: 'diganti',
    created_at: '2026-11-20T00:00:00.000Z',
  },
];

describe('schedules management pure logic & Zod schema', () => {
  it('menghitung statistik 4 kartu jadwal (total, imam, muazin, terjadwal aktif)', () => {
    const stats = computeScheduleStats(sampleSchedules);

    expect(stats.total).toBe(3);
    expect(stats.imamCount).toBe(2);
    expect(stats.muazinCount).toBe(1);
    expect(stats.activeCount).toBe(2);
  });

  it('menyaring jadwal berdasarkan waktu sholat, peran petugas, dan kata kunci', () => {
    const subuhMuazin = filterSchedules(sampleSchedules, {
      searchQuery: '',
      prayerFilter: 'subuh',
      officerFilter: 'muazin',
    });
    expect(subuhMuazin.map((s) => s.id)).toEqual(['s2']);

    const byNotes = filterSchedules(sampleSchedules, {
      searchQuery: 'diganti',
      prayerFilter: 'all',
      officerFilter: 'all',
    });
    expect(byNotes.map((s) => s.id)).toEqual(['s3']);
  });

  it('melakukan paginasi serta menerjemahkan label bahasa Indonesia', () => {
    const paged = paginateSchedules(sampleSchedules, 2, 2);
    expect(paged.paginatedItems.map((s) => s.id)).toEqual(['s3']);
    expect(paged.totalPages).toBe(2);
    expect(paged.safePage).toBe(2);

    expect(getPrayerTimeLabel('magrib')).toBe('Magrib');
    expect(getOfficerTypeLabel('muazin')).toBe('Muazin');
    expect(getOfficerTypeLabel('imam')).toBe('Imam');
    expect(getScheduleStatusLabel('diganti')).toBe('Diganti');
  });

  it('memetakan default form & edit form serta memvalidasi skema Zod', () => {
    const defaults = createDefaultScheduleFormValues(new Date(2026, 10, 24));
    expect(defaults.officerType).toBe('imam');
    expect(defaults.prayerTime).toBe('subuh');

    const editForm = scheduleToFormValues(sampleSchedules[1]);
    expect(editForm.officerName).toBe('Sdr. Bilal');
    expect(editForm.notes).toBe('');

    const invalid = scheduleFormSchema.safeParse({
      ...defaults,
      officerName: '   ',
    });
    expect(invalid.success).toBe(false);

    const valid = scheduleFormSchema.safeParse({
      ...defaults,
      officerName: '  Ust. Farhan  ',
      timeStart: '   ',
      notes: '   ',
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      const payload = buildSchedulePayload(valid.data);
      expect(payload.officer_name).toBe('Ust. Farhan');
      expect(payload.time_start).toBeNull();
      expect(payload.notes).toBeNull();
    }
  });
});
