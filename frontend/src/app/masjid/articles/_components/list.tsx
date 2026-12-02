import React, { useMemo } from 'react';
import { Eye, Newspaper, Pencil, Share2, Trash2 } from 'lucide-react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { MosqueArticle } from '@/lib/types/articles';
import { formatDateTimeID } from '@/utils/formatters';

interface ArticleListProps {
  data: MosqueArticle[];
  totalItems: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onPreview: (article: MosqueArticle) => void;
  onShare: (article: MosqueArticle) => void;
  onEdit: (article: MosqueArticle) => void;
  onDelete: (article: MosqueArticle) => void;
}

export const List: React.FC<ArticleListProps> = ({
  data,
  totalItems,
  isLoading,
  errorMessage,
  onRetry,
  onPreview,
  onShare,
  onEdit,
  onDelete,
}) => {
  const columns = useMemo<DataTableColumn<MosqueArticle>[]>(
    () => [
      {
        key: 'title',
        header: 'Judul & Ringkasan',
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
        key: 'category',
        header: 'Kategori',
        render: (item) => <StatusBadge label={item.category} tone="info" />,
      },
      {
        key: 'author',
        header: 'Penulis & Waktu',
        render: (item) => (
          <div>
            <div className="font-medium text-[#172033]">{item.author_name}</div>
            <div className="text-xs text-[#64748B]">{formatDateTimeID(item.created_at)}</div>
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Publikasi',
        render: (item) => (
          <StatusBadge
            label={item.is_published ? 'Terbit (Jamaah)' : 'Draf'}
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
              onClick={() => onPreview(item)}
              aria-label={`Lihat ${item.title}`}
              title="Pratinjau Artikel"
              className="rounded-lg p-2 text-sky-600 hover:bg-sky-50"
            >
              <Eye className="h-4 w-4" />
            </button>
            {item.is_published && (
              <button
                type="button"
                onClick={() => onShare(item)}
                aria-label={`Bagikan ${item.title}`}
                title="Bagikan Artikel"
                className="rounded-lg p-2 text-[#0B5137] hover:bg-[#E8F4ED]"
              >
                <Share2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onEdit(item)}
              aria-label={`Edit ${item.title}`}
              title="Edit Artikel"
              className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(item)}
              aria-label={`Hapus ${item.title}`}
              title="Hapus Artikel"
              className="rounded-lg p-2 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [onPreview, onShare, onEdit, onDelete],
  );

  return (
    <DataTableWrapper
      caption="Daftar Artikel Berita, Nasihat & Dakwah"
      data={data}
      columns={columns}
      keyExtractor={(article) => article.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle="Belum ada berita atau tulisan dakwah"
      emptyDescription="Klik Tulis Berita / Dakwah untuk membagikan nasihat, ringkasan ceramah, atau berita masjid."
      totalLabel={`Menampilkan ${data.length} dari ${totalItems} artikel`}
    />
  );
};
