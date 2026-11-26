import React, { useMemo } from 'react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { LoginHistoryItem } from '@/lib/types/users';
import { formatDateTimeID } from '@/utils/formatters';

interface LoginHistoryListProps {
  data: LoginHistoryItem[];
  totalItems: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
}

export const LoginHistoryList: React.FC<LoginHistoryListProps> = ({
  data,
  totalItems,
  isLoading,
  errorMessage,
  onRetry,
}) => {
  const columns = useMemo<DataTableColumn<LoginHistoryItem>[]>(
    () => [
      {
        key: 'user',
        header: 'Pengguna',
        render: (item) => (
          <div>
            <div className="font-bold text-[#172033]">{item.name}</div>
            <div className="text-xs text-[#64748B]">{item.email}</div>
          </div>
        ),
      },
      {
        key: 'role',
        header: 'Peran',
        render: (item) => <StatusBadge label={item.role ?? '-'} tone="info" />,
      },
      {
        key: 'ip',
        header: 'IP & Perangkat',
        render: (item) => (
          <div className="max-w-xs truncate text-xs text-[#64748B]">
            {item.ip_address || '-'} • {item.user_agent || '-'}
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (item) => (
          <StatusBadge
            label={item.success ? 'Berhasil' : 'Gagal'}
            tone={item.success ? 'success' : 'danger'}
          />
        ),
      },
      {
        key: 'time',
        header: 'Waktu Login',
        render: (item) => (
          <span className="text-xs font-medium text-[#172033]">
            {formatDateTimeID(item.created_at)}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <DataTableWrapper
      caption="Riwayat Login Pengguna"
      data={data}
      columns={columns}
      keyExtractor={(item) => `${item.id}-${item.created_at}`}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle="Belum ada riwayat login"
      emptyDescription="Catatan aktivitas masuk pengguna akan tampil di sini secara otomatis."
      totalLabel={`Menampilkan ${data.length} dari ${totalItems} riwayat login`}
    />
  );
};

