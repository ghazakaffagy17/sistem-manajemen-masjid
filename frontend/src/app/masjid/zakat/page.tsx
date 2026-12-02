import React, { Suspense, useState } from 'react';
import { HeartHandshake, QrCode, Settings } from 'lucide-react';
import { DocumentViewerModal } from '@/components/common/DocumentViewerModal';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { ZakatPaymentModal } from '@/components/common/ZakatPaymentModal';
import { Button } from '@/components/ui/Button';
import {
  CreateZakatDialog,
  DeleteZakatDialog,
  EditZakatDialog,
  ZakatDetailDialog,
  ZakatList,
  ZakatPagination,
  ZakatQrisSettingsDialog,
  ZakatStats,
  ZakatToolbar,
} from './_components';
import { useZakatManagement } from './_hooks/use-zakat-management';

const ZakatManagementContent: React.FC = () => {
  const m = useZakatManagement();
  const [qrisPreviewOpen, setQrisPreviewOpen] = useState(false);
  const [qrisSettingsOpen, setQrisSettingsOpen] = useState(false);

  return (
    <div className="w-full space-y-6">
      {/* Header Modul Zakat */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight text-[#172033]">
              Sistem Manajemen Zakat (UPZ Masjid)
            </h2>
            <p className="mt-0.5 text-sm text-[#64748B]">
              Pengelolaan Zakat Fitrah (beras & uang), Zakat Mal (2,5%), Fidyah, kalkulasi porsi Amil/Mustahik, dan penyaluran 8 Asnaf.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setQrisPreviewOpen(true)}
            disabled={!m.mosque}
          >
            <QrCode className="h-4 w-4 text-[#0B5137]" />
            Pratinjau QRIS Zakat Publik
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setQrisSettingsOpen(true)}
            disabled={!m.mosqueId}
          >
            <Settings className="h-3.5 w-3.5" />
            Atur Barcode Zakat &amp; WA
          </Button>
        </div>
      </div>

      {/* Ringkasan KPI & Distribusi 8 Asnaf */}
      <ZakatStats
        summary={m.summary}
        showAllocationPanel={m.activeTab === 'overview' || m.activeTab === 'distribution'}
      />

      {/* Toolbar Tab, Periode, Cari & Aksi */}
      <ZakatToolbar
        activeTab={m.activeTab}
        onTabChange={m.setActiveTab}
        periodFilter={m.periodFilter}
        onPeriodFilterChange={m.setPeriodFilter}
        availablePeriods={m.availablePeriods}
        searchQuery={m.searchQuery}
        onSearchChange={m.setSearchQuery}
        onCreate={m.setCreateKind}
        onPreviewPdf={m.openPdfPreview}
      />

      {/* Tabel Transaksi Zakat */}
      <ZakatList
        data={m.paginatedRecords}
        totalItems={m.totalItems}
        isLoading={m.isLoading}
        errorMessage={m.errorMessage}
        onRetry={() => void m.refresh()}
        onViewDetail={m.setDetailTarget}
        onEdit={m.setEditTarget}
        onDelete={m.setDeleteTarget}
      />

      {/* Pagination */}
      <ZakatPagination
        page={m.page}
        totalPages={m.totalPages}
        totalItems={m.totalItems}
        pageSize={m.pageSize}
        onPageChange={m.setPage}
      />

      {/* Dialog Lapis 4 */}
      <CreateZakatDialog
        isOpen={Boolean(m.createKind)}
        mosqueId={m.mosqueId}
        initialKind={m.createKind ?? 'COLLECTION'}
        defaultOfficerName={m.defaultOfficerName}
        onClose={() => m.setCreateKind(null)}
        onSuccess={() => void m.refresh()}
      />

      <EditZakatDialog
        target={m.editTarget}
        mosqueId={m.mosqueId}
        onClose={() => m.setEditTarget(null)}
        onSuccess={() => void m.refresh()}
      />

      <ZakatDetailDialog
        target={m.detailTarget}
        onClose={() => m.setDetailTarget(null)}
        onEdit={m.setEditTarget}
      />

      <DeleteZakatDialog
        target={m.deleteTarget}
        mosqueId={m.mosqueId}
        onClose={() => m.setDeleteTarget(null)}
        onSuccess={() => void m.refresh()}
      />

      <DocumentViewerModal
        open={Boolean(m.pdfPreview)}
        onClose={() => m.setPdfPreview(null)}
        title={m.pdfPreview?.title ?? 'Laporan Zakat'}
        subtitle={m.pdfPreview?.subtitle}
        pdfBlob={m.pdfPreview?.blob ?? null}
        filename={m.pdfPreview?.filename ?? 'laporan-zakat.pdf'}
      />

      <ZakatPaymentModal
        open={qrisPreviewOpen}
        onClose={() => setQrisPreviewOpen(false)}
        mosque={m.mosque}
      />

      <ZakatQrisSettingsDialog
        open={qrisSettingsOpen}
        mosqueId={m.mosqueId}
        mosque={m.mosque}
        onClose={() => setQrisSettingsOpen(false)}
      />
    </div>
  );
};

export const ZakatManagementPage: React.FC = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ZakatManagementContent />
    </Suspense>
  );
};

