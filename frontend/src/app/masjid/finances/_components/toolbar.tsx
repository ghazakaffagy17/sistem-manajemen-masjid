import React from 'react';
import { Calendar, FileSpreadsheet, FileText, Plus } from 'lucide-react';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Button } from '@/components/ui/Button';
import type { FinancePeriodFilter, FinanceType } from '@/lib/types/finances';

interface FinanceToolbarProps {
  periodFilter: FinancePeriodFilter;
  onPeriodFilterChange: (value: FinancePeriodFilter) => void;
  customStartDate: string;
  onCustomStartDateChange: (value: string) => void;
  customEndDate: string;
  onCustomEndDateChange: (value: string) => void;
  onPreviewIncomePdf: () => void;
  onPreviewExpensePdf: () => void;
  onPreviewCombinedPdf: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  typeFilter: 'all' | FinanceType;
  onTypeFilterChange: (value: 'all' | FinanceType) => void;
  onCreate: () => void;
}

function parsePeriodFilter(raw: string): FinancePeriodFilter {
  if (
    raw === 'today' ||
    raw === 'last7days' ||
    raw === 'thisMonth' ||
    raw === 'thisYear' ||
    raw === 'custom'
  ) {
    return raw;
  }
  return 'all';
}

function parseTypeFilter(raw: string): 'all' | FinanceType {
  if (raw === 'income' || raw === 'expense') {
    return raw;
  }
  return 'all';
}

export const Toolbar: React.FC<FinanceToolbarProps> = ({
  periodFilter,
  onPeriodFilterChange,
  customStartDate,
  onCustomStartDateChange,
  customEndDate,
  onCustomEndDateChange,
  onPreviewIncomePdf,
  onPreviewExpensePdf,
  onPreviewCombinedPdf,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  onCreate,
}) => {
  return (
    <div className="space-y-4">
      {/* Period Filter & PDF Document Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Calendar className="h-4 w-4 text-[#0F6B48]" />
            Periode:
          </span>
          <select
            value={periodFilter}
            onChange={(e) => onPeriodFilterChange(parsePeriodFilter(e.target.value))}
            aria-label="Filter Periode Kas"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#172033] transition hover:bg-slate-100"
          >
            <option value="all">Semua Waktu</option>
            <option value="today">Hari Ini</option>
            <option value="last7days">7 Hari Terakhir</option>
            <option value="thisMonth">Bulan Ini</option>
            <option value="thisYear">Tahun Ini</option>
            <option value="custom">Rentang Tanggal Khusus</option>
          </select>

          {periodFilter === 'custom' && (
            <div className="flex items-center gap-2 pl-2">
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => onCustomStartDateChange(e.target.value)}
                aria-label="Tanggal Awal"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#172033]"
              />
              <span className="text-xs text-slate-400">s/d</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => onCustomEndDateChange(e.target.value)}
                aria-label="Tanggal Akhir"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#172033]"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onPreviewIncomePdf}
            className="gap-1.5 border-emerald-200 text-emerald-800 hover:bg-emerald-50"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Kas Masuk PDF
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onPreviewExpensePdf}
            className="gap-1.5 border-red-200 text-red-800 hover:bg-red-50"
          >
            <FileSpreadsheet className="h-4 w-4 text-red-600" />
            Kas Keluar PDF
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onPreviewCombinedPdf}
            className="gap-1.5 border-[#0F6B48]/30 text-[#0F6B48] hover:bg-[#0F6B48]/10"
          >
            <FileText className="h-4 w-4 text-[#0F6B48]" />
            Laporan Keuangan PDF
          </Button>
        </div>
      </div>

      {/* Search, Type Filter & Add Transaction Bar */}
      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        searchPlaceholder="Cari kategori, deskripsi, nomor kwitansi, atau pencatat..."
        filters={
          <select
            value={typeFilter}
            onChange={(e) => onTypeFilterChange(parseTypeFilter(e.target.value))}
            aria-label="Filter jenis transaksi"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033]"
          >
            <option value="all">Semua Jenis Transaksi</option>
            <option value="income">Hanya Pemasukan (+)</option>
            <option value="expense">Hanya Pengeluaran (-)</option>
          </select>
        }
        actions={
          <Button onClick={onCreate} className="gap-2">
            <Plus className="h-4 w-4" /> Catat Transaksi
          </Button>
        }
      />
    </div>
  );
};
