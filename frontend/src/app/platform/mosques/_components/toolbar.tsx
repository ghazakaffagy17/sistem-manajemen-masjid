import React from 'react';
import { Plus } from 'lucide-react';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Button } from '@/components/ui/Button';
import type { MosqueTab, RegistrationStatusFilter } from '@/lib/types/mosques';

interface ToolbarProps {
  activeTab: MosqueTab;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  reqSearchQuery: string;
  onReqSearchChange: (value: string) => void;
  reqStatusFilter: RegistrationStatusFilter;
  onReqStatusFilterChange: (value: RegistrationStatusFilter) => void;
  onCreateClick: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  activeTab,
  searchQuery,
  onSearchChange,
  reqSearchQuery,
  onReqSearchChange,
  reqStatusFilter,
  onReqStatusFilterChange,
  onCreateClick,
}) => {
  if (activeTab === 'mosques') {
    return (
      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        searchPlaceholder="Cari berdasarkan nama, kota, atau takmir..."
        actions={
          <Button onClick={onCreateClick}>
            <Plus className="h-4 w-4" />
            Tambah Masjid
          </Button>
        }
      />
    );
  }

  return (
    <SearchFilterBar
      searchQuery={reqSearchQuery}
      onSearchChange={onReqSearchChange}
      searchPlaceholder="Cari berdasarkan nama masjid, kota, pemohon, atau email..."
      filters={
        <select
          value={reqStatusFilter}
          onChange={(e) =>
            onReqStatusFilterChange(e.target.value as RegistrationStatusFilter)
          }
          aria-label="Filter status permohonan"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033] focus:border-[#0F6B48] focus:outline-none"
        >
          <option value="all">Semua Status</option>
          <option value="PENDING">Menunggu Persetujuan</option>
          <option value="APPROVED">Disetujui</option>
          <option value="REJECTED">Ditolak</option>
        </select>
      }
    />
  );
};

