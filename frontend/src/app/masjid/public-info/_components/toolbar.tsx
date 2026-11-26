import type React from 'react';
import { Plus } from 'lucide-react';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Button } from '@/components/ui/Button';

interface ToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  categoryOptions: string[];
  onCreateClick: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  categoryOptions,
  onCreateClick,
}) => {
  return (
    <SearchFilterBar
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Cari judul atau isi pengumuman..."
      filters={
        <select
          value={categoryFilter}
          onChange={(e) => onCategoryFilterChange(e.target.value)}
          aria-label="Filter kategori pengumuman"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033]"
        >
          <option value="all">Semua Kategori</option>
          {categoryOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      }
      actions={
        <Button onClick={onCreateClick}>
          <Plus className="h-4 w-4" /> Buat Pengumuman
        </Button>
      }
    />
  );
};
