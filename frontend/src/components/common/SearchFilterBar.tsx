import React from 'react';
import { Search } from 'lucide-react';

interface SearchFilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  filters?: React.ReactNode;
  actions?: React.ReactNode;
}

export const SearchFilterBar: React.FC<SearchFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Cari data...',
  filters,
  actions,
}) => {
  return (
    <div className="flex w-full flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
      <div className="relative min-w-[220px] flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-3.5 text-sm text-[#172033] placeholder:text-slate-400 focus:border-[#0F6B48] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F6B48]/20"
        />
      </div>

      {filters && <div className="flex flex-wrap items-center gap-2.5">{filters}</div>}

      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
};

