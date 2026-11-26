import React from 'react';
import { Plus } from 'lucide-react';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Button } from '@/components/ui/Button';

interface ArticleToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  categoryOptions: string[];
  onCreate: () => void;
}

export const Toolbar: React.FC<ArticleToolbarProps> = ({
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  categoryOptions,
  onCreate,
}) => {
  return (
    <SearchFilterBar
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Cari judul artikel, isi nasihat, atau penulis..."
      filters={
        <select
          value={categoryFilter}
          onChange={(e) => onCategoryFilterChange(e.target.value)}
          aria-label="Filter kategori artikel"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033]"
        >
          <option value="all">Semua Kategori</option>
          {categoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      }
      actions={
        <Button onClick={onCreate}>
          <Plus className="h-4 w-4" /> Tulis Berita / Dakwah
        </Button>
      }
    />
  );
};
