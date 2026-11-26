import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  mapSchedule,
  schedulesApi,
  scheduleService,
} from '@/lib/api/schedules-api';
import { axiosClient } from '@/services/api/axiosClient';

describe('schedules-api', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('mengekspor alias scheduleService yang identik dengan schedulesApi', () => {
    expect(scheduleService).toBe(schedulesApi);
  });

  it('menormalisasi nilai enum peran, waktu sholat, status, serta field opsional pada mapSchedule', () => {
    const valid = mapSchedule({
      id: 'sch-1',
      mosque_id: 'msq-1',
      officer_name: 'Ust. Ahmad Fauzi',
      officer_type: 'MUAZIN',
      prayer_time: 'MAGRIB',
      schedule_date: '2026-11-24',
      time_start: '17:55',
      notes: 'Hadir 10 menit sebelum adzan',
      status: 'TERJADWAL',
      created_at: '2026-11-20T00:00:00.000Z',
    });

    expect(valid.officer_type).toBe('muazin');
    expect(valid.prayer_time).toBe('magrib');
    expect(valid.status).toBe('terjadwal');
    expect(valid.time_start).toBe('17:55');
    expect(valid.notes).toBe('Hadir 10 menit sebelum adzan');

    const fallback = mapSchedule({
      id: 'sch-2',
      mosque_id: 'msq-1',
      officer_name: 'H. Ridwan',
      officer_type: 'tidak-valid',
      prayer_time: 'dhuha',
      status: 'unknown',
      time_start: '',
      notes: null,
    });

    expect(fallback.officer_type).toBe('imam');
    expect(fallback.prayer_time).toBe('subuh');
    expect(fallback.status).toBe('terjadwal');
    expect(fallback.time_start).toBeNull();
    expect(fallback.notes).toBeNull();
  });

  it('memanggil GET, POST, PUT, dan DELETE endpoint schedules dengan payload yang benar', async () => {
    const getSpy = vi.spyOn(axiosClient, 'get').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'ok',
        data: [
          {
            id: 'sch-10',
            mosque_id: 'msq-1',
            officer_name: 'Ust. Hasan',
            officer_type: 'imam',
            prayer_time: 'subuh',
            schedule_date: '2026-11-25',
            status: 'terjadwal',
          },
        ],
      },
    });
    const postSpy = vi.spyOn(axiosClient, 'post').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'created',
        data: {
          id: 'sch-11',
          mosque_id: 'msq-1',
          officer_name: 'Bilal Ahmad',
          officer_type: 'muazin',
          prayer_time: 'zuhur',
          schedule_date: '2026-11-25',
          time_start: '11:45',
          status: 'terjadwal',
        },
      },
    });
    const putSpy = vi.spyOn(axiosClient, 'put').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'updated',
        data: {
          id: 'sch-11',
          mosque_id: 'msq-1',
          officer_name: 'Bilal Ahmad',
          officer_type: 'muazin',
          prayer_time: 'zuhur',
          schedule_date: '2026-11-25',
          time_start: '11:50',
          status: 'selesai',
        },
      },
    });
    const deleteSpy = vi.spyOn(axiosClient, 'delete').mockResolvedValueOnce({
      data: { success: true },
    });

    const list = await schedulesApi.list('msq-1');
    expect(getSpy).toHaveBeenCalledWith('/mosques/msq-1/schedules');
    expect(list).toHaveLength(1);

    const created = await schedulesApi.create('msq-1', {
      officer_name: 'Bilal Ahmad',
      officer_type: 'muazin',
      prayer_time: 'zuhur',
      schedule_date: '2026-11-25',
      time_start: '11:45',
      notes: null,
      status: 'terjadwal',
    });
    expect(postSpy).toHaveBeenCalledWith('/mosques/msq-1/schedules', {
      mosque_id: 'msq-1',
      officer_name: 'Bilal Ahmad',
      officer_type: 'muazin',
      prayer_time: 'zuhur',
      schedule_date: '2026-11-25',
      time_start: '11:45',
      notes: null,
      status: 'terjadwal',
    });
    expect(created.id).toBe('sch-11');

    const updated = await schedulesApi.update('msq-1', 'sch-11', {
      officer_name: 'Bilal Ahmad',
      officer_type: 'muazin',
      prayer_time: 'zuhur',
      schedule_date: '2026-11-25',
      time_start: '11:50',
      notes: null,
      status: 'selesai',
    });
    expect(putSpy).toHaveBeenCalledWith(
      '/mosques/msq-1/schedules/sch-11',
      expect.objectContaining({ status: 'selesai', mosque_id: 'msq-1' }),
    );
    expect(updated.status).toBe('selesai');

    await schedulesApi.remove('msq-1', 'sch-11');
    expect(deleteSpy).toHaveBeenCalledWith('/mosques/msq-1/schedules/sch-11');
  });
});
