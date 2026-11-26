import type React from 'react';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import {
  CreatePublicInfoDialog,
  DeletePublicInfoDialog,
  EditPublicInfoDialog,
  PublicInfoList,
  PublicInfoPagination,
  PublicInfoStats,
  PublicInfoToolbar,
} from './_components';
import { usePublicInfoManagement } from './_hooks/use-public-info-management';

const PublicInfoManagementContent: React.FC = () => {
  const m = usePublicInfoManagement();

  return (
    <div className="w-full space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-[#172033]">
          Informasi Publik &amp; Pengumuman
        </h2>
        <p className="mt-0.5 text-sm text-[#64748B]">
          Terbitkan berita resmi masjid, laporan transparansi, serta pengumuman
          prioritas kepada jamaah.
        </p>
      </div>

      <PublicInfoStats stats={m.stats} />

      <PublicInfoToolbar
        searchQuery={m.searchQuery}
        onSearchChange={m.setSearchQuery}
        categoryFilter={m.categoryFilter}
        onCategoryFilterChange={m.setCategoryFilter}
        categoryOptions={m.categoryOptions}
        onCreateClick={m.openCreate}
      />

      <PublicInfoList
        data={m.paginatedItems}
        totalItems={m.totalItems}
        isLoading={m.isLoading}
        errorMessage={m.errorMessage}
        onRetry={m.retry}
        onEdit={m.openEdit}
        onDelete={m.openDelete}
      />

      <PublicInfoPagination
        page={m.page}
        totalPages={m.totalPages}
        totalItems={m.totalItems}
        pageSize={m.pageSize}
        onPageChange={m.setPage}
      />

      <CreatePublicInfoDialog
        isOpen={m.createOpen}
        mosqueId={m.mosqueId}
        defaultAuthor={m.defaultAuthor}
        onClose={m.closeCreate}
        onSuccess={m.refresh}
      />

      <EditPublicInfoDialog
        isOpen={Boolean(m.editTarget)}
        target={m.editTarget}
        mosqueId={m.mosqueId}
        onClose={m.closeEdit}
        onSuccess={m.refresh}
      />

      <DeletePublicInfoDialog
        isOpen={Boolean(m.deleteTarget)}
        target={m.deleteTarget}
        mosqueId={m.mosqueId}
        onClose={m.closeDelete}
        onSuccess={m.refresh}
      />
    </div>
  );
};

export const PublicInfoManagementPage: React.FC = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PublicInfoManagementContent />
    </Suspense>
  );
};

export default PublicInfoManagementPage;
