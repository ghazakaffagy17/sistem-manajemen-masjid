import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FormFields } from '@/app/masjid/articles/_components/form-fields';
import { ShareArticleModal } from '@/components/common/ShareArticleModal';
import { ArticleDetailPage } from '@/features/articles/ArticleDetailPage';
import { MAX_ARTICLE_IMAGE_BYTES } from '@/lib/schemas/articles.schema';
import { articleService } from '@/services/endpoints/articleService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import type { MosqueArticle } from '@/types';
import {
  buildArticlePermanentUrl,
  buildArticleShareText,
  buildArticleSlug,
  buildFacebookShareUrl,
  buildTelegramShareUrl,
  buildWhatsAppShareUrl,
  isLocalhostUrl,
} from '@/utils/shareArticle';

const sampleArticle: MosqueArticle = {
  id: 'art-uuid-001',
  slug: 'keutamaan-memakmurkan-masjid',
  mosque_id: 'msq-1',
  mosque_name: 'Masjid Raden Patah',
  mosque_city: 'Kota Malang',
  title: 'Keutamaan Memakmurkan Masjid',
  category: 'Nasihat Islami',
  content: 'Paragraf pertama tentang memakmurkan masjid.\n\nParagraf kedua tentang adab berjamaah.',
  author_name: 'Mikail Afghan',
  image_url: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  is_published: true,
  created_at: '2026-11-26T08:00:00Z',
};

describe('Permanent link & helper berbagi artikel', () => {
  it('membangun slug, URL permanen publik, dan tautan WhatsApp / Facebook / Telegram dengan tepat', () => {
    expect(buildArticleSlug('Keutamaan Memakmurkan Masjid di Era Modern!')).toBe(
      'keutamaan-memakmurkan-masjid-di-era-modern',
    );

    const permanentUrl = buildArticlePermanentUrl(sampleArticle, 'https://imaruna.id');
    expect(permanentUrl).toBe('https://imaruna.id/berita-dakwah/keutamaan-memakmurkan-masjid');
    expect(isLocalhostUrl(permanentUrl)).toBe(false);
    expect(isLocalhostUrl('http://localhost:5173/berita-dakwah/abc')).toBe(true);

    const waText = buildArticleShareText(sampleArticle.title, permanentUrl);
    expect(waText).toBe('Keutamaan Memakmurkan Masjid\n\nhttps://imaruna.id/berita-dakwah/keutamaan-memakmurkan-masjid');

    const waUrl = buildWhatsAppShareUrl(sampleArticle.title, permanentUrl);
    expect(waUrl).toContain('https://wa.me/?text=');
    expect(decodeURIComponent(waUrl.split('text=')[1])).toBe(waText);

    const fbUrl = buildFacebookShareUrl(permanentUrl, sampleArticle.title);
    expect(fbUrl).toContain('https://www.facebook.com/sharer/sharer.php?u=');
    expect(decodeURIComponent(fbUrl)).toContain(permanentUrl);

    const tgUrl = buildTelegramShareUrl(sampleArticle.title, permanentUrl);
    expect(tgUrl).toContain('https://t.me/share/url?');
    expect(decodeURIComponent(tgUrl)).toContain(permanentUrl);
    expect(decodeURIComponent(tgUrl)).toContain(sampleArticle.title);
  });
});

describe('ShareArticleModal ("Bagikan Artikel Ini")', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAppStore.setState({ toasts: [] });
  });

  it('menampilkan judul modal, menyalin link artikel, dan membuka share WhatsApp, Facebook, Telegram, & Instagram', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });
    Object.defineProperty(navigator, 'share', {
      value: undefined,
      configurable: true,
    });
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    render(<ShareArticleModal open={true} article={sampleArticle} onClose={vi.fn()} />);

    expect(screen.getByText('Bagikan Artikel Ini')).toBeInTheDocument();

    const copyBtn = screen.getByRole('button', { name: /Salin Link Artikel/i });
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith(
        expect.stringContaining('/berita-dakwah/keutamaan-memakmurkan-masjid'),
      );
    });
    expect(copyBtn).not.toBeDisabled();
    expect(useAppStore.getState().toasts.some((t) => t.message === 'Link artikel berhasil disalin')).toBe(
      true,
    );

    fireEvent.click(screen.getByRole('button', { name: /WhatsApp/i }));
    expect(openSpy).toHaveBeenLastCalledWith(
      expect.stringContaining('https://wa.me/?text='),
      '_blank',
      'noopener,noreferrer',
    );

    fireEvent.click(screen.getByRole('button', { name: /Facebook/i }));
    expect(openSpy).toHaveBeenLastCalledWith(
      expect.stringContaining('https://www.facebook.com/sharer/sharer.php'),
      '_blank',
      'noopener,noreferrer',
    );

    fireEvent.click(screen.getByRole('button', { name: /Telegram/i }));
    expect(openSpy).toHaveBeenLastCalledWith(
      expect.stringContaining('https://t.me/share/url'),
      '_blank',
      'noopener,noreferrer',
    );

    fireEvent.click(screen.getByRole('button', { name: /Instagram/i }));
    await waitFor(() => {
      expect(openSpy).toHaveBeenLastCalledWith(
        'https://www.instagram.com/',
        '_blank',
        'noopener,noreferrer',
      );
    });
  });

  it('menggunakan Web Share API saat Instagram diklik pada perangkat yang mendukung', async () => {
    const shareMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', {
      value: shareMock,
      configurable: true,
    });

    render(<ShareArticleModal open={true} article={sampleArticle} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Instagram/i }));

    await waitFor(() => {
      expect(shareMock).toHaveBeenCalledWith(
        expect.objectContaining({
          title: sampleArticle.title,
          url: expect.stringContaining('/berita-dakwah/keutamaan-memakmurkan-masjid'),
        }),
      );
    });
  });
});

describe('FormFields upload foto 10 MB, preview, ganti, dan hapus', () => {
  it('menampilkan info maksimal 10 MB, menolak file > 10 MB / format tidak didukung, serta menampilkan preview & tombol ganti/hapus', async () => {
    const onChange = vi.fn();
    const onPhotoValidationError = vi.fn();

    const { rerender } = render(
      <FormFields
        values={{
          title: 'Judul',
          category: 'Nasihat Islami',
          is_custom_category: false,
          custom_category: '',
          author_name: 'Admin',
          content: 'Isi artikel',
          image_url: null,
          is_published: true,
        }}
        errors={{}}
        onChange={onChange}
        onPhotoValidationError={onPhotoValidationError}
      />,
    );

    expect(screen.getAllByText(/maksimal 10 MB/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/JPG, JPEG, PNG, WEBP/i)).toBeInTheDocument();

    const fileInput = screen.getByLabelText('Unggah foto artikel');

    const badFile = new File(['abc'], 'anim.gif', { type: 'image/gif' });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    await waitFor(() => {
      expect(onPhotoValidationError).toHaveBeenCalledWith(
        expect.stringContaining('Format foto tidak didukung'),
      );
    });
    expect(screen.getByRole('alert')).toHaveTextContent('JPG, JPEG, PNG, atau WEBP');

    const bigFile = new File(['x'], 'besar.jpg', { type: 'image/jpeg' });
    Object.defineProperty(bigFile, 'size', { value: MAX_ARTICLE_IMAGE_BYTES + 1024 });
    fireEvent.change(fileInput, { target: { files: [bigFile] } });
    await waitFor(() => {
      expect(onPhotoValidationError).toHaveBeenLastCalledWith(expect.stringContaining('10 MB'));
    });

    rerender(
      <FormFields
        values={{
          title: 'Judul',
          category: 'Nasihat Islami',
          is_custom_category: false,
          custom_category: '',
          author_name: 'Admin',
          content: 'Isi artikel',
          image_url: sampleArticle.image_url,
          is_published: true,
        }}
        errors={{}}
        onChange={onChange}
        onPhotoValidationError={onPhotoValidationError}
      />,
    );

    expect(screen.getByAltText('Pratinjau foto artikel')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ganti Foto/i })).toBeInTheDocument();
    const removeBtn = screen.getByRole('button', { name: /Hapus Foto/i });
    fireEvent.click(removeBtn);
    expect(onChange).toHaveBeenCalledWith('image_url', null);
  });
});

describe('ArticleDetailPage publik tanpa login & penolakan artikel draft', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.getState().clearSession();
  });

  it('menampilkan artikel lengkap saat link permanen dibuka tanpa login dan menolak artikel draft (404)', async () => {
    const spy = vi
      .spyOn(articleService, 'getPublicBySlugOrId')
      .mockResolvedValueOnce(sampleArticle)
      .mockRejectedValueOnce(new Error('Artikel tidak ditemukan atau belum dipublikasikan.'));

    const qc1 = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { unmount } = render(
      <QueryClientProvider client={qc1}>
        <MemoryRouter initialEntries={['/berita-dakwah/keutamaan-memakmurkan-masjid']}>
          <Routes>
            <Route path="/berita-dakwah/:slugOrId" element={<ArticleDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: sampleArticle.title })).toBeInTheDocument();
    });
    expect(spy).toHaveBeenCalledWith('keutamaan-memakmurkan-masjid');
    expect(screen.getByAltText(sampleArticle.title)).toBeInTheDocument();
    expect(screen.getByText('Nasihat Islami')).toBeInTheDocument();
    expect(screen.getByText(/Masjid Raden Patah/)).toBeInTheDocument();
    expect(screen.getByText('Mikail Afghan')).toBeInTheDocument();
    expect(screen.getByText(/Paragraf pertama tentang memakmurkan masjid/)).toBeInTheDocument();
    expect(screen.getByText(/Paragraf kedua tentang adab berjamaah/)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Bagikan Artikel/i }).length).toBeGreaterThanOrEqual(
      1,
    );
    expect(
      screen.getAllByRole('button', { name: /Kembali ke Berita & Dakwah/i }).length,
    ).toBeGreaterThanOrEqual(1);

    unmount();

    const qc2 = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc2}>
        <MemoryRouter initialEntries={['/berita-dakwah/artikel-draft-rahasia']}>
          <Routes>
            <Route path="/berita-dakwah/:slugOrId" element={<ArticleDetailPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(
        screen.getByText('Artikel Tidak Tersedia atau Belum Dipublikasikan'),
      ).toBeInTheDocument();
    });
  });
});

