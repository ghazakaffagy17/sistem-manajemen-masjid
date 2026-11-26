import type React from 'react';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import {
  CreateScheduleDialog,
  DeleteScheduleDialog,
  EditScheduleDialog,
  ScheduleList,
  SchedulePagination,
  ScheduleStats,
  ScheduleToolbar,
} from './_components';
import { useSchedulesManagement } from './_hooks/use-schedules-management';

const PrayerScheduleContent: React.FC = () => {
  const m = useSchedulesManagement();

  return (
    <div className="w-full space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-[#172033]">
          Jadwal Imam &amp; Muazin
        </h2>
        <p className="mt-0.5 text-sm text-[#64748B]">
          Atur jadwal petugas sholat 5 waktu dengan deteksi otomatis bentrok
          tanggal &amp; peran.
        </p>
      </div>

      <ScheduleStats stats={m.stats} />

      <ScheduleToolbar
        searchQuery={m.searchQuery}
        onSearchChange={m.setSearchQuery}
        prayerFilter={m.prayerFilter}
        onPrayerFilterChange={m.setPrayerFilter}
        officerFilter={m.officerFilter}
        onOfficerFilterChange={m.setOfficerFilter}
        onCreateClick={m.openCreate}
      />

      <ScheduleList
        data={m.paginatedItems}
        totalItems={m.totalItems}
        isLoading={m.isLoading}
        errorMessage={m.errorMessage}
        onRetry={m.retry}
        onEdit={m.openEdit}
        onDelete={m.openDelete}
      />

      <SchedulePagination
        page={m.page}
        totalPages={m.totalPages}
        totalItems={m.totalItems}
        pageSize={m.pageSize}
        onPageChange={m.setPage}
      />

      <CreateScheduleDialog
        isOpen={m.createOpen}
        mosqueId={m.mosqueId}
        onClose={m.closeCreate}
        onSuccess={m.refresh}
      />

      <EditScheduleDialog
        isOpen={Boolean(m.editTarget)}
        target={m.editTarget}
        mosqueId={m.mosqueId}
        onClose={m.closeEdit}
        onSuccess={m.refresh}
      />

      <DeleteScheduleDialog
        isOpen={Boolean(m.deleteTarget)}
        target={m.deleteTarget}
        mosqueId={m.mosqueId}
        onClose={m.closeDelete}
        onSuccess={m.refresh}
      />
    </div>
  );
};

export const PrayerSchedulePage: React.FC = () => {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PrayerScheduleContent />
    </Suspense>
  );
};

export default PrayerSchedulePage;
