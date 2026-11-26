import React, { Suspense } from 'react';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { Button } from '@/components/ui/Button';
import { useMosquesManagement } from '@/app/platform/mosques/_hooks/use-mosques-management';
import {
  ApproveRequestDialog,
  CreateMosqueDialog,
  DeleteMosqueDialog,
  DetailMosqueDialog,
  EditMosqueDialog,
  MosqueList,
  MosquePagination,
  MosqueStats,
  MosqueToolbar,
  RegistrationRequestList,
  RejectRequestDialog,
  RequestDetailDialog,
} from '@/app/platform/mosques/_components';

const MosqueManagementContent: React.FC = () => {
  const m = useMosquesManagement();

  return (
    <div className="w-full space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-[#172033]">
          Master Data Entitas Masjid
        </h2>
        <p className="mt-0.5 text-sm text-[#64748B]">
          Kelola seluruh data masjid terdaftar dan proses persetujuan pendaftaran masjid baru.
        </p>
      </div>

      <MosqueStats
        stats={m.stats}
        totalRequests={m.registrationRequests.length}
        activeTab={m.activeTab}
        onTabChange={m.setActiveTab}
      />

      {m.activeTab === 'mosques' && m.pendingRequests.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-amber-900">
                Menunggu Persetujuan Admin Platform ({m.pendingRequests.length} Pendaftaran Masjid Baru)
              </h3>
              <p className="mt-0.5 text-xs text-amber-800">
                Daftar masjid di bawah ini baru saja diajukan dan belum aktif di sistem. Klik Setujui untuk mengaktifkan masjid &amp; akun takmir, atau Tolak untuk membatalkan.
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => m.setActiveTab('requests')}
            >
              Lihat Semua Riwayat ({m.registrationRequests.length})
            </Button>
          </div>
          <RegistrationRequestList
            caption="Permohonan Pendaftaran Masjid Menunggu Persetujuan"
            data={m.pendingRequests}
            isLoading={m.isLoadingRequests}
            errorMessage={m.requestsErrorMessage}
            onRetry={m.retryRequests}
            onViewDetail={m.setDetailRequestTarget}
            onApprove={m.setApproveTarget}
            onReject={m.setRejectTarget}
          />
        </div>
      )}

      <MosqueToolbar
        activeTab={m.activeTab}
        searchQuery={m.searchQuery}
        onSearchChange={m.setSearchQuery}
        reqSearchQuery={m.reqSearchQuery}
        onReqSearchChange={m.setReqSearchQuery}
        reqStatusFilter={m.reqStatusFilter}
        onReqStatusFilterChange={m.setReqStatusFilter}
        onCreateClick={() => m.setCreateOpen(true)}
      />

      {m.activeTab === 'mosques' ? (
        <MosqueList
          data={m.paginatedMosques}
          totalItems={m.totalItems}
          isLoading={m.isLoading}
          errorMessage={m.errorMessage}
          onRetry={m.retryMosques}
          onViewDetail={m.setDetailTarget}
          onEdit={m.setEditTarget}
          onDelete={m.setDeleteTarget}
        />
      ) : (
        <RegistrationRequestList
          caption="Daftar Permohonan Pendaftaran Masjid Baru"
          data={m.paginatedRequests}
          totalLabel={`Menampilkan ${m.paginatedRequests.length} dari ${m.totalItems} permohonan`}
          isLoading={m.isLoadingRequests}
          errorMessage={m.requestsErrorMessage}
          onRetry={m.retryRequests}
          onViewDetail={m.setDetailRequestTarget}
          onApprove={m.setApproveTarget}
          onReject={m.setRejectTarget}
        />
      )}

      <MosquePagination
        page={m.page}
        totalPages={m.totalPages}
        totalItems={m.totalItems}
        pageSize={m.pageSize}
        onPageChange={m.setPage}
        itemLabel={m.activeTab === 'mosques' ? 'masjid' : 'permohonan'}
      />

      <CreateMosqueDialog
        isOpen={m.createOpen}
        onClose={() => m.setCreateOpen(false)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <EditMosqueDialog
        isOpen={Boolean(m.editTarget)}
        mosque={m.editTarget}
        onClose={() => m.setEditTarget(null)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <DetailMosqueDialog
        isOpen={Boolean(m.detailTarget)}
        mosque={m.detailTarget}
        onClose={() => m.setDetailTarget(null)}
      />

      <DeleteMosqueDialog
        isOpen={Boolean(m.deleteTarget)}
        mosque={m.deleteTarget}
        onClose={() => m.setDeleteTarget(null)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <RequestDetailDialog
        isOpen={Boolean(m.detailRequestTarget)}
        request={m.detailRequestTarget}
        onClose={() => m.setDetailRequestTarget(null)}
        onApprove={m.handleApproveFromDetail}
        onReject={m.handleRejectFromDetail}
      />

      <ApproveRequestDialog
        isOpen={Boolean(m.approveTarget)}
        request={m.approveTarget}
        onClose={() => m.setApproveTarget(null)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <RejectRequestDialog
        isOpen={Boolean(m.rejectTarget)}
        request={m.rejectTarget}
        onClose={() => m.setRejectTarget(null)}
        onSuccess={() => {
          void m.refresh();
        }}
      />
    </div>
  );
};

export const MosqueManagementPage: React.FC = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MosqueManagementContent />
    </Suspense>
  );
};

export default MosqueManagementPage;

