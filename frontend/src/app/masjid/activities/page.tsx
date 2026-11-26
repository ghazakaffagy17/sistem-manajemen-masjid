import type React from 'react';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import {
  ActivityList,
  ActivityPagination,
  ActivityStats,
  ActivityToolbar,
  CancelActivityDialog,
  CreateActivityDialog,
  DeleteActivityDialog,
  EditActivityDialog,
} from './_components';
import { useActivitiesManagement } from './_hooks/use-activities-management';

const ActivityManagementContent: React.FC = () => {
  const m = useActivitiesManagement();

  return (
    <div className="w-full space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-[#172033]">
          Manajemen Kegiatan &amp; Kajian Masjid
        </h2>
        <p className="mt-0.5 text-sm text-[#64748B]">
          Kelola seluruh agenda kegiatan, jadwal kajian rutin &amp; tematik,
          tabligh akbar, serta pendaftaran online jamaah dalam satu modul
          terpadu.
        </p>
      </div>

      <ActivityToolbar
        searchQuery={m.searchQuery}
        onSearchChange={m.setSearchQuery}
        categoryFilter={m.categoryFilter}
        onCategoryFilterChange={m.setCategoryFilter}
        categoryOptions={m.categoryOptions}
        statusFilter={m.statusFilter}
        onStatusFilterChange={m.setStatusFilter}
        onCreateClick={m.openCreate}
      />

      <ActivityStats
        stats={m.stats}
        statusFilter={m.statusFilter}
        onStatusFilterChange={m.setStatusFilter}
      />

      <ActivityList
        data={m.paginatedItems}
        totalItems={m.totalItems}
        isLoading={m.isLoading}
        errorMessage={m.errorMessage}
        onRetry={m.retry}
        restoringId={m.restoringId}
        onCancel={m.openCancel}
        onRestore={(item) => {
          void m.handleRestore(item);
        }}
        onEdit={m.openEdit}
        onDelete={m.openDelete}
      />

      <ActivityPagination
        page={m.page}
        totalPages={m.totalPages}
        totalItems={m.totalItems}
        pageSize={m.pageSize}
        onPageChange={m.setPage}
      />

      <CreateActivityDialog
        isOpen={m.createOpen}
        mosqueId={m.mosqueId}
        categoryOptions={m.categoryOptions}
        onClose={m.closeCreate}
        onSuccess={m.refresh}
      />

      <EditActivityDialog
        isOpen={Boolean(m.editTarget)}
        target={m.editTarget}
        mosqueId={m.mosqueId}
        categoryOptions={m.categoryOptions}
        onClose={m.closeEdit}
        onSuccess={m.refresh}
      />

      <CancelActivityDialog
        isOpen={Boolean(m.cancelTarget)}
        target={m.cancelTarget}
        mosqueId={m.mosqueId}
        onClose={m.closeCancel}
        onSuccess={m.refresh}
      />

      <DeleteActivityDialog
        isOpen={Boolean(m.deleteTarget)}
        target={m.deleteTarget}
        mosqueId={m.mosqueId}
        onClose={m.closeDelete}
        onSuccess={m.refresh}
      />
    </div>
  );
};

export const ActivityManagementPage: React.FC = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ActivityManagementContent />
    </Suspense>
  );
};

export default ActivityManagementPage;
