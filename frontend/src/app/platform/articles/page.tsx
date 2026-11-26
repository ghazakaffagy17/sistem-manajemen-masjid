import React, { Suspense } from 'react';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { usePlatformArticlesManagement } from '@/app/platform/articles/_hooks/use-platform-articles-management';
import {
  DeletePlatformArticleDialog,
  DetailPlatformArticleDialog,
  PlatformArticleList,
  PlatformArticlePagination,
  PlatformArticleStats,
  PlatformArticleToolbar,
} from '@/app/platform/articles/_components';

const PlatformArticlesRecapContent: React.FC = () => {
  const m = usePlatformArticlesManagement();

  return (
    <div className="w-full space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-[#172033]">
          Rekap &amp; Pantauan Berita, Nasihat &amp; Dakwah
        </h2>
        <p className="mt-0.5 text-sm text-[#64748B]">
          Pantau seluruh publikasi nasihat Islami, ringkasan ceramah, serta berita yang ditulis
          pengurus Admin Masjid di ekosistem IMARUNA.
        </p>
      </div>

      <PlatformArticleStats stats={m.stats} />

      <PlatformArticleToolbar
        searchQuery={m.searchQuery}
        onSearchChange={m.setSearchQuery}
        mosqueFilter={m.mosqueFilter}
        onMosqueFilterChange={m.setMosqueFilter}
        categoryFilter={m.categoryFilter}
        onCategoryFilterChange={m.setCategoryFilter}
        mosques={m.mosques}
        categories={m.categories}
      />

      <PlatformArticleList
        data={m.paginatedArticles}
        totalItems={m.totalItems}
        isLoading={m.isLoading}
        errorMessage={m.errorMessage}
        onRetry={m.retry}
        onViewDetail={m.setDetailTarget}
        onDelete={m.setDeleteTarget}
      />

      <PlatformArticlePagination
        page={m.page}
        totalPages={m.totalPages}
        totalItems={m.totalItems}
        pageSize={m.pageSize}
        onPageChange={m.setPage}
        itemLabel="artikel"
      />

      <DetailPlatformArticleDialog
        isOpen={Boolean(m.detailTarget)}
        article={m.detailTarget}
        onClose={() => m.setDetailTarget(null)}
      />

      <DeletePlatformArticleDialog
        isOpen={Boolean(m.deleteTarget)}
        article={m.deleteTarget}
        onClose={() => m.setDeleteTarget(null)}
        onSuccess={() => {
          void m.refresh();
        }}
      />
    </div>
  );
};

export const PlatformArticlesRecapPage: React.FC = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PlatformArticlesRecapContent />
    </Suspense>
  );
};

export default PlatformArticlesRecapPage;

