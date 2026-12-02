import React from 'react';
import { Calendar, FileText, HeartHandshake, Plus } from 'lucide-react';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Button } from '@/components/ui/Button';
import type { ZakatActiveTab, ZakatRecordKind } from '@/lib/types/zakat';

interface ZakatToolbarProps {
  activeTab: ZakatActiveTab;
  onTabChange: (tab: ZakatActiveTab) => void;
  periodFilter: string;
  onPeriodFilterChange: (period: string) => void;
  availablePeriods: string[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onCreate: (kind: ZakatRecordKind) => void;
  onPreviewPdf: () => void;
}

const TABS: { id: ZakatActiveTab; label: string }[] = [
  { id: 'overview', label: 'Semua & Ringkasan' },
  { id: 'fitrah', label: 'Zakat Fitrah' },
  { id: 'mal', label: 'Zakat Mal (2,5%)' },
  { id: 'fidyah', label: 'Fidyah' },
  { id: 'distribution', label: 'Penyaluran Mustahik (8 Asnaf)' },
];

export const Toolbar: React.FC<ZakatToolbarProps> = ({
  activeTab,
  onTabChange,
  periodFilter,
  onPeriodFilterChange,
  availablePeriods,
  searchQuery,
  onSearchChange,
  onCreate,
  onPreviewPdf,
}) => {
  return (
    <div className="space-y-4">
      {/* Bar Tab Modul Zakat + Periode + Aksi */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                activeTab === tab.id
                  ? 'bg-white text-[#0B5137] shadow-xs'
                  : 'text-slate-600 hover:text-[#172033]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#0B5137]" />
            <select
              value={periodFilter}
              onChange={(e) => onPeriodFilterChange(e.target.value)}
              aria-label="Filter Periode Zakat"
              className="bg-transparent text-xs font-bold text-[#172033] focus:outline-none"
            >
              <option value="ALL">Semua Periode</option>
              {availablePeriods.map((period) => (
                <option key={period} value={period}>
                  {period}
                </option>
              ))}
            </select>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onPreviewPdf}
          >
            <FileText className="h-4 w-4 text-[#0B5137]" />
            Laporan PDF
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onCreate('DISTRIBUTION')}
          >
            <HeartHandshake className="h-4 w-4 text-amber-600" />
            + Catat Penyaluran
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => onCreate('COLLECTION')}
          >
            <Plus className="h-4 w-4" />
            + Catat Penerimaan
          </Button>
        </div>
      </div>

      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        searchPlaceholder="Cari nama muzakki, mustahik, asnaf, alamat pengantaran, atau nama amil..."
      />
    </div>
  );
};
