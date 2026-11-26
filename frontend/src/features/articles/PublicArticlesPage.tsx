import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Compass, Newspaper, Search, Share2 } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { EmptyStateView } from '@/components/common/EmptyStateView';
import { ShareArticleModal } from '@/components/common/ShareArticleModal';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { articleService } from '@/services/endpoints/articleService';
import { useAuthStore } from '@/stores/useAuthStore';
import type { MosqueArticle } from '@/types';
import { ARTICLE_CATEGORIES, formatDateTimeID } from '@/utils/formatters';

export const PublicArticlesPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sharingArticle, setSharingArticle] = useState<MosqueArticle | null>(null);

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ['public-articles'],
    queryFn: () => articleService.listPublic(),
  });

  const categoryOptions = useMemo(() => {
    const set = new Set<string>(ARTICLE_CATEGORIES);
    for (const art of articles) {
      if (art.category) set.add(art.category);
    }
    return Array.from(set);
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const matchCat = categoryFilter === 'all' || a.category === categoryFilter;
      const matchSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.content.toLowerCase().includes(q) ||
        a.author_name.toLowerCase().includes(q) ||
        (a.mosque_name ?? '').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [articles, categoryFilter, searchQuery]);

  const openArticleDetail = (article: MosqueArticle) => {
    const target = encodeURIComponent(article.slug?.trim() || article.id);
    navigate(`/berita-dakwah/${target}`, { state: { from: '/berita-dakwah' } });
  };

  return (
    <div className="imaruna-page-bg min-h-screen w-full text-[#172033]">
      <header className="sticky top-0 z-30 w-full border-b border-slate-200/70 bg-white/75 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="inline-flex items-center">
            <BrandLogo subtitleText="Berita, Nasihat & Dakwah Publik" compact />
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {user?.role === 'JEMAAH' ? (
              <Link
                to="/jamaah?tab=news"
                className="rounded-lg border border-[#0F6B48]/25 bg-[#E8F4ED] px-3.5 py-2 text-xs font-bold text-[#0B5137] hover:bg-[#d7ecdf]"
              >
                Portal Jamaah
              </Link>
            ) : (
              <Link
                to="/login/jamaah"
                className="rounded-lg border border-[#0F6B48]/25 bg-[#E8F4ED] px-3.5 py-2 text-xs font-bold text-[#0B5137] hover:bg-[#d7ecdf]"
              >
                Masuk KTA Jamaah
              </Link>
            )}
            <Link
              to="/portal-publik"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:text-[#172033]"
            >
              <Compass className="h-3.5 w-3.5" /> Portal Publik
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:text-[#172033]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Beranda
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="rounded-2xl bg-gradient-to-r from-[#0B5137] via-[#0F6B48] to-[#168354] p-6 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-50">
                <Newspaper className="h-3.5 w-3.5" /> Pustaka Dakwah &amp; Berita Masjid
              </span>
              <h1 className="mt-2.5 text-2xl font-extrabold">Berita &amp; Dakwah IMARUNA</h1>
              <p className="mt-1 text-sm text-emerald-100">
                Baca nasihat Islami, ringkasan ceramah, dan kabar kegiatan masjid terpercaya yang dapat langsung dibagikan.
              </p>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul nasihat, ceramah, masjid, atau penulis..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-[#0F6B48] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter kategori berita dakwah"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033]"
          >
            <option value="all">Semua Kategori</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="h-64 animate-pulse rounded-2xl bg-slate-200/70" />
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <EmptyStateView
            title="Belum ada artikel berita atau dakwah"
            description="Artikel yang diterbitkan takmir masjid akan tampil di halaman ini."
          />
        ) : (
          <div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredArticles.map((art) => (
              <article
                key={art.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-[#0F6B48]/40"
              >
                <div>
                  {art.image_url ? (
                    <img
                      src={art.image_url}
                      alt={art.title}
                      loading="lazy"
                      className="h-44 w-full border-b border-slate-100 object-cover"
                    />
                  ) : (
                    <div className="flex h-36 w-full items-center justify-center border-b border-slate-100 bg-gradient-to-br from-[#E8F4ED] to-emerald-50 text-[#0F6B48]">
                      <Newspaper className="h-10 w-10 opacity-70" />
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusBadge label={art.category} tone="info" />
                      <span className="text-[11px] font-bold text-[#0F6B48]">
                        {art.mosque_name}
                      </span>
                    </div>
                    <h2 className="mt-3 line-clamp-2 text-base font-extrabold text-[#172033]">
                      <button
                        type="button"
                        onClick={() => openArticleDetail(art)}
                        className="text-left hover:text-[#0F6B48]"
                      >
                        {art.title}
                      </button>
                    </h2>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#64748B]">
                      {art.content}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3.5">
                  <div className="text-[11px] text-[#64748B]">
                    <div className="font-semibold text-[#172033]">{art.author_name}</div>
                    <div>{formatDateTimeID(art.created_at)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSharingArticle(art)}
                      aria-label={`Bagikan ${art.title}`}
                    >
                      <Share2 className="h-3.5 w-3.5" /> Bagikan
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openArticleDetail(art)}
                    >
                      Baca Selengkapnya
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <ShareArticleModal
        open={Boolean(sharingArticle)}
        article={sharingArticle}
        onClose={() => setSharingArticle(null)}
      />
    </div>
  );
};

export default PublicArticlesPage;

