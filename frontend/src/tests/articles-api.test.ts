import { beforeEach, describe, expect, it, vi } from 'vitest';
import { articlesApi, mapArticle } from '@/lib/api/articles-api';
import type { ArticlePayload } from '@/lib/types/articles';

const getMock = vi.fn();
const postMock = vi.fn();
const putMock = vi.fn();
const deleteMock = vi.fn();

vi.mock('@/services/api/axiosClient', () => ({
  axiosClient: {
    get: (...args: unknown[]) => getMock(...args),
    post: (...args: unknown[]) => postMock(...args),
    put: (...args: unknown[]) => putMock(...args),
    delete: (...args: unknown[]) => deleteMock(...args),
  },
}));

describe('articlesApi & mapArticle', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('maps raw article record with defaults and boolean coercion', () => {
    const mapped = mapArticle({
      id: 42,
      slug: 'keutamaan-shalat-berjamaah',
      mosque_id: 'm-1',
      mosque_name: 'Masjid Al-Falah',
      mosque_city: 'Surabaya',
      mosque_address: 'Jl. Darmo 137A',
      title: 'Keutamaan Shalat Berjamaah',
      category: 'Nasihat Islami',
      content: 'Shalat berjamaah memiliki 27 derajat keutamaan.',
      author_name: 'Ustadz Ahmad',
      image_url: 'data:image/png;base64,abc',
      is_published: 0,
      created_at: '2026-11-24T08:00:00Z',
    });

    expect(mapped).toEqual({
      id: '42',
      slug: 'keutamaan-shalat-berjamaah',
      mosque_id: 'm-1',
      mosque_name: 'Masjid Al-Falah',
      mosque_city: 'Surabaya',
      mosque_address: 'Jl. Darmo 137A',
      title: 'Keutamaan Shalat Berjamaah',
      category: 'Nasihat Islami',
      content: 'Shalat berjamaah memiliki 27 derajat keutamaan.',
      author_name: 'Ustadz Ahmad',
      image_url: 'data:image/png;base64,abc',
      is_published: false,
      created_at: '2026-11-24T08:00:00Z',
      updated_at: undefined,
    });

    const fallback = mapArticle({});
    expect(fallback.category).toBe('Berita Masjid');
    expect(fallback.author_name).toBe('Admin Masjid');
    expect(fallback.image_url).toBeNull();
    expect(fallback.is_published).toBe(true);
  });

  it('calls GET /mosques/:mosqueId/articles for listByMosque', async () => {
    getMock.mockResolvedValueOnce({
      data: {
        success: true,
        message: 'ok',
        data: [
          {
            id: 'art-1',
            mosque_id: 'm-1',
            title: 'Kajian Ramadhan',
            category: 'Ringkasan Ceramah',
            content: 'Ringkasan materi',
            author_name: 'Takmir',
            is_published: true,
            created_at: '2026-11-20T10:00:00Z',
          },
        ],
      },
    });

    const result = await articlesApi.listByMosque('m-1');
    expect(getMock).toHaveBeenCalledWith('/mosques/m-1/articles');
    expect(result).toHaveLength(1);
    expect(result[0]?.title).toBe('Kajian Ramadhan');
  });

  it('calls POST /mosques/:mosqueId/articles for create', async () => {
    const payload: ArticlePayload = {
      title: 'Berita Pembangunan',
      category: 'Berita Masjid',
      content: 'Renovasi ruang wudhu telah selesai.',
      author_name: 'Admin Masjid',
      image_url: null,
      is_published: true,
    };

    postMock.mockResolvedValueOnce({
      data: {
        success: true,
        message: 'created',
        data: { id: 'art-2', mosque_id: 'm-1', ...payload, created_at: '2026-11-24T00:00:00Z' },
      },
    });

    const created = await articlesApi.create('m-1', payload);
    expect(postMock).toHaveBeenCalledWith('/mosques/m-1/articles', payload);
    expect(created.id).toBe('art-2');
    expect(created.title).toBe('Berita Pembangunan');
  });

  it('calls PUT /mosques/:mosqueId/articles/:articleId for update', async () => {
    const payload: ArticlePayload = {
      title: 'Judul Diperbarui',
      category: 'Fiqih',
      content: 'Konten diperbarui',
      author_name: 'Ustadz Hadi',
      image_url: 'https://example.com/img.jpg',
      is_published: false,
    };

    putMock.mockResolvedValueOnce({
      data: {
        success: true,
        message: 'updated',
        data: { id: 'art-2', mosque_id: 'm-1', ...payload, created_at: '2026-11-24T00:00:00Z' },
      },
    });

    const updated = await articlesApi.update('m-1', 'art-2', payload);
    expect(putMock).toHaveBeenCalledWith('/mosques/m-1/articles/art-2', payload);
    expect(updated.is_published).toBe(false);
    expect(updated.category).toBe('Fiqih');
  });

  it('calls DELETE /mosques/:mosqueId/articles/:articleId for remove', async () => {
    deleteMock.mockResolvedValueOnce({ data: { success: true } });

    await articlesApi.remove('m-1', 'art-2');
    expect(deleteMock).toHaveBeenCalledWith('/mosques/m-1/articles/art-2');
  });

  it('calls GET /public/articles with query params for listPublic', async () => {
    getMock.mockResolvedValueOnce({
      data: {
        success: true,
        message: 'ok',
        data: [],
      },
    });

    const result = await articlesApi.listPublic({
      mosque_id: 'm-1',
      category: 'Nasihat Islami',
      search: 'ramadhan',
    });

    expect(getMock).toHaveBeenCalledWith('/public/articles', {
      params: { mosque_id: 'm-1', category: 'Nasihat Islami', search: 'ramadhan' },
    });
    expect(result).toEqual([]);
  });

  it('calls GET /public/articles/:slugOrId for getPublicBySlugOrId', async () => {
    getMock.mockResolvedValueOnce({
      data: {
        success: true,
        message: 'ok',
        data: {
          id: 'art-1',
          slug: 'keutamaan-memakmurkan-masjid',
          mosque_id: 'm-1',
          mosque_name: 'Masjid Al-Falah',
          title: 'Keutamaan Memakmurkan Masjid',
          category: 'Nasihat Islami',
          content: 'Isi lengkap artikel.',
          author_name: 'Ustadz Ali',
          is_published: true,
          created_at: '2026-11-26T00:00:00Z',
        },
      },
    });

    const article = await articlesApi.getPublicBySlugOrId('keutamaan-memakmurkan-masjid');
    expect(getMock).toHaveBeenCalledWith('/public/articles/keutamaan-memakmurkan-masjid');
    expect(article.slug).toBe('keutamaan-memakmurkan-masjid');
    expect(article.mosque_name).toBe('Masjid Al-Falah');
  });
});
