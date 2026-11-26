import React, { Suspense } from 'react';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { ShareArticleModal } from '@/components/common/ShareArticleModal';
import {
  ArticleList,
  ArticlePagination,
  ArticleStats,
  ArticleToolbar,
  CreateArticleDialog,
  DeleteArticleDialog,
  DetailArticleDialog,
  EditArticleDialog,
} from './_components';
import { useArticlesManagement } from './_hooks/use-articles-management';

const ArticleManagementContent: React.FC = () => {
  const m = useArticlesManagement();

  return (
    <div className="w-full space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-[#172033]">
          Berita, Nasihat &amp; Dakwah Islam
        </h2>
        <p className="mt-0.5 text-sm text-[#64748B]">
          Tuliskan nasihat Islami, ringkasan ceramah, serta berita seputar masjid dan dunia Islam
          lengkap dengan foto untuk dibaca jamaah terdaftar.
        </p>
      </div>

      <ArticleStats stats={m.stats} />

      <ArticleToolbar
        searchQuery={m.searchQuery}
        onSearchChange={m.setSearchQuery}
        categoryFilter={m.categoryFilter}
        onCategoryFilterChange={m.setCategoryFilter}
        categoryOptions={m.categoryOptions}
        onCreate={() => m.setCreateOpen(true)}
      />

      <ArticleList
        data={m.paginatedArticles}
        totalItems={m.totalItems}
        isLoading={m.isLoading}
        errorMessage={m.errorMessage}
        onRetry={m.retry}
        onPreview={m.setDetailTarget}
        onShare={m.setShareTarget}
        onEdit={m.setEditTarget}
        onDelete={m.setDeleteTarget}
      />

      <ArticlePagination
        page={m.page}
        totalPages={m.totalPages}
        totalItems={m.totalItems}
        pageSize={m.pageSize}
        onPageChange={m.setPage}
      />

      <CreateArticleDialog
        isOpen={m.createOpen}
        mosqueId={m.mosqueId}
        defaultAuthorName={m.defaultAuthorName}
        onClose={() => m.setCreateOpen(false)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <EditArticleDialog
        isOpen={Boolean(m.editTarget)}
        mosqueId={m.mosqueId}
        article={m.editTarget}
        defaultAuthorName={m.defaultAuthorName}
        onClose={() => m.setEditTarget(null)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <DetailArticleDialog
        isOpen={Boolean(m.detailTarget)}
        article={m.detailTarget}
        onClose={() => m.setDetailTarget(null)}
        onShare={(article) => {
          m.setDetailTarget(null);
          m.setShareTarget(article);
        }}
      />

      <ShareArticleModal
        open={Boolean(m.shareTarget)}
        article={m.shareTarget}
        onClose={() => m.setShareTarget(null)}
      />

      <DeleteArticleDialog
        isOpen={Boolean(m.deleteTarget)}
        mosqueId={m.mosqueId}
        article={m.deleteTarget}
        onClose={() => m.setDeleteTarget(null)}
        onSuccess={() => {
          void m.refresh();
        }}
      />
    </div>
  );
};

export const ArticleManagementPage: React.FC = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ArticleManagementContent />
    </Suspense>
  );
};

export default ArticleManagementPage;
