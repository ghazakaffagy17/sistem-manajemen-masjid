import React, { useMemo } from 'react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { ZakatRecord } from '@/lib/types/zakat';
import { formatCurrencyIDR, formatDateID } from '@/utils/formatters';
import {
  formatRiceKg,
  getAsnafLabel,
  getPaymentMethodLabel,
  getZakatStatusLabel,
  getZakatStatusTone,
  getZakatTypeLabel,
} from './formatters';

interface ZakatListProps {
  data: ZakatRecord[];
  totalItems: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onViewDetail: (record: ZakatRecord) => void;
  onEdit: (record: ZakatRecord) => void;
  onDelete: (record: ZakatRecord) => void;
}

export const List: React.FC<ZakatListProps> = ({
  data,
  totalItems,
  isLoading,
  errorMessage,
  onRetry,
  onViewDetail,
  onEdit,
  onDelete,
}) => {
  const columns = useMemo<DataTableColumn<ZakatRecord>[]>(
    () => [
      {
        key: 'date',
        header: 'Tanggal & Periode',
        render: (item) => (
          <div>
            <div className="font-semibold text-[#172033]">
              {formatDateID(item.transaction_date)}
            </div>
            <div className="text-[11px] text-[#64748B]">{item.period_label}</div>
          </div>
        ),
      },
      {
        key: 'person',
        header: 'Muzakki / Mustahik',
        render: (item) => (
          <div>
            <div className="font-bold text-[#172033]">{item.person_name}</div>
            <div className="text-xs text-[#64748B]">
              {item.family_members} jiwa • Amil: {item.officer_name}
            </div>
            {item.address && (
              <div className="line-clamp-1 text-[11px] text-slate-500">{item.address}</div>
            )}
          </div>
        ),
      },
      {
        key: 'category',
        header: 'Jenis & Golongan',
        render: (item) => (
          <div className="flex flex-col items-start gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusBadge
                label={item.record_kind === 'COLLECTION' ? 'Penerimaan' : 'Penyaluran'}
                tone={item.record_kind === 'COLLECTION' ? 'success' : 'warning'}
              />
              <StatusBadge label={getZakatTypeLabel(item.zakat_type)} tone="info" />
            </div>
            {item.record_kind === 'DISTRIBUTION' && item.asnaf_category && (
              <span className="text-xs font-semibold text-amber-800">
                Asnaf: {getAsnafLabel(item.asnaf_category)}
              </span>
            )}
            {item.mal_subtype && (
              <span className="text-[11px] text-[#64748B]">{item.mal_subtype}</span>
            )}
          </div>
        ),
      },
      {
        key: 'amount',
        header: 'Nominal / Beras',
        headerClassName: 'text-right',
        className: 'text-right',
        render: (item) => (
          <div>
            <div
              className={`font-extrabold ${
                item.record_kind === 'COLLECTION' ? 'text-[#0B5137]' : 'text-amber-700'
              }`}
            >
              {item.amount_idr > 0 ? formatCurrencyIDR(item.amount_idr) : '-'}
            </div>
            {item.rice_kg > 0 && (
              <div className="text-xs font-bold text-[#172033]">
                {formatRiceKg(item.rice_kg)}
              </div>
            )}
            <div className="text-[11px] text-[#64748B]">
              {getPaymentMethodLabel(item.payment_method)}
            </div>
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (item) => (
          <StatusBadge
            label={getZakatStatusLabel(item.distribution_status)}
            tone={getZakatStatusTone(item.distribution_status)}
          />
        ),
      },
      {
        key: 'actions',
        header: 'Aksi',
        headerClassName: 'text-right',
        className: 'text-right',
        render: (item) => (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onViewDetail(item)}
              title="Lihat detail transaksi zakat"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#0B5137]"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onEdit(item)}
              title="Edit transaksi zakat"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-amber-50 hover:text-amber-700"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(item)}
              title="Hapus transaksi zakat"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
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
      data={data}
      columns={columns}
      keyExtractor={(r) => r.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      totalLabel={`Total ${totalItems} transaksi zakat`}
      emptyTitle="Belum ada data transaksi zakat"
      emptyDescription="Klik + Catat Penerimaan untuk mencatat Zakat Fitrah/Mal/Fidyah, atau + Catat Penyaluran untuk Mustahik."
    />
  );
};

