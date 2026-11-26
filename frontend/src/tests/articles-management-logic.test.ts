import { describe, expect, it } from 'vitest';
import {
  buildArticleCategoryOptions,
  computeArticleStats,
  filterArticles,
  formatFileSizeLabel,
  isPredefinedArticleCategory,
  paginateArticles,
  validateArticleImageFile,
} from '@/app/masjid/articles/_components/formatters';
import {
  articleFormSchema,
  CUSTOM_ARTICLE_CATEGORY_VALUE,
  MAX_ARTICLE_IMAGE_BYTES,
  toArticlePayload,
} from '@/lib/schemas/articles.schema';
import type { MosqueArticle } from '@/lib/types/articles';
import { ARTICLE_CATEGORIES } from '@/utils/formatters';

const sampleArticles: MosqueArticle[] = [
  {
    id: 'a-1',
    mosque_id: 'm-1',
    title: 'Keutamaan Shalat Subuh',
    category: 'Nasihat Islami',
    content: 'Shalat subuh berjamaah membawa keberkahan pagi hari.',
    author_name: 'Ustadz Ali',
    image_url: null,
    is_published: true,
    created_at: '2026-11-20T05:00:00Z',
  },
  {
    id: 'a-2',
    mosque_id: 'm-1',
    title: 'Kajian Fiqih Muamalah',
    category: 'Fiqih Kontemporer',
    content: 'Membahas transaksi digital dalam perspektif syariah.',
    author_name: 'Ustadz Hasan',
    image_url: 'data:image/png;base64,xyz',
    is_published: false,
    created_at: '2026-11-21T19:00:00Z',
  },
  {
    id: 'a-3',
    mosque_id: 'm-1',
    title: 'Laporan Bakti Sosial Masjid',
    category: 'Berita Masjid',
    content: 'Distribusi 200 paket sembako untuk warga sekitar.',
    author_name: 'Takmir Masjid',
    image_url: null,
    is_published: true,
    created_at: '2026-11-22T09:00:00Z',
  },
];

describe('articles formatters pure logic', () => {
  it('checks predefined article categories without unsafe casts', () => {
    expect(isPredefinedArticleCategory('Nasihat Islami')).toBe(true);
    expect(isPredefinedArticleCategory('Berita Dunia Islam')).toBe(true);
    expect(isPredefinedArticleCategory('Fiqih Kontemporer')).toBe(false);
    expect(isPredefinedArticleCategory('')).toBe(false);
  });

  it('builds unique category options combining defaults and custom categories', () => {
    const options = buildArticleCategoryOptions(sampleArticles);
    for (const defaultCat of ARTICLE_CATEGORIES) {
      expect(options).toContain(defaultCat);
    }
    expect(options).toContain('Fiqih Kontemporer');
    expect(new Set(options).size).toBe(options.length);
  });

  it('computes accurate article statistics', () => {
    const stats = computeArticleStats(sampleArticles);
    expect(stats).toEqual({
      totalArticles: 3,
      publishedArticles: 2,
      draftArticles: 1,
      categoryCount: 3,
    });
  });

  it('filters articles by category and search query across title, content, and author', () => {
    expect(
      filterArticles(sampleArticles, { searchQuery: '', categoryFilter: 'all' }),
    ).toHaveLength(3);

    expect(
      filterArticles(sampleArticles, { searchQuery: '', categoryFilter: 'Fiqih Kontemporer' }),
    ).toHaveLength(1);

    expect(
      filterArticles(sampleArticles, { searchQuery: 'sembako', categoryFilter: 'all' }),
    ).toHaveLength(1);

    expect(
      filterArticles(sampleArticles, { searchQuery: 'ustadz ali', categoryFilter: 'all' }),
    ).toHaveLength(1);
  });

  it('paginates articles and clamps out-of-range pages', () => {
    const page1 = paginateArticles(sampleArticles, 1, 2);
    expect(page1.items.map((a) => a.id)).toEqual(['a-1', 'a-2']);
    expect(page1.totalPages).toBe(2);
    expect(page1.page).toBe(1);

    const clamped = paginateArticles(sampleArticles, 99, 2);
    expect(clamped.page).toBe(2);
    expect(clamped.items.map((a) => a.id)).toEqual(['a-3']);
  });

  it('validates uploaded image types (JPG/JPEG/PNG/WEBP) and 10 MB size limit', () => {
    expect(MAX_ARTICLE_IMAGE_BYTES).toBe(10 * 1024 * 1024);
    expect(
      validateArticleImageFile({ name: 'foto-2mb.jpg', type: 'image/jpeg', size: 2 * 1024 * 1024 }),
    ).toBeNull();
    expect(
      validateArticleImageFile({ name: 'foto-9mb.webp', type: 'image/webp', size: 9 * 1024 * 1024 }),
    ).toBeNull();
    expect(
      validateArticleImageFile({ name: 'banner.png', type: 'image/png', size: MAX_ARTICLE_IMAGE_BYTES }),
    ).toBeNull();
    expect(
      validateArticleImageFile({ name: 'animasi.gif', type: 'image/gif', size: 1024 }),
    ).toContain('JPG, JPEG, PNG, atau WEBP');
    expect(
      validateArticleImageFile({ name: 'dokumen.pdf', type: 'application/pdf', size: 1024 }),
    ).toContain('Format foto tidak didukung');
    expect(
      validateArticleImageFile({
        name: 'terlalu-besar.png',
        type: 'image/png',
        size: MAX_ARTICLE_IMAGE_BYTES + 1,
      }),
    ).toContain('10 MB');
    expect(formatFileSizeLabel(512 * 1024)).toBe('512 KB');
    expect(formatFileSizeLabel(2 * 1024 * 1024)).toBe('2,00 MB');
  });
});

describe('articleFormSchema validation', () => {
  it('accepts valid standard category input and transforms to payload', () => {
    const parsed = articleFormSchema.safeParse({
      title: '  Nasihat Pagi  ',
      category: 'Nasihat Islami',
      is_custom_category: false,
      custom_category: '',
      author_name: 'Ustadz Budi',
      content: 'Mari tingkatkan keikhlasan.',
      image_url: null,
      is_published: true,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(toArticlePayload(parsed.data)).toEqual({
        title: 'Nasihat Pagi',
        category: 'Nasihat Islami',
        content: 'Mari tingkatkan keikhlasan.',
        author_name: 'Ustadz Budi',
        image_url: null,
        is_published: true,
      });
    }
  });

  it('accepts valid custom category input', () => {
    const parsed = articleFormSchema.safeParse({
      title: 'Opini Takmir',
      category: CUSTOM_ARTICLE_CATEGORY_VALUE,
      is_custom_category: true,
      custom_category: '  Opini Islami  ',
      author_name: 'Ketua Takmir',
      content: 'Isi opini yang mendalam.',
      image_url: 'data:image/webp;base64,123',
      is_published: false,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(toArticlePayload(parsed.data).category).toBe('Opini Islami');
    }
  });

  it('rejects empty title, content, author_name, or empty custom category', () => {
    const missingCustom = articleFormSchema.safeParse({
      title: 'Judul',
      category: CUSTOM_ARTICLE_CATEGORY_VALUE,
      is_custom_category: true,
      custom_category: '   ',
      author_name: 'Admin',
      content: 'Isi',
      image_url: null,
      is_published: true,
    });
    expect(missingCustom.success).toBe(false);

    const missingFields = articleFormSchema.safeParse({
      title: '   ',
      category: 'Berita Masjid',
      is_custom_category: false,
      custom_category: '',
      author_name: '',
      content: '',
      image_url: null,
      is_published: true,
    });
    expect(missingFields.success).toBe(false);
    if (!missingFields.success) {
      const paths = missingFields.error.issues.map((i) => i.path[0]);
      expect(paths).toContain('title');
      expect(paths).toContain('author_name');
      expect(paths).toContain('content');
    }
  });
});
