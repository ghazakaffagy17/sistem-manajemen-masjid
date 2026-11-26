import React, { useMemo } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { User } from '@/lib/types/users';
import { getUserRoleBadge } from '@/app/platform/users/_components/formatters';

interface ListProps {
  data: User[];
  totalItems: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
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
  const columns = useMemo<DataTableColumn<User>[]>(
    () => [
      {
        key: 'name',
        header: 'Nama & Kontak',
        render: (u) => (
          <div>
            <div className="font-bold text-[#172033]">{u.name}</div>
            <div className="text-xs text-[#64748B]">
              {u.email} • {u.phone || '-'}
            </div>
          </div>
        ),
      },
      {
        key: 'role',
        header: 'Peran',
        render: (u) => {
          const badge = getUserRoleBadge(u.role);
          return <StatusBadge label={badge.label} tone={badge.tone} />;
        },
      },
      {
        key: 'mosque',
        header: 'Masjid Terkait',
        render: (u) => (
          <span className="text-xs font-medium text-[#172033]">
            {u.role === 'ADMIN_PLATFORM' ? 'Seluruh Platform' : u.mosque_name || '-'}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (u) => (
          <StatusBadge
            label={u.is_active ? 'Aktif' : 'Nonaktif'}
            tone={u.is_active ? 'success' : 'danger'}
          />
        ),
      },
      {
        key: 'actions',
        header: 'Aksi',
        headerClassName: 'text-right',
        className: 'text-right',
        render: (u) => (
          <div className="inline-flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onEdit(u)}
              aria-label={`Edit ${u.name}`}
              title="Edit Pengguna"
              className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(u)}
              aria-label={`Hapus ${u.name}`}
              title="Hapus Pengguna"
              className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [onEdit, onDelete],
  );

  return (
    <DataTableWrapper
      caption="Daftar Pengguna Sistem"
      data={data}
      columns={columns}
      keyExtractor={(u) => u.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle="Pengguna tidak ditemukan"
      emptyDescription="Ubah kata kunci pencarian atau filter peran untuk melihat pengguna lain."
      totalLabel={`Menampilkan ${data.length} dari ${totalItems} pengguna`}
    />
  );
};

