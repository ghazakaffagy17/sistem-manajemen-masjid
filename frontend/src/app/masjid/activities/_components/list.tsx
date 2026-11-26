import type React from 'react';
import { Ban, CalendarDays, Pencil, Radio, RotateCcw, Trash2 } from 'lucide-react';
import {
  DataTableWrapper,
  type DataTableColumn,
} from '@/components/common/DataTableWrapper';
import { StatusBadge, getStatusTone } from '@/components/common/StatusBadge';
import type { Activity } from '@/lib/types/activities';
import { formatDateID } from '@/utils/formatters';
import { getActivityStatusLabel, isAutoScheduledKajian } from './formatters';

interface ListProps {
  data: Activity[];
  totalItems: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  restoringId: string | null;
  onCancel: (item: Activity) => void;
  onRestore: (item: Activity) => void;
  onEdit: (item: Activity) => void;
  onDelete: (item: Activity) => void;
}

export const List: React.FC<ListProps> = ({
  data,
  totalItems,
  isLoading,
  errorMessage,
  onRetry,
  restoringId,
  onCancel,
  onRestore,
  onEdit,
  onDelete,
}) => {
  const columns: DataTableColumn<Activity>[] = [
    {
      key: 'title',
      header: 'Kegiatan',
      render: (item) => (
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F4ED] text-[#0F6B48]">
            <CalendarDays className="h-4 w-4" />
          </div>
          <div>
            <div className="font-bold text-[#172033]">{item.title}</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
              <span>{item.category}</span>
              {isAutoScheduledKajian(item) && (
                <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-[#0B5137]">
                  <Radio className="h-2.5 w-2.5 animate-pulse text-emerald-600" />
                  Otomatis Terjadwal
                </span>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Tanggal & Waktu',
      render: (item) => (
        <div>
          <div className="font-semibold">{formatDateID(item.date)}</div>
          <div className="text-xs text-[#64748B]">{item.time}</div>
        </div>
      ),
    },
    {
      key: 'speaker',
      header: 'Pemateri & Lokasi',
      render: (item) => (
        <div>
          <div className="font-medium">{item.speaker}</div>
          <div className="text-xs text-[#64748B]">{item.location}</div>
        </div>
      ),
    },
    {
      key: 'visibility',
      header: 'Akses',
      render: (item) => (
        <StatusBadge
          label={item.is_public ? 'Publik' : 'Internal'}
          tone={item.is_public ? 'info' : 'warning'}
        />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <StatusBadge
          label={getActivityStatusLabel(item.status)}
          tone={getStatusTone(item.status)}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (item) => (
        <div className="inline-flex items-center justify-end gap-1">
          {item.status !== 'dibatalkan' ? (
            <button
              type="button"
              onClick={() => onCancel(item)}
              aria-label={`Batalkan ${item.title}`}
              title="Batalkan Kegiatan"
              className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
            >
              <Ban className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onRestore(item)}
              disabled={restoringId === item.id}
              aria-label={`Pulihkan ${item.title}`}
              title="Pulihkan Kegiatan"
              className="rounded-lg p-2 text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`Edit ${item.title}`}
            title="Edit Kegiatan"
            className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            aria-label={`Hapus ${item.title}`}
            title="Hapus Kegiatan"
            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DataTableWrapper
      caption="Daftar Kegiatan Masjid"
      data={data}
      columns={columns}
      keyExtractor={(a) => a.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      totalLabel={`Menampilkan ${data.length} dari ${totalItems} kegiatan`}
      emptyTitle="Belum ada kegiatan terjadwal"
      emptyDescription="Klik Tambah Kegiatan untuk menjadwalkan agenda pertama."
    />
  );
};
