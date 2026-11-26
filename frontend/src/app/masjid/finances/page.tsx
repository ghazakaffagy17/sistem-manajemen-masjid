import React, { Suspense } from 'react';
import { Boxes, Wallet } from 'lucide-react';
import { InventoryManagementPage } from '@/app/masjid/inventory/page';
import { DocumentViewerModal } from '@/components/common/DocumentViewerModal';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import {
  CreateFinanceDialog,
  DeleteFinanceDialog,
  FinanceList,
  FinancePagination,
  FinanceStats,
  FinanceToolbar,
} from './_components';
import { useFinancesManagement } from './_hooks/use-finances-management';

const FinanceManagementContent: React.FC = () => {
  const m = useFinancesManagement();

  return (
    <div className="w-full space-y-6">
      {/* Top Header & Navigation Tabs */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-[#172033]">
            {m.activeTab === 'cash'
              ? 'Manajemen Keuangan & Kas Masjid'
              : 'Manajemen Inventaris Masjid'}
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            {m.activeTab === 'cash'
              ? 'Pembukuan pemasukan infaq/zakat serta pengeluaran operasional masjid secara transparan.'
              : 'Pencatatan dan pemantauan aset serta kondisi barang sarana prasarana milik masjid.'}
          </p>
        </div>

        {/* Feature Tabs: Kas Masjid & Inventaris Masjid */}
        <div className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-100 p-1.5 sm:self-auto">
          <button
            type="button"
            onClick={() => m.setActiveTab('cash')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-all ${
              m.activeTab === 'cash'
                ? 'bg-white text-[#0F6B48] shadow-sm'
                : 'text-slate-600 hover:text-[#172033]'
            }`}
          >
            <Wallet className="h-4 w-4" />
            Kas Masjid
          </button>

          {m.isInventoryEnabled && (
            <button
              type="button"
              onClick={() => m.setActiveTab('inventory')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-all ${
                m.activeTab === 'inventory'
                  ? 'bg-white text-[#0F6B48] shadow-sm'
                  : 'text-slate-600 hover:text-[#172033]'
              }`}
            >
              <Boxes className="h-4 w-4" />
              Inventaris Masjid
            </button>
          )}
        </div>
      </div>

      {/* Render Active Tab Content */}
      {m.activeTab === 'inventory' && m.isInventoryEnabled ? (
        <InventoryManagementPage mosqueId={m.mosqueId} mosque={m.mosque} />
      ) : (
        <div className="space-y-6">
          <FinanceStats
            stats={m.activeStats}
            periodFilter={m.periodFilter}
            periodLabel={m.currentPeriodLabel}
          />

          <FinanceToolbar
            periodFilter={m.periodFilter}
            onPeriodFilterChange={m.setPeriodFilter}
            customStartDate={m.customStartDate}
            onCustomStartDateChange={m.setCustomStartDate}
            customEndDate={m.customEndDate}
            onCustomEndDateChange={m.setCustomEndDate}
            onPreviewIncomePdf={m.openIncomePdfPreview}
            onPreviewExpensePdf={m.openExpensePdfPreview}
            onPreviewCombinedPdf={m.openCombinedPdfPreview}
            searchQuery={m.searchQuery}
            onSearchChange={m.setSearchQuery}
            typeFilter={m.typeFilter}
            onTypeFilterChange={m.setTypeFilter}
            onCreate={() => m.openCreateModal('income')}
          />

          <FinanceList
            data={m.paginatedRecords}
            totalItems={m.totalItems}
            isLoading={m.isLoading}
            errorMessage={m.errorMessage}
            onRetry={m.retry}
            onDelete={m.setDeleteTarget}
          />

          <FinancePagination
            page={m.page}
            totalPages={m.totalPages}
            totalItems={m.totalItems}
            pageSize={m.pageSize}
            onPageChange={m.setPage}
          />

          <CreateFinanceDialog
            isOpen={m.createOpen}
            mosqueId={m.mosqueId}
            defaultRecordedBy={m.defaultRecordedBy}
            initialType={m.createInitialType}
            onClose={m.closeCreateModal}
            onSuccess={() => {
              void m.refresh();
            }}
          />

          <DeleteFinanceDialog
            isOpen={Boolean(m.deleteTarget)}
            mosqueId={m.mosqueId}
            record={m.deleteTarget}
            onClose={() => m.setDeleteTarget(null)}
            onSuccess={() => {
              void m.refresh();
            }}
          />

          <DocumentViewerModal
            open={Boolean(m.pdfPreviewTarget)}
            onClose={m.closePdfPreview}
            pdfBlob={m.pdfPreviewTarget?.blob ?? null}
            title={m.pdfPreviewTarget?.title ?? ''}
            filename={m.pdfPreviewTarget?.filename ?? 'laporan-keuangan.pdf'}
          />
        </div>
      )}
    </div>
  );
};

export const FinanceManagementPage: React.FC = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FinanceManagementContent />
    </Suspense>
  );
};

export default FinanceManagementPage;
