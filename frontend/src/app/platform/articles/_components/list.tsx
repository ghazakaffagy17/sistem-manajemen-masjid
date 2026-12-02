import React, { useMemo } from 'react';
import { Eye, Newspaper, Trash2 } from 'lucide-react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { MosqueArticle } from '@/lib/types/platform-articles';
import { formatDateTimeID } from '@/utils/formatters';

interface ListProps {
  data: MosqueArticle[];
  totalItems: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onViewDetail: (article: MosqueArticle) => void;
  onDelete: (article: MosqueArticle) => void;
}

export const List: React.FC<ListProps> = ({
  data,
  totalItems,
  isLoading,
  errorMessage,
  onRetry,
  onViewDetail,
  onDelete,
}) => {
  const columns = useMemo<DataTableColumn<MosqueArticle>[]>(
    () => [
      {
        key: 'title',
        header: 'Artikel & Foto',
        render: (item) => (
          <div className="flex items-start gap-3">
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.title}
                className="h-12 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-[#E8F4ED] text-[#0B5137]">
                <Newspaper className="h-5 w-5" />
              </div>
            )}
            <div className="min-w-0">
              <div className="font-bold text-[#172033]">{item.title}</div>
              <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-[#64748B]">
                {item.content}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'mosque',
        header: 'Masjid Asal',
        render: (item) => (
          <div>
            <div className="font-semibold text-[#172033]">{item.mosque_name || '-'}</div>
            <div className="text-xs text-[#64748B]">{item.mosque_city || '-'}</div>
          </div>
        ),
      },
      {
        key: 'category',
        header: 'Kategori',
        render: (item) => <StatusBadge label={item.category} tone="info" />,
      },
      {
        key: 'author',
        header: 'Penulis & Tanggal',
        render: (item) => (
          <div>
            <div className="font-medium text-[#172033]">{item.author_name}</div>
            <div className="text-xs text-[#64748B]">
              {formatDateTimeID(item.created_at)}
            </div>
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (item) => (
          <StatusBadge
            label={item.is_published ? 'Terbit' : 'Draf'}
            tone={item.is_published ? 'success' : 'warning'}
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
            <button
              type="button"
              onClick={() => onViewDetail(item)}
              aria-label={`Baca ${item.title}`}
              title="Baca Detail"
              className="rounded-lg p-2 text-sky-600 transition hover:bg-sky-50"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(item)}
              aria-label={`Hapus ${item.title}`}
              title="Hapus Artikel"
              className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [onViewDetail, onDelete],
  );

  return (
    <DataTableWrapper
      caption="Rekap Berita, Nasihat & Dakwah Lintas Masjid"
      data={data}
      columns={columns}
      keyExtractor={(item) => item.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle="Belum ada artikel berita atau dakwah dari masjid"
      emptyDescription="Artikel yang diterbitkan Admin Masjid akan muncul otomatis di rekap ini."
      totalLabel={`Menampilkan ${data.length} dari ${totalItems} artikel`}
    />
  );
};

