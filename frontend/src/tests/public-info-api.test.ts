import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  announcementService,
  mapAnnouncement,
  publicInfoApi,
} from '@/lib/api/public-info-api';
import { axiosClient } from '@/services/api/axiosClient';

describe('public-info-api', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('mengekspor alias announcementService yang identik dengan publicInfoApi', () => {
    expect(announcementService).toBe(publicInfoApi);
  });

  it('memetakan raw data pengumuman termasuk nilai boolean TINYINT dan fallback default', () => {
    const mapped = mapAnnouncement({
      id: 'ann-1',
      mosque_id: 'msq-1',
      title: 'Laporan Kas Jumat',
      content: 'Saldo kas minggu ini tersedia.',
      created_at: '2026-11-24T06:00:00.000Z',
      author: 'Bendahara Takmir',
      is_pinned: 1,
      is_public: 0,
      category: 'Laporan Transparansi',
    });

    expect(mapped.id).toBe('ann-1');
    expect(mapped.is_pinned).toBe(true);
    expect(mapped.is_public).toBe(false);
    expect(mapped.date).toBe('2026-11-24T06:00:00.000Z');
    expect(mapped.category).toBe('Laporan Transparansi');

    const fallback = mapAnnouncement({ id: 'ann-2' });
    expect(fallback.author).toBe('Takmir');
    expect(fallback.category).toBe('Informasi Umum');
    expect(fallback.is_pinned).toBe(false);
    expect(fallback.is_public).toBe(true);
  });

  it('memanggil GET, POST, PUT, dan DELETE endpoint announcements dengan benar', async () => {
    const getSpy = vi.spyOn(axiosClient, 'get').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'ok',
        data: [
          {
            id: 'ann-10',
            mosque_id: 'msq-1',
            title: 'Kerja Bakti',
            content: 'Ahad pagi jam 07.00 WIB',
            category: 'Gotong Royong',
            is_pinned: 1,
            is_public: 1,
          },
        ],
      },
    });
    const postSpy = vi.spyOn(axiosClient, 'post').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'created',
        data: {
          id: 'ann-11',
          mosque_id: 'msq-1',
          title: 'Sholat Idul Fitri',
          content: 'Dilaksanakan pukul 06.30 WIB',
          category: 'Idul Fitri/Adha',
          author: 'Takmir Masjid',
          is_pinned: true,
          is_public: true,
        },
      },
    });
    const putSpy = vi.spyOn(axiosClient, 'put').mockResolvedValueOnce({
      data: {
        success: true,
        message: 'updated',
        data: {
          id: 'ann-11',
          mosque_id: 'msq-1',
          title: 'Sholat Idul Fitri (Update)',
          content: 'Dilaksanakan pukul 06.30 WIB di halaman utama',
          category: 'Idul Fitri/Adha',
          author: 'Takmir Masjid',
          is_pinned: false,
          is_public: true,
        },
      },
    });
    const deleteSpy = vi.spyOn(axiosClient, 'delete').mockResolvedValueOnce({
      data: { success: true },
    });

    const list = await publicInfoApi.list('msq-1');
    expect(getSpy).toHaveBeenCalledWith('/mosques/msq-1/announcements');
    expect(list).toHaveLength(1);
    expect(list[0].is_pinned).toBe(true);

    const created = await publicInfoApi.create('msq-1', {
      title: 'Sholat Idul Fitri',
      content: 'Dilaksanakan pukul 06.30 WIB',
      category: 'Idul Fitri/Adha',
      author: 'Takmir Masjid',
      is_pinned: true,
      is_public: true,
    });
    expect(postSpy).toHaveBeenCalledWith('/mosques/msq-1/announcements', {
      mosque_id: 'msq-1',
      title: 'Sholat Idul Fitri',
      content: 'Dilaksanakan pukul 06.30 WIB',
      category: 'Idul Fitri/Adha',
      author: 'Takmir Masjid',
      is_pinned: true,
      is_public: true,
    });
    expect(created.id).toBe('ann-11');

    const updated = await publicInfoApi.update('msq-1', 'ann-11', {
      title: 'Sholat Idul Fitri (Update)',
      content: 'Dilaksanakan pukul 06.30 WIB di halaman utama',
      category: 'Idul Fitri/Adha',
      author: 'Takmir Masjid',
      is_pinned: false,
      is_public: true,
    });
    expect(putSpy).toHaveBeenCalledWith(
      '/mosques/msq-1/announcements/ann-11',
      expect.objectContaining({ is_pinned: false, mosque_id: 'msq-1' }),
    );
    expect(updated.is_pinned).toBe(false);

    await publicInfoApi.remove('msq-1', 'ann-11');
    expect(deleteSpy).toHaveBeenCalledWith(
      '/mosques/msq-1/announcements/ann-11',
    );
  });
});
