import React from 'react';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import type { Mosque } from '@/lib/types/mosques';

interface ToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  mosqueFilter: string;
  onMosqueFilterChange: (value: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  mosques: Mosque[];
  categories: string[];
}

export const Toolbar: React.FC<ToolbarProps> = ({
  searchQuery,
  onSearchChange,
  mosqueFilter,
  onMosqueFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  mosques,
  categories,
}) => {
  return (
    <SearchFilterBar
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Cari judul, isi berita, penulis, atau nama masjid..."
      filters={
        <div className="flex flex-wrap gap-2">
          <select
            value={mosqueFilter}
            onChange={(e) => onMosqueFilterChange(e.target.value)}
            aria-label="Filter masjid asal"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033] focus:border-[#0B5137] focus:outline-none"
          >
            <option value="all">Semua Masjid</option>
            {mosques.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            aria-label="Filter kategori artikel"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033] focus:border-[#0B5137] focus:outline-none"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      }
    />
  );
};

