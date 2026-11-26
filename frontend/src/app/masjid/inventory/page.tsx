import React, { Suspense } from 'react';
import { DocumentViewerModal } from '@/components/common/DocumentViewerModal';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import type { Mosque } from '@/types';
import {
  CreateInventoryDialog,
  DeleteInventoryDialog,
  DetailInventoryDialog,
  EditInventoryDialog,
  InventoryList,
  InventoryPagination,
  InventoryStats,
  InventoryToolbar,
} from './_components';
import { useInventoryManagement } from './_hooks/use-inventory-management';

export interface InventoryManagementPageProps {
  mosqueId?: string;
  mosque?: Mosque | null;
}

const InventoryManagementContent: React.FC<InventoryManagementPageProps> = ({
  mosqueId,
  mosque,
}) => {
  const m = useInventoryManagement({ mosqueId, mosque });
  const isStandalone = mosqueId === undefined;

  return (
    <div className="space-y-5">
      {isStandalone && (
        <div>
          <h2 className="text-2xl font-black tracking-tight text-[#172033]">
            Manajemen Inventaris Masjid
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Pencatatan dan pemantauan aset serta kondisi barang sarana prasarana milik masjid.
          </p>
        </div>
      )}

      <InventoryStats summary={m.summary} />

      <InventoryToolbar
        searchQuery={m.searchQuery}
        onSearchChange={m.setSearchQuery}
        locationFilter={m.locationFilter}
        onLocationFilterChange={m.setLocationFilter}
        locationOptions={m.locationOptions}
        conditionFilter={m.conditionFilter}
        onConditionFilterChange={m.setConditionFilter}
        statusFilter={m.statusFilter}
        onStatusFilterChange={m.setStatusFilter}
        onPreviewCombinedPdf={m.openCombinedPdfPreview}
        onCreate={() => m.setCreateOpen(true)}
      />

      <InventoryList
        data={m.paginatedReports}
        totalItems={m.totalItems}
        isLoading={m.isLoading}
        errorMessage={m.errorMessage}
        onRetry={m.retry}
        onCreate={() => m.setCreateOpen(true)}
        onDetail={m.setDetailTarget}
        onPreviewPdf={m.openSinglePdfPreview}
        onEdit={m.setEditTarget}
        onDelete={m.setDeleteTarget}
      />

      <InventoryPagination
        page={m.page}
        totalPages={m.totalPages}
        totalItems={m.totalItems}
        pageSize={m.pageSize}
        onPageChange={m.setPage}
      />

      <CreateInventoryDialog
        isOpen={m.createOpen}
        mosqueId={m.mosqueId}
        mosqueName={m.mosqueDisplayName}
        defaultInspectorName={m.defaultInspectorName}
        locationOptions={m.locationOptions}
        onClose={() => m.setCreateOpen(false)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <EditInventoryDialog
        isOpen={Boolean(m.editTarget)}
        mosqueId={m.mosqueId}
        mosqueName={m.mosqueDisplayName}
        defaultInspectorName={m.defaultInspectorName}
        locationOptions={m.locationOptions}
        report={m.editTarget}
        onClose={() => m.setEditTarget(null)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <DetailInventoryDialog
        isOpen={Boolean(m.detailTarget)}
        report={m.detailTarget}
        onClose={() => m.setDetailTarget(null)}
        onPrintPdf={m.openSinglePdfPreview}
      />

      <DeleteInventoryDialog
        isOpen={Boolean(m.deleteTarget)}
        mosqueId={m.mosqueId}
        report={m.deleteTarget}
        onClose={() => m.setDeleteTarget(null)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <DocumentViewerModal
        open={Boolean(m.pdfPreviewTarget)}
        onClose={m.closePdfPreview}
        title={m.pdfPreviewTarget?.title ?? ''}
        subtitle={`Masjid: ${m.mosque?.name || 'IMARUNA'}`}
        pdfBlob={m.pdfPreviewTarget?.blob ?? null}
        filename={m.pdfPreviewTarget?.filename ?? 'inventaris.pdf'}
      />
    </div>
  );
};

export const InventoryManagementPage: React.FC<InventoryManagementPageProps> = (props) => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <InventoryManagementContent {...props} />
    </Suspense>
  );
};

export default InventoryManagementPage;
