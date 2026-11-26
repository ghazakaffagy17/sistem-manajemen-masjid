import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Blocks, CheckCircle2, Sparkles } from 'lucide-react';
import { EmptyStateView } from '@/components/common/EmptyStateView';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { moduleService } from '@/services/endpoints/moduleService';

export const SystemModulesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const { data: modules = [], isLoading } = useQuery({
    queryKey: ['system-modules'],
    queryFn: () => moduleService.list(),
  });

  const categories = useMemo(
    () => Array.from(new Set(modules.map((m) => m.category))),
    [modules],
  );

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return modules.filter((m) => {
      const matchCat = categoryFilter === 'all' || m.category === categoryFilter;
      const matchSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [modules, searchQuery, categoryFilter]);

  return (
    <div className="w-full space-y-5">
      <div className="flex w-full flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0F6B48]/20 bg-[#E8F4ED] p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F6B48] text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#0B5137]">
              Katalog Modul Sistem IMARUNA (Non-Tier)
            </h2>
            <p className="mt-0.5 text-xs text-[#0B5137]/80">
              Seluruh modul tersedia bebas tanpa pembatasan paket berbayar. Setiap masjid bebas mengaktifkan modul sesuai kebutuhannya.
            </p>
          </div>
        </div>
        <StatusBadge label={`${modules.length} Modul Terdaftar`} tone="success" />
      </div>

      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Cari nama modul, kode, atau deskripsi..."
        filters={
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter kategori modul"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033] focus:border-[#0F6B48] focus:outline-none"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        }
      />

      {isLoading ? (
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-52 animate-pulse rounded-2xl bg-slate-200/70" />
          ))}
        </div>
      ) : filteredModules.length === 0 ? (
        <EmptyStateView
          title="Modul tidak ditemukan"
          description="Coba ubah kata kunci atau pilih kategori lain."
        />
      ) : (
        <div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredModules.map((mod) => (
            <div
              key={mod.id}
              className="flex w-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#0F6B48]/40"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0F6B48]">
                    <Blocks className="h-5 w-5" />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <StatusBadge label={mod.category} tone="neutral" />
                    <StatusBadge
                      label={mod.is_system_core ? 'Core Sistem' : 'Opsional'}
                      tone={mod.is_system_core ? 'success' : 'info'}
                    />
                  </div>
                </div>
                <h3 className="mt-4 text-base font-extrabold text-[#172033]">{mod.name}</h3>
                <p className="mt-0.5 font-mono text-[11px] font-semibold text-[#0F6B48]">
                  KODE: {mod.code}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                  {mod.description}
                </p>
                <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                  {mod.features_included.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs text-[#172033]"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F6B48]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

