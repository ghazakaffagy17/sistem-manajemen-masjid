import React from 'react';
import { Plus } from 'lucide-react';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Button } from '@/components/ui/Button';
import type { UserRoleFilter } from '@/lib/types/users';

interface ToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  roleFilter: UserRoleFilter;
  onRoleFilterChange: (value: UserRoleFilter) => void;
  onCreateClick: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  searchQuery,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  onCreateClick,
}) => {
  return (
    <SearchFilterBar
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Cari nama, email, atau masjid terkait..."
      filters={
        <select
          value={roleFilter}
          onChange={(e) => onRoleFilterChange(e.target.value as UserRoleFilter)}
          aria-label="Filter peran pengguna"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033] focus:border-[#0F6B48] focus:outline-none"
        >
          <option value="all">Semua Peran</option>
          <option value="ADMIN_PLATFORM">Admin Platform</option>
          <option value="ADMIN_MASJID">Admin Masjid</option>
          <option value="JEMAAH">Jamaah</option>
        </select>
      }
      actions={
        <Button onClick={onCreateClick}>
          <Plus className="h-4 w-4" /> Tambah Pengguna
        </Button>
      }
    />
  );
};

