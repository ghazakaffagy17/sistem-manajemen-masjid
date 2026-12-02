import React, { useMemo } from 'react';
import { Trash2 } from 'lucide-react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { FinanceRecord } from '@/lib/types/finances';
import { formatCurrencyIDR, formatDateID } from '@/utils/formatters';

interface FinanceListProps {
  data: FinanceRecord[];
  totalItems: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onDelete: (record: FinanceRecord) => void;
}

export const List: React.FC<FinanceListProps> = ({
  data,
  totalItems,
  isLoading,
  errorMessage,
  onRetry,
  onDelete,
}) => {
  const columns = useMemo<DataTableColumn<FinanceRecord>[]>(
    () => [
      {
        key: 'date',
        header: 'Tanggal',
        render: (item) => <span className="font-semibold">{formatDateID(item.date)}</span>,
      },
      {
        key: 'type',
        header: 'Jenis',
        render: (item) => (
          <StatusBadge
            label={item.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
            tone={item.type === 'income' ? 'success' : 'danger'}
          />
        ),
      },
      {
        key: 'category',
        header: 'Kategori',
        render: (item) => <span className="font-semibold text-[#172033]">{item.category}</span>,
      },
      {
        key: 'description',
        header: 'Keterangan & Pencatat',
        render: (item) => (
          <div>
            <div className="text-sm text-[#172033]">{item.description || '-'}</div>
            <div className="text-xs text-[#64748B]">
              Oleh: {item.recorded_by}{' '}
              {item.receipt_number ? `• #${item.receipt_number}` : ''}
            </div>
          </div>
        ),
      },
      {
        key: 'amount',
        header: 'Nominal',
        headerClassName: 'text-right',
        className: 'text-right',
        render: (item) => (
          <span
            className={`font-extrabold ${
              item.type === 'income' ? 'text-[#0B5137]' : 'text-red-600'
            }`}
          >
            {item.type === 'income' ? '+' : '-'} {formatCurrencyIDR(item.amount)}
          </span>
        ),
      },
      {
        key: 'actions',
        header: 'Aksi',
        headerClassName: 'text-right',
        className: 'text-right',
        render: (item) => (
          <button
            type="button"
            onClick={() => onDelete(item)}
            aria-label={`Hapus transaksi ${item.category}`}
            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ),
      },
    ],
    [onDelete],
  );

  return (
    <DataTableWrapper
      caption="Buku Kas Transaksi Keuangan Masjid"
      data={data}
      columns={columns}
      keyExtractor={(r) => r.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle="Belum ada catatan transaksi kas"
      totalLabel={`Menampilkan ${data.length} dari ${totalItems} transaksi`}
    />
  );
};
