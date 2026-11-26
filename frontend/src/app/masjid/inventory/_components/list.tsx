import React, { useMemo } from 'react';
import {
  AlertTriangle,
  Building,
  Calendar,
  CheckCircle2,
  Eye,
  FileText,
  Pencil,
  Trash2,
  XCircle,
} from 'lucide-react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { InventoryReport } from '@/lib/types/inventory';
import { formatDateID } from '@/utils/formatters';
import { getReportStatusLabel, getReportStatusTone } from './formatters';

interface InventoryListProps {
  data: InventoryReport[];
  totalItems: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onCreate: () => void;
  onDetail: (report: InventoryReport) => void;
  onPreviewPdf: (report: InventoryReport) => void;
  onEdit: (report: InventoryReport) => void;
  onDelete: (report: InventoryReport) => void;
}

export const List: React.FC<InventoryListProps> = ({
  data,
  totalItems,
  isLoading,
  errorMessage,
  onRetry,
  onCreate,
  onDetail,
  onPreviewPdf,
  onEdit,
  onDelete,
}) => {
  const columns = useMemo<DataTableColumn<InventoryReport>[]>(
    () => [
      {
        key: 'location',
        header: 'Lokasi & Waktu Pemeriksaan',
        headerClassName: 'min-w-[210px]',
        className: 'min-w-[210px]',
        render: (r) => (
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F4ED] text-[#0F6B48]">
              <Building className="h-4 w-4" />
            </div>
            <div>
              <div className="font-bold text-[#172033]">{r.location}</div>
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatDateID(r.inspection_date)}
                </span>
                <span>•</span>
                <span className="max-w-[150px] truncate">Oleh: {r.inspector_name || 'Petugas'}</span>
              </div>
            </div>
          </div>
        ),
      },
      {
        key: 'stats',
        header: 'Jenis & Kuantitas Barang',
        headerClassName: 'min-w-[150px]',
        className: 'min-w-[150px]',
        render: (r) => (
          <div>
            <div className="text-sm font-bold text-[#172033]">
              {r.item_count}{' '}
              <span className="text-xs font-normal text-[#64748B]">jenis barang</span>
            </div>
            <div className="text-xs font-semibold text-[#0F6B48]">
              Total {r.total_quantity} unit aset
            </div>
          </div>
        ),
      },
      {
        key: 'condition',
        header: 'Kondisi Barang',
        headerClassName: 'min-w-[200px]',
        className: 'min-w-[200px]',
        render: (r) => (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
              Baik: {r.count_baik}
            </span>
            {r.count_rusak_ringan > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                <AlertTriangle className="h-3 w-3 text-amber-600" />
                Rusak Ringan: {r.count_rusak_ringan}
              </span>
            )}
            {r.count_rusak_berat > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-800">
                <XCircle className="h-3 w-3 text-red-600" />
                Rusak Berat: {r.count_rusak_berat}
              </span>
            )}
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status Laporan',
        headerClassName: 'min-w-[110px] whitespace-nowrap',
        className: 'min-w-[110px] whitespace-nowrap',
        render: (r) => (
          <StatusBadge
            label={getReportStatusLabel(r.status, 'table')}
            tone={getReportStatusTone(r.status)}
          />
        ),
      },
      {
        key: 'actions',
        header: 'Aksi',
        headerClassName: 'text-right min-w-[180px] whitespace-nowrap pr-4',
        className: 'text-right min-w-[180px] whitespace-nowrap pr-4',
        render: (r) => (
          <div className="inline-flex shrink-0 items-center justify-end gap-1 whitespace-nowrap">
            <button
              type="button"
              onClick={() => onDetail(r)}
              title="Lihat Detail Barang"
              aria-label={`Detail inventaris ${r.location}`}
              className="shrink-0 rounded-lg p-2 text-sky-600 transition hover:bg-sky-50"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onPreviewPdf(r)}
              title="Pratinjau & Unduh PDF"
              aria-label={`PDF ${r.location}`}
              className="shrink-0 rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50"
            >
              <FileText className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onEdit(r)}
              title="Edit Laporan"
              aria-label={`Edit ${r.location}`}
              className="shrink-0 rounded-lg p-2 text-amber-600 transition hover:bg-amber-50"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(r)}
              title="Hapus Laporan"
              aria-label={`Hapus ${r.location}`}
              className="shrink-0 rounded-lg p-2 text-red-600 transition hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [onDetail, onPreviewPdf, onEdit, onDelete],
  );

  return (
    <DataTableWrapper
      caption="Daftar Laporan Inventarisasi Sarana dan Prasarana Masjid"
      data={data}
      columns={columns}
      keyExtractor={(r) => r.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle="Belum ada laporan inventaris"
      emptyDescription="Catat kondisi sarana prasarana per ruangan / lokasi masjid dengan mengklik tombol Tambah Laporan Inventaris."
      emptyActionLabel="Tambah Laporan Sekarang"
      onEmptyAction={onCreate}
      totalLabel={`Menampilkan ${data.length} dari ${totalItems} laporan inventaris`}
    />
  );
};
