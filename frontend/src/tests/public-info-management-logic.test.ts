import { describe, expect, it } from 'vitest';
import {
  PUBLIC_INFO_CUSTOM_CATEGORY_VALUE,
  buildAnnouncementPayload,
  publicInfoFormSchema,
} from '@/lib/schemas/public-info.schema';
import type { Announcement } from '@/lib/types/public-info';
import {
  announcementToFormValues,
  buildAnnouncementCategoryOptions,
  computePublicInfoStats,
  createDefaultPublicInfoFormValues,
  filterAndSortAnnouncements,
  isAutoScheduledAnnouncement,
  isPredefinedAnnouncementCategory,
  paginateAnnouncements,
} from '@/app/masjid/public-info/_components/formatters';

const sampleAnnouncements: Announcement[] = [
  {
    id: 'a1',
    mosque_id: 'msq-1',
    title: 'Rapat Evaluasi Internal',
    content: 'Khusus pengurus harian takmir.',
    date: '2026-11-22',
    author: 'Sekretaris',
    is_pinned: false,
    is_public: false,
    category: 'Informasi Umum',
  },
  {
    id: 'a2',
    mosque_id: 'msq-1',
    title: '[Pengingat Kajian] Tafsir Al-Baqarah',
    content: 'Dimulai bada Maghrib di ruang utama.',
    date: '2026-11-23',
    author: 'Sistem IMARUNA',
    is_pinned: true,
    is_public: true,
    category: 'Kajian Rutin',
  },
  {
    id: 'a3',
    mosque_id: 'msq-1',
    title: 'Kerja Bakti Bersih Masjid',
    content: 'Mengajak seluruh warga membersihkan karpet.',
    date: '2026-11-24',
    author: 'Takmir Masjid',
    is_pinned: false,
    is_public: true,
    category: 'Gotong Royong',
  },
];

describe('public-info management pure logic & Zod schema', () => {
  it('menghitung statistik 4 kartu pengumuman (total, disematkan, publik, internal)', () => {
    const stats = computePublicInfoStats(sampleAnnouncements);

    expect(stats.total).toBe(3);
    expect(stats.pinnedCount).toBe(1);
    expect(stats.publicCount).toBe(2);
    expect(stats.internalCount).toBe(1);
  });

  it('membedakan kategori bawaan vs kustom secara type-safe dan mendeteksi badge otomatis terjadwal', () => {
    expect(isPredefinedAnnouncementCategory('Informasi Umum')).toBe(true);
    expect(isPredefinedAnnouncementCategory('Gotong Royong')).toBe(false);

    expect(isAutoScheduledAnnouncement(sampleAnnouncements[1])).toBe(true);
    expect(isAutoScheduledAnnouncement(sampleAnnouncements[2])).toBe(false);

    const options = buildAnnouncementCategoryOptions(sampleAnnouncements);
    expect(options).toContain('Informasi Umum');
    expect(options).toContain('Gotong Royong');
    expect(options).toContain('Kajian Rutin');
  });

  it('mengurutkan pengumuman yang disematkan di atas serta memfilter kategori dan pencarian', () => {
    const allSorted = filterAndSortAnnouncements(sampleAnnouncements, {
      searchQuery: '',
      categoryFilter: 'all',
    });
    expect(allSorted[0].id).toBe('a2');

    const byCategory = filterAndSortAnnouncements(sampleAnnouncements, {
      searchQuery: '',
      categoryFilter: 'Gotong Royong',
    });
    expect(byCategory.map((a) => a.id)).toEqual(['a3']);

    const byContentSearch = filterAndSortAnnouncements(sampleAnnouncements, {
      searchQuery: 'karpet',
      categoryFilter: 'all',
    });
    expect(byContentSearch.map((a) => a.id)).toEqual(['a3']);
  });

  it('melakukan paginasi dengan aman dan memetakan kategori kustom ke form edit', () => {
    const paged = paginateAnnouncements(sampleAnnouncements, 2, 2);
    expect(paged.paginatedItems.map((a) => a.id)).toEqual(['a3']);
    expect(paged.totalPages).toBe(2);
    expect(paged.safePage).toBe(2);

    const editCustom = announcementToFormValues(sampleAnnouncements[2]);
    expect(editCustom.isCustomCategory).toBe(true);
    expect(editCustom.category).toBe(PUBLIC_INFO_CUSTOM_CATEGORY_VALUE);
    expect(editCustom.customCategory).toBe('Gotong Royong');

    const editPredefined = announcementToFormValues(sampleAnnouncements[0]);
    expect(editPredefined.isCustomCategory).toBe(false);
    expect(editPredefined.category).toBe('Informasi Umum');
  });

  it('memvalidasi skema Zod pengumuman termasuk kategori manual dan membangun payload', () => {
    const defaults = createDefaultPublicInfoFormValues('Admin Masjid');

    const missingContent = publicInfoFormSchema.safeParse({
      ...defaults,
      title: 'Pengumuman',
      content: '   ',
    });
    expect(missingContent.success).toBe(false);

    const missingCustomCategory = publicInfoFormSchema.safeParse({
      ...defaults,
      title: 'Pengumuman',
      content: 'Isi lengkap pengumuman',
      isCustomCategory: true,
      category: PUBLIC_INFO_CUSTOM_CATEGORY_VALUE,
      customCategory: '   ',
    });
    expect(missingCustomCategory.success).toBe(false);

    const validCustom = publicInfoFormSchema.safeParse({
      ...defaults,
      title: '  Kerja Bakti  ',
      content: '  Hadir tepat waktu  ',
      isCustomCategory: true,
      category: PUBLIC_INFO_CUSTOM_CATEGORY_VALUE,
      customCategory: '  Gotong Royong  ',
      author: '   ',
      isPinned: true,
      isPublic: false,
    });
    expect(validCustom.success).toBe(true);
    if (validCustom.success) {
      const payload = buildAnnouncementPayload(validCustom.data);
      expect(payload.title).toBe('Kerja Bakti');
      expect(payload.category).toBe('Gotong Royong');
      expect(payload.author).toBe('Takmir Masjid');
      expect(payload.is_pinned).toBe(true);
      expect(payload.is_public).toBe(false);
    }
  });
});
