import { z } from 'zod';
import type { SchedulePayload } from '@/lib/types/schedules';

export const officerTypeSchema = z.enum(['imam', 'muazin']);

export const prayerTimeSchema = z.enum([
  'subuh',
  'zuhur',
  'asar',
  'magrib',
  'isya',
]);

export const scheduleStatusSchema = z.enum([
  'terjadwal',
  'selesai',
  'diganti',
  'dibatalkan',
]);

export const scheduleFormSchema = z.object({
  officerName: z.string().trim().min(1, 'Nama petugas wajib diisi'),
  officerType: officerTypeSchema,
  prayerTime: prayerTimeSchema,
  scheduleDate: z.string().trim().min(1, 'Tanggal wajib diisi'),
  timeStart: z.string(),
  status: scheduleStatusSchema,
  notes: z.string(),
});

export type ScheduleFormInput = z.infer<typeof scheduleFormSchema>;

export function buildSchedulePayload(parsed: ScheduleFormInput): SchedulePayload {
  return {
    officer_name: parsed.officerName.trim(),
    officer_type: parsed.officerType,
    prayer_time: parsed.prayerTime,
    schedule_date: parsed.scheduleDate.trim(),
    time_start: parsed.timeStart.trim() || null,
    notes: parsed.notes.trim() || null,
    status: parsed.status,
  };
}
