import { describe, expect, it } from 'vitest';
import type { MosqueArticle } from '@/lib/types/platform-articles';
import {
  deletePlatformArticleSchema,
  platformArticleRecapFilterSchema,
} from '@/lib/schemas/platform-articles.schema';
import {
  buildPlatformArticleCategories,
  computePlatformArticleStats,
  filterPlatformArticles,
  paginateItems,
} from '@/app/platform/articles/_components/formatters';

const sampleArticles: MosqueArticle[] = [
  {
    id: 'art-1',
    mosque_id: 'm-1',
    mosque_name: 'Masjid Al-Falah',
    mosque_city: 'Surabaya',
    title: 'Menjaga Kekhusyukan Shalat',
    category: 'Nasihat Islami',
    content: 'Kiat praktis menjaga kekhusyukan dalam shalat lima waktu.',
    author_name: 'Ust. Ahmad',
    image_url: 'https://cdn.example.com/1.jpg',
    is_published: true,
    created_at: '2026-03-01T08:00:00.000Z',
  },
  {
    id: 'art-2',
    mosque_id: 'm-2',
    mosque_name: 'Masjid Salman',
    mosque_city: 'Bandung',
    title: 'Laporan Bakti Sosial Ramadhan',
    category: 'Berita Masjid',
    content: 'Penyaluran paket sembako bagi warga sekitar kampus.',
    author_name: 'Humas Salman',
    image_url: null,
    is_published: false,
    created_at: '2026-03-02T09:00:00.000Z',
  },
  {
    id: 'art-3',
    mosque_id: 'm-1',
    mosque_name: 'Masjid Al-Falah',
    mosque_city: 'Surabaya',
    title: 'Refleksi Hijrah Pemuda',
    category: 'Opini Takmir',
    content: 'Peran generasi muda memakmurkan masjid.',
    author_name: 'Bidang Remaja',
    image_url: null,
    is_published: true,
    created_at: '2026-03-03T10:00:00.000Z',
  },
];

describe('platform articles management pure logic', () => {
  it('builds deduplicated categories preserving default ARTICLE_CATEGORIES + custom categories', () => {
    const categories = buildPlatformArticleCategories(sampleArticles);
    expect(categories).toContain('Nasihat Islami');
    expect(categories).toContain('Berita Masjid');
    expect(categories).toContain('Opini Takmir');
    expect(new Set(categories).size).toBe(categories.length);
  });

  it('filters articles by mosque, category, and search query', () => {
    expect(filterPlatformArticles(sampleArticles, '', 'all', 'all')).toHaveLength(3);
    expect(filterPlatformArticles(sampleArticles, '', 'm-1', 'all')).toHaveLength(2);
    expect(filterPlatformArticles(sampleArticles, '', 'all', 'Berita Masjid')).toHaveLength(1);
    expect(filterPlatformArticles(sampleArticles, 'sembako', 'all', 'all')[0]?.id).toBe('art-2');
    expect(filterPlatformArticles(sampleArticles, 'masjid al-falah', 'all', 'all')).toHaveLength(2);
    expect(filterPlatformArticles(sampleArticles, 'humas', 'm-1', 'all')).toHaveLength(0);
  });

  it('computes stats from API stats when present and falls back to articles array', () => {
    const fromApi = computePlatformArticleStats(sampleArticles, {
      total_articles: 25,
      published_articles: 20,
      draft_articles: 5,
      contributing_mosques: 7,
      by_category: {},
    });
    expect(fromApi).toEqual({
      totalArticles: 25,
      publishedArticles: 20,
      draftArticles: 5,
      contributingMosques: 7,
    });

    const fallback = computePlatformArticleStats(sampleArticles);
    expect(fallback).toEqual({
      totalArticles: 3,
      publishedArticles: 2,
      draftArticles: 1,
      contributingMosques: 2,
    });
  });

  it('paginates platform articles properly', () => {
    const page1 = paginateItems(sampleArticles, 1, 2);
    expect(page1.items).toHaveLength(2);
    expect(page1.totalPages).toBe(2);
    expect(page1.totalItems).toBe(3);

    const page2 = paginateItems(sampleArticles, 2, 2);
    expect(page2.items).toHaveLength(1);
    expect(page2.items[0]?.id).toBe('art-3');
  });
});

describe('platform articles Zod schemas', () => {
  it('normalizes filter values and validates search length', () => {
    const parsedAll = platformArticleRecapFilterSchema.safeParse({
      mosque_id: 'all',
      category: 'all',
      search: '   ',
    });
    expect(parsedAll.success).toBe(true);
    if (parsedAll.success) {
      expect(parsedAll.data).toEqual({
        mosque_id: undefined,
        category: undefined,
        search: undefined,
      });
    }

    const parsedSpecific = platformArticleRecapFilterSchema.safeParse({
      mosque_id: ' m-1 ',
      category: 'Nasihat Islami',
      search: ' shalat ',
    });
    expect(parsedSpecific.success).toBe(true);
    if (parsedSpecific.success) {
      expect(parsedSpecific.data).toEqual({
        mosque_id: 'm-1',
        category: 'Nasihat Islami',
        search: 'shalat',
      });
    }

    const tooLongSearch = platformArticleRecapFilterSchema.safeParse({
      search: 'x'.repeat(201),
    });
    expect(tooLongSearch.success).toBe(false);
  });

  it('validates deletePlatformArticleSchema', () => {
    expect(deletePlatformArticleSchema.safeParse({ articleId: '' }).success).toBe(false);

    const valid = deletePlatformArticleSchema.safeParse({
      articleId: 'art-1',
      reason: '  Konten tidak sesuai pedoman ',
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.articleId).toBe('art-1');
      expect(valid.data.reason).toBe('Konten tidak sesuai pedoman');
    }
  });
});

