import React, { Suspense } from 'react';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { useUsersManagement } from '@/app/platform/users/_hooks/use-users-management';
import {
  AccessRequestList,
  ApproveAccessDialog,
  CreateUserDialog,
  DeleteUserDialog,
  EditUserDialog,
  LoginHistoryList,
  RejectAccessDialog,
  UserList,
  UserPagination,
  UserStats,
  UserToolbar,
} from '@/app/platform/users/_components';

const UserManagementContent: React.FC = () => {
  const m = useUsersManagement();

  const paginationLabel =
    m.activeTab === 'users'
      ? 'pengguna'
      : m.activeTab === 'requests'
        ? 'permohonan akses'
        : 'riwayat login';

  return (
    <div className="w-full space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-[#172033]">
          Manajemen Pengguna &amp; Akses
        </h2>
        <p className="mt-0.5 text-sm text-[#64748B]">
          Kelola akun Admin Platform, Admin Masjid, Jamaah terdaftar, verifikasi permohonan akses, serta pantau audit login.
        </p>
      </div>

      <UserStats
        stats={m.stats}
        activeTab={m.activeTab}
        onTabChange={m.setActiveTab}
      />

      {m.activeTab === 'users' && (
        <UserToolbar
          searchQuery={m.searchQuery}
          onSearchChange={m.setSearchQuery}
          roleFilter={m.roleFilter}
          onRoleFilterChange={m.setRoleFilter}
          onCreateClick={() => m.setCreateOpen(true)}
        />
      )}

      {m.activeTab === 'users' ? (
        <UserList
          data={m.paginatedUsers}
          totalItems={m.totalItems}
          isLoading={m.isLoadingUsers}
          errorMessage={m.usersErrorMessage}
          onRetry={m.retryUsers}
          onEdit={m.setEditTarget}
          onDelete={m.setDeleteTarget}
        />
      ) : m.activeTab === 'requests' ? (
        <AccessRequestList
          data={m.paginatedRequests}
          totalItems={m.totalItems}
          isLoading={m.isLoadingRequests}
          errorMessage={m.requestsErrorMessage}
          onRetry={m.retryRequests}
          onApprove={m.setApproveTarget}
          onReject={m.setRejectTarget}
        />
      ) : (
        <LoginHistoryList
          data={m.paginatedHistory}
          totalItems={m.totalItems}
          isLoading={m.isLoadingHistory}
          errorMessage={m.historyErrorMessage}
          onRetry={m.retryHistory}
        />
      )}

      <UserPagination
        page={m.page}
        totalPages={m.totalPages}
        totalItems={m.totalItems}
        pageSize={m.pageSize}
        onPageChange={m.setPage}
        itemLabel={paginationLabel}
      />

      <CreateUserDialog
        isOpen={m.createOpen}
        mosques={m.mosques}
        onClose={() => m.setCreateOpen(false)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <EditUserDialog
        isOpen={Boolean(m.editTarget)}
        user={m.editTarget}
        mosques={m.mosques}
        onClose={() => m.setEditTarget(null)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <DeleteUserDialog
        isOpen={Boolean(m.deleteTarget)}
        user={m.deleteTarget}
        onClose={() => m.setDeleteTarget(null)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <ApproveAccessDialog
        isOpen={Boolean(m.approveTarget)}
        request={m.approveTarget}
        onClose={() => m.setApproveTarget(null)}
        onSuccess={() => {
          void m.refresh();
        }}
      />

      <RejectAccessDialog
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

export const UserManagementPage: React.FC = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <UserManagementContent />
    </Suspense>
  );
};

export default UserManagementPage;

