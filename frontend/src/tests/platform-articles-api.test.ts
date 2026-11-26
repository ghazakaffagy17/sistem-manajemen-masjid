import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AxiosResponse } from 'axios';
import { axiosClient } from '@/services/api/axiosClient';
import {
  mapPlatformArticle,
  platformArticlesApi,
} from '@/lib/api/platform-articles-api';

function makeAxiosResponse<T>(data: T): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: {} as AxiosResponse['config'],
  };
}

describe('platform-articles-api mappers & HTTP calls', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('maps raw article record with defaults and coercions', () => {
    const mapped = mapPlatformArticle({
      id: 77,
      mosque_id: 'm-1',
      mosque_name: 'Masjid Al-Falah',
      mosque_city: 'Surabaya',
      title: 'Keutamaan Shalat Berjamaah',
      category: 'Nasihat Islami',
      content: 'Isi artikel dakwah...',
      author_name: 'Ust. Fulan',
      image_url: 'https://cdn.example.com/art.jpg',
      is_published: 0,
      created_at: '2026-03-01T00:00:00.000Z',
    });

    expect(mapped).toEqual({
      id: '77',
      mosque_id: 'm-1',
      mosque_name: 'Masjid Al-Falah',
      mosque_city: 'Surabaya',
      title: 'Keutamaan Shalat Berjamaah',
      category: 'Nasihat Islami',
      content: 'Isi artikel dakwah...',
      author_name: 'Ust. Fulan',
      image_url: 'https://cdn.example.com/art.jpg',
      is_published: false,
      created_at: '2026-03-01T00:00:00.000Z',
      updated_at: undefined,
    });
  });

  it('uses safe defaults when optional fields are missing in mapPlatformArticle', () => {
    const mapped = mapPlatformArticle({});
    expect(mapped.category).toBe('Berita Masjid');
    expect(mapped.author_name).toBe('Admin Masjid');
    expect(mapped.image_url).toBeNull();
    expect(mapped.mosque_city).toBeNull();
    expect(mapped.is_published).toBe(true);
  });

  it('calls GET /articles/platform-recap and maps articles + stats', async () => {
    const getSpy = vi.spyOn(axiosClient, 'get').mockResolvedValueOnce(
      makeAxiosResponse({
        success: true,
        message: 'OK',
        data: {
          articles: [
            {
              id: 'art-1',
              mosque_id: 'm-1',
              mosque_name: 'Masjid Al-Falah',
              title: 'Kajian Ramadhan',
              category: 'Ringkasan Ceramah',
              content: 'Ringkasan materi...',
              is_published: true,
            },
          ],
          stats: {
            total_articles: '10',
            published_articles: 8,
            draft_articles: 2,
            contributing_mosques: 4,
            by_category: {
              'Ringkasan Ceramah': '6',
              'Berita Masjid': 4,
            },
          },
        },
      }),
    );

    const recap = await platformArticlesApi.getPlatformRecap({ mosque_id: 'm-1' });

    expect(getSpy).toHaveBeenCalledWith('/articles/platform-recap', {
      params: { mosque_id: 'm-1' },
    });
    expect(recap.articles).toHaveLength(1);
    expect(recap.articles[0]?.title).toBe('Kajian Ramadhan');
    expect(recap.stats).toEqual({
      total_articles: 10,
      published_articles: 8,
      draft_articles: 2,
      contributing_mosques: 4,
      by_category: {
        'Ringkasan Ceramah': 6,
        'Berita Masjid': 4,
      },
    });
  });

  it('calls DELETE /articles/platform-recap/:id on removeAsPlatform', async () => {
    const deleteSpy = vi
      .spyOn(axiosClient, 'delete')
      .mockResolvedValueOnce(makeAxiosResponse({ success: true }));

    await platformArticlesApi.removeAsPlatform('art-99');

    expect(deleteSpy).toHaveBeenCalledWith('/articles/platform-recap/art-99');
  });
});

