import React from 'react';
import { Plus, Printer } from 'lucide-react';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Button } from '@/components/ui/Button';
import type { InventoryCondition, InventoryReportStatus } from '@/lib/types/inventory';

interface InventoryToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  locationFilter: string;
  onLocationFilterChange: (value: string) => void;
  locationOptions: string[];
  conditionFilter: 'all' | InventoryCondition;
  onConditionFilterChange: (value: 'all' | InventoryCondition) => void;
  statusFilter: 'all' | InventoryReportStatus;
  onStatusFilterChange: (value: 'all' | InventoryReportStatus) => void;
  onPreviewCombinedPdf: () => void;
  onCreate: () => void;
}

function parseConditionFilter(raw: string): 'all' | InventoryCondition {
  if (raw === 'baik' || raw === 'rusak_ringan' || raw === 'rusak_berat') {
    return raw;
  }
  return 'all';
}

function parseStatusFilter(raw: string): 'all' | InventoryReportStatus {
  if (raw === 'FINAL' || raw === 'DRAFT') {
    return raw;
  }
  return 'all';
}

export const Toolbar: React.FC<InventoryToolbarProps> = ({
  searchQuery,
  onSearchChange,
  locationFilter,
  onLocationFilterChange,
  locationOptions,
  conditionFilter,
  onConditionFilterChange,
  statusFilter,
  onStatusFilterChange,
  onPreviewCombinedPdf,
  onCreate,
}) => {
  return (
    <SearchFilterBar
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Cari nama barang, tempat, petugas, atau keterangan..."
      filters={
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={locationFilter}
            onChange={(e) => onLocationFilterChange(e.target.value)}
            aria-label="Filter lokasi inventaris"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033]"
          >
            <option value="all">Semua Tempat / Lokasi</option>
            {locationOptions.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={conditionFilter}
            onChange={(e) => onConditionFilterChange(parseConditionFilter(e.target.value))}
            aria-label="Filter kondisi barang"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033]"
          >
            <option value="all">Semua Kondisi</option>
            <option value="baik">Mengandung Barang Baik</option>
            <option value="rusak_ringan">Mengandung Rusak Ringan</option>
            <option value="rusak_berat">Mengandung Rusak Berat</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(parseStatusFilter(e.target.value))}
            aria-label="Filter status laporan"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033]"
          >
            <option value="all">Semua Status</option>
            <option value="FINAL">Laporan Resmi (Final)</option>
            <option value="DRAFT">Draft</option>
          </select>
        </div>
      }
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={onPreviewCombinedPdf}
            className="inline-flex items-center gap-1.5 text-xs font-semibold"
          >
            <Printer className="h-4 w-4 text-[#0F6B48]" />
            <span>Preview Rekap PDF</span>
          </Button>
          <Button onClick={onCreate} className="inline-flex items-center gap-1.5">
            <Plus className="h-4 w-4" />
            <span>Tambah Laporan Inventaris</span>
          </Button>
        </div>
      }
    />
  );
};
