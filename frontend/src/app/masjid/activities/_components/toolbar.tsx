import type React from 'react';
import { Plus } from 'lucide-react';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Button } from '@/components/ui/Button';
import type { ActivityStatusFilter } from '@/lib/types/activities';
import {
  ACTIVITY_CUSTOM_FILTER_VALUE,
  ACTIVITY_STATUS_TABS,
} from './formatters';

interface ToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  categoryOptions: string[];
  statusFilter: ActivityStatusFilter;
  onStatusFilterChange: (value: ActivityStatusFilter) => void;
  onCreateClick: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  categoryOptions,
  statusFilter,
  onStatusFilterChange,
  onCreateClick,
}) => {
  return (
    <SearchFilterBar
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Cari judul kegiatan, kajian, ustadz/pemateri, atau lokasi..."
      filters={
        <div className="flex flex-wrap gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            aria-label="Filter kategori kegiatan"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033]"
          >
            <option value="all">Semua Kategori</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
            <option value={ACTIVITY_CUSTOM_FILTER_VALUE}>
              Kategori Kustom / Lainnya
            </option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) =>
              onStatusFilterChange(e.target.value as ActivityStatusFilter)
            }
            aria-label="Filter status kegiatan"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033]"
          >
            {ACTIVITY_STATUS_TABS.map((tab) => (
              <option key={tab.key} value={tab.key}>
                {tab.label}
              </option>
            ))}
          </select>
        </div>
      }
      actions={
        <Button onClick={onCreateClick}>
          <Plus className="h-4 w-4" /> Tambah Kegiatan
        </Button>
      }
    />
  );
};
