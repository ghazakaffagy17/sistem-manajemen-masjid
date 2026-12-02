import React, { useMemo } from 'react';
import { Building2, Eye, Pencil, Trash2 } from 'lucide-react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { Mosque } from '@/lib/types/mosques';

interface ListProps {
  data: Mosque[];
  totalItems: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onViewDetail: (mosque: Mosque) => void;
  onEdit: (mosque: Mosque) => void;
  onDelete: (mosque: Mosque) => void;
}

export const List: React.FC<ListProps> = ({
  data,
  totalItems,
  isLoading,
  errorMessage,
  onRetry,
  onViewDetail,
  onEdit,
  onDelete,
}) => {
  const columns = useMemo<DataTableColumn<Mosque>[]>(
    () => [
      {
        key: 'name',
        header: 'Nama Masjid',
        headerClassName: 'min-w-[180px]',
        className: 'min-w-[180px]',
        render: (m) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F4ED] text-[#0B5137]">
              <Building2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-[#172033]">{m.name}</div>
              <div className="text-xs text-[#64748B]">{m.phone || '-'}</div>
            </div>
          </div>
        ),
      },
      {
        key: 'location',
        header: 'Kota / Provinsi',
        headerClassName: 'min-w-[150px]',
        className: 'min-w-[150px]',
        render: (m) => (
          <span className="text-xs font-medium text-[#172033]">
            {[m.city, m.province].filter(Boolean).join(', ') || '-'}
          </span>
        ),
      },
      {
        key: 'takmir',
        header: 'Ketua Takmir',
        headerClassName: 'min-w-[140px]',
        className: 'min-w-[140px]',
        render: (m) => (
          <span className="text-sm font-semibold text-[#172033]">
            {m.takmir_leader || '-'}
          </span>
        ),
      },
      {
        key: 'qris',
        header: 'QRIS / Bank',
        headerClassName: 'min-w-[120px] whitespace-nowrap',
        className: 'min-w-[120px] whitespace-nowrap',
        render: (m) => (
          <div className="flex items-center gap-1.5 text-xs">
            {m.qris_image ? (
              <StatusBadge label="Tersedia" tone="success" />
            ) : (
              <StatusBadge label="Belum Ada QRIS" tone="neutral" />
            )}
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        headerClassName: 'min-w-[100px] whitespace-nowrap',
        className: 'min-w-[100px] whitespace-nowrap',
        render: (m) => (
          <StatusBadge
            label={m.is_active ? 'Aktif' : 'Nonaktif'}
            tone={m.is_active ? 'success' : 'danger'}
          />
        ),
      },
      {
        key: 'actions',
        header: 'Aksi',
        headerClassName: 'text-right min-w-[130px] whitespace-nowrap pr-4',
        className: 'text-right min-w-[130px] whitespace-nowrap pr-4',
        render: (m) => (
          <div className="inline-flex shrink-0 items-center justify-end gap-1 whitespace-nowrap">
            <button
              type="button"
              onClick={() => onViewDetail(m)}
              title="Lihat Detail Masjid"
              aria-label={`Detail ${m.name}`}
              className="shrink-0 rounded-lg p-2 text-sky-600 transition hover:bg-sky-50"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onEdit(m)}
              title="Edit Masjid"
              aria-label={`Edit ${m.name}`}
              className="shrink-0 rounded-lg p-2 text-amber-600 transition hover:bg-amber-50"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(m)}
              title="Hapus Masjid"
              aria-label={`Hapus ${m.name}`}
              className="shrink-0 rounded-lg p-2 text-red-600 transition hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [onViewDetail, onEdit, onDelete],
  );

  return (
    <DataTableWrapper
      caption="Master Data Entitas Masjid"
      data={data}
      columns={columns}
      keyExtractor={(m) => m.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle="Masjid tidak ditemukan"
      emptyDescription="Coba ubah filter pencarian atau tambahkan entitas masjid baru."
      totalLabel={`Menampilkan ${data.length} dari ${totalItems} masjid`}
    />
  );
};

