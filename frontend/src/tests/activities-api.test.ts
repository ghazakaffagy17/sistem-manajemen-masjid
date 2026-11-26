import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  activitiesApi,
  activityService,
  mapActivity,
} from '@/lib/api/activities-api';
import { axiosClient } from '@/services/api/axiosClient';

describe('activities-api', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('mengekspor alias activityService yang identik dengan activitiesApi', () => {
    expect(activityService).toBe(activitiesApi);
  });

  it('memetakan raw data kegiatan termasuk auto_announce (TINYINT, boolean, default true)', () => {
    const mappedTrue = mapActivity({
      id: 'act-1',
      mosque_id: 'msq-1',
      title: 'Kajian Tafsir Subuh',
      category: 'Kajian Rutin',
      date: '2099-05-01',
      time_label: '05:00 - 06:30 WIB',
      location: 'Ruang Utama',
      speaker: 'Ust. Salman',
      description: 'Kajian rutin pekanan',
      target_audience: 'Umum',
      is_public: 1,
      auto_announce: 1,
      status: 'terencana',
      is_registered: 0,
    });

    expect(mappedTrue.id).toBe('act-1');
    expect(mappedTrue.is_public).toBe(true);
    expect(mappedTrue.auto_announce).toBe(true);
    expect(mappedTrue.is_registered).toBe(false);
    expect(mappedTrue.time_start).toBe('05:00');
    expect(mappedTrue.time_end).toBe('06:30');
    expect(mappedTrue.status).toBe('terencana');

    const mappedFalse = mapActivity({
      id: 'act-2',
      mosque_id: 'msq-1',
      title: 'Rapat Takmir',
      category: 'Internal',
      date: '2099-05-01',
      time: '19:30 - 21:00 WIB',
      is_public: 0,
      auto_announce: 0,
      status: 'dibatalkan',
    });

    expect(mappedFalse.is_public).toBe(false);
    expect(mappedFalse.auto_announce).toBe(false);
    expect(mappedFalse.status).toBe('dibatalkan');

    const mappedDefault = mapActivity({
      id: 'act-3',
      mosque_id: 'msq-1',
      title: 'Kajian Aqidah',
    });
    expect(mappedDefault.auto_announce).toBe(true);
    expect(mappedDefault.is_public).toBe(true);
  });

  it('memanggil GET list kegiatan dan memetakan array hasil', async () => {
    const getSpy = vi.spyOn(axiosClient, 'get').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'ok',
        data: [
          {
            id: 'act-10',
            mosque_id: 'msq-1',
            title: 'Kajian Rutin Maghrib',
            category: 'Kajian Rutin',
            date: '2099-06-10',
            time: '18:30 - 20:00 WIB',
            auto_announce: 1,
            is_public: 1,
            status: 'terencana',
          },
        ],
      },
    });

    const result = await activitiesApi.list('msq-1');
    expect(getSpy).toHaveBeenCalledWith('/mosques/msq-1/activities');
    expect(result).toHaveLength(1);
    expect(result[0].auto_announce).toBe(true);
  });

  it('mengirim payload create lengkap beserta auto_announce ke endpoint POST', async () => {
    const postSpy = vi.spyOn(axiosClient, 'post').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'created',
        data: {
          id: 'act-11',
          mosque_id: 'msq-1',
          title: 'Kajian Kitab',
          category: 'Kajian Rutin',
          date: '2099-07-15',
          time: '18:30 - 20:00 WIB',
          location: 'Ruang Utama',
          speaker: 'Ust. Fulan',
          description: 'Pembahasan kitab',
          target_audience: 'Umum',
          is_public: true,
          auto_announce: false,
          status: 'terencana',
        },
      },
    });

    const created = await activitiesApi.create('msq-1', {
      title: 'Kajian Kitab',
      category: 'Kajian Rutin',
      date: '2099-07-15',
      time: '18:30 - 20:00',
      location: 'Ruang Utama',
      speaker: 'Ust. Fulan',
      description: 'Pembahasan kitab',
      target_audience: 'Umum',
      is_public: true,
      auto_announce: false,
      status: 'terencana',
    });

    expect(postSpy).toHaveBeenCalledWith(
      '/mosques/msq-1/activities',
      expect.objectContaining({
        mosque_id: 'msq-1',
        title: 'Kajian Kitab',
        time_start: '18:30',
        time_end: '20:00',
        auto_announce: false,
        status: 'terencana',
      }),
    );
    expect(created.auto_announce).toBe(false);
  });

  it('mengirim payload update termasuk auto_announce dan mempertahankan status dibatalkan', async () => {
    const putSpy = vi.spyOn(axiosClient, 'put').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'updated',
        data: {
          id: 'act-12',
          mosque_id: 'msq-1',
          title: 'Tabligh Akbar',
          category: 'Tabligh Akbar',
          date: '2099-08-01',
          time: '09:00 - 11:00 WIB',
          location: 'Halaman Masjid',
          speaker: 'Ust. Rahmat',
          description: '',
          target_audience: 'Umum',
          is_public: true,
          auto_announce: true,
          status: 'dibatalkan',
        },
      },
    });

    const updated = await activitiesApi.update('msq-1', 'act-12', {
      title: 'Tabligh Akbar',
      category: 'Tabligh Akbar',
      date: '2099-08-01',
      time: '09:00 - 11:00 WIB',
      location: 'Halaman Masjid',
      speaker: 'Ust. Rahmat',
      description: '',
      target_audience: 'Umum',
      is_public: true,
      auto_announce: true,
      status: 'dibatalkan',
    });

    expect(putSpy).toHaveBeenCalledWith(
      '/mosques/msq-1/activities/act-12',
      expect.objectContaining({
        mosque_id: 'msq-1',
        auto_announce: true,
        status: 'dibatalkan',
      }),
    );
    expect(updated.status).toBe('dibatalkan');
  });

  it('memanggil DELETE remove serta register/unregister jemaah dengan path yang benar', async () => {
    const deleteSpy = vi.spyOn(axiosClient, 'delete').mockResolvedValue({
      data: { success: true },
    });
    const postSpy = vi.spyOn(axiosClient, 'post').mockResolvedValue({
      data: { success: true },
    });

    await activitiesApi.remove('msq-1', 'act-5');
    await activitiesApi.registerJemaah('msq-1', 'act-5');
    await activitiesApi.unregisterJemaah('msq-1', 'act-5');

    expect(deleteSpy).toHaveBeenCalledWith('/mosques/msq-1/activities/act-5');
    expect(postSpy).toHaveBeenCalledWith(
      '/mosques/msq-1/activities/act-5/register',
    );
    expect(deleteSpy).toHaveBeenCalledWith(
      '/mosques/msq-1/activities/act-5/register',
    );
  });
});
