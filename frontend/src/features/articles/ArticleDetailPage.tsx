import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Compass,
  Newspaper,
  Share2,
  User,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { EmptyStateView } from '@/components/common/EmptyStateView';
import { ShareArticleModal } from '@/components/common/ShareArticleModal';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { articleService } from '@/services/endpoints/articleService';
import { useAuthStore } from '@/stores/useAuthStore';
import { formatDateTimeID } from '@/utils/formatters';

interface ArticleDetailLocationState {
  from?: string;
}

export const ArticleDetailPage: React.FC = () => {
  const { slugOrId = '' } = useParams<{ slugOrId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const [shareOpen, setShareOpen] = useState(false);

  const {
    data: article,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['public-article-detail', slugOrId],
    queryFn: () => articleService.getPublicBySlugOrId(slugOrId),
    enabled: Boolean(slugOrId),
    retry: false,
  });

  useEffect(() => {
    const previousTitle = document.title;
    if (article?.title) {
      document.title = `${article.title} — Berita & Dakwah IMARUNA`;
    }
    return () => {
      document.title = previousTitle;
    };
  }, [article?.title]);

  const locationState = location.state as ArticleDetailLocationState | null;
  const backPath =
    locationState?.from ||
    (user?.role === 'JEMAAH'
      ? '/jamaah?tab=news'
      : user?.role === 'ADMIN_MASJID'
        ? '/masjid/news'
        : '/berita-dakwah');

  const paragraphs = article
    ? article.content
        .split(/\n\s*\n/)
        .map((chunk) => chunk.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="imaruna-page-bg min-h-screen w-full text-[#172033]">
      <header className="sticky top-0 z-30 w-full border-b border-slate-200/70 bg-white/75 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link to="/" className="inline-flex items-center">
            <BrandLogo subtitleText="Berita, Nasihat & Dakwah IMARUNA" compact />
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {user?.role === 'JEMAAH' ? (
              <Link
                to="/jamaah?tab=news"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B5137]/25 bg-[#E8F4ED] px-3 py-1.5 text-xs font-bold text-[#0B5137] hover:bg-[#d7ecdf]"
              >
                <Newspaper className="h-3.5 w-3.5" /> Portal Jamaah
              </Link>
            ) : (
              <>
                <Link
                  to="/portal-publik"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#64748B] hover:text-[#172033]"
                >
                  <Compass className="h-3.5 w-3.5" /> Portal Publik
                </Link>
                <Link
                  to="/login/jamaah"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B5137]/25 bg-[#E8F4ED] px-3 py-1.5 text-xs font-bold text-[#0B5137] hover:bg-[#d7ecdf]"
                >
                  Masuk Jamaah
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate(backPath)}
            className="bg-white"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Berita &amp; Dakwah
          </Button>

          {article && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setShareOpen(true)}
            >
              <Share2 className="h-4 w-4" /> Bagikan Artikel
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="h-64 w-full animate-pulse rounded-xl bg-slate-200/70" />
            <div className="h-7 w-3/4 animate-pulse rounded-lg bg-slate-200/70" />
            <div className="h-4 w-1/2 animate-pulse rounded-lg bg-slate-200/70" />
            <div className="space-y-2 pt-2">
              <div className="h-4 w-full animate-pulse rounded bg-slate-200/70" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-200/70" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200/70" />
            </div>
          </div>
        ) : isError || !article ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <EmptyStateView
              title="Artikel Tidak Tersedia atau Belum Dipublikasikan"
              description="Artikel yang Anda cari mungkin masih berstatus draf, telah ditarik dari publikasi, atau dihapus oleh takmir masjid."
              actionLabel="Kembali ke Berita & Dakwah"
              onAction={() => navigate(backPath)}
            />
          </div>
        ) : (
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            {article.image_url && (
              <div className="border-b border-slate-100 bg-slate-50">
                <img
                  src={article.image_url}
                  alt={article.title}
                  fetchPriority="high"
                  className="max-h-[22rem] w-full object-cover sm:max-h-[28rem] lg:max-h-[32rem]"
                />
              </div>
            )}

            <div className="space-y-6 p-5 sm:p-8">
              <div className="space-y-4 border-b border-slate-100 pb-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge label={article.category} tone="info" />
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4ED] px-3 py-1 text-xs font-bold text-[#0B5137]">
                    <Building2 className="h-3.5 w-3.5" />
                    {article.mosque_name || 'Masjid IMARUNA'}
                    {article.mosque_city ? ` • ${article.mosque_city}` : ''}
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-[#172033] sm:text-3xl">
                  {article.title}
                </h1>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#64748B] sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#172033]">
                    <User className="h-4 w-4 text-[#0B5137]" />
                    {article.author_name}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 text-[#0B5137]" />
                    {formatDateTimeID(article.created_at)}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {(paragraphs.length > 0 ? paragraphs : [article.content]).map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="whitespace-pre-line text-sm leading-relaxed text-[#172033] sm:text-base sm:leading-7"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(backPath)}
                >
                  <ArrowLeft className="h-4 w-4" /> Kembali ke Berita &amp; Dakwah
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setShareOpen(true)}
                >
                  <Share2 className="h-4 w-4" /> Bagikan Artikel
                </Button>
              </div>
            </div>
          </article>
        )}
      </main>

      <ShareArticleModal
        open={shareOpen}
        article={article ?? null}
        onClose={() => setShareOpen(false)}
      />
    </div>
  );
};

export default ArticleDetailPage;

