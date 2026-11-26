import type React from 'react';
import { Megaphone, Pencil, Pin, Radio, Trash2 } from 'lucide-react';
import {
  DataTableWrapper,
  type DataTableColumn,
} from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { Announcement } from '@/lib/types/public-info';
import { formatDateID } from '@/utils/formatters';
import { isAutoScheduledAnnouncement } from './formatters';

interface ListProps {
  data: Announcement[];
  totalItems: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onEdit: (item: Announcement) => void;
  onDelete: (item: Announcement) => void;
}

export const List: React.FC<ListProps> = ({
  data,
  totalItems,
  isLoading,
  errorMessage,
  onRetry,
  onEdit,
  onDelete,
}) => {
  const columns: DataTableColumn<Announcement>[] = [
    {
      key: 'title',
      header: 'Pengumuman',
      render: (item) => (
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F4ED] text-[#0F6B48]">
            <Megaphone className="h-4 w-4" />
          </div>
          <div className="min-w-0 max-w-md">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[#172033]">{item.title}</span>
              {item.is_pinned && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  <Pin className="h-2.5 w-2.5" /> Disematkan
                </span>
              )}
              {isAutoScheduledAnnouncement(item) && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-[#0B5137]">
                  <Radio className="h-2.5 w-2.5 animate-pulse text-emerald-600" />{' '}
                  Otomatis Terjadwal
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-[#64748B]">
              {item.content}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Kategori',
      render: (item) => <StatusBadge label={item.category} tone="info" />,
    },
    {
      key: 'meta',
      header: 'Tanggal & Penulis',
      render: (item) => (
        <div>
          <div className="text-xs font-semibold">{formatDateID(item.date)}</div>
          <div className="text-xs text-[#64748B]">{item.author}</div>
        </div>
      ),
    },
    {
      key: 'public',
      header: 'Visibilitas',
      render: (item) => (
        <StatusBadge
          label={item.is_public ? 'Publik' : 'Internal'}
          tone={item.is_public ? 'success' : 'warning'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (item) => (
        <div className="inline-flex justify-end gap-1">
          <button
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`Edit ${item.title}`}
            className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            aria-label={`Hapus ${item.title}`}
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
      caption="Daftar Pengumuman Masjid"
      data={data}
      columns={columns}
      keyExtractor={(a) => a.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      totalLabel={`Menampilkan ${data.length} dari ${totalItems} pengumuman`}
      emptyTitle="Belum ada pengumuman diterbitkan"
    />
  );
};
