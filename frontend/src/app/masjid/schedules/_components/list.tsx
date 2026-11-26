import type React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import {
  DataTableWrapper,
  type DataTableColumn,
} from '@/components/common/DataTableWrapper';
import { StatusBadge, getStatusTone } from '@/components/common/StatusBadge';
import type { PrayerSchedule } from '@/lib/types/schedules';
import { formatDateID } from '@/utils/formatters';
import {
  getOfficerTypeLabel,
  getPrayerTimeLabel,
  getScheduleStatusLabel,
} from './formatters';

interface ListProps {
  data: PrayerSchedule[];
  totalItems: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onEdit: (item: PrayerSchedule) => void;
  onDelete: (item: PrayerSchedule) => void;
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
  const columns: DataTableColumn<PrayerSchedule>[] = [
    {
      key: 'date',
      header: 'Tanggal',
      render: (item) => (
        <span className="font-semibold">{formatDateID(item.schedule_date)}</span>
      ),
    },
    {
      key: 'prayer',
      header: 'Waktu Sholat',
      render: (item) => (
        <StatusBadge
          label={getPrayerTimeLabel(item.prayer_time)}
          tone="success"
        />
      ),
    },
    {
      key: 'type',
      header: 'Peran',
      render: (item) => (
        <StatusBadge
          label={getOfficerTypeLabel(item.officer_type)}
          tone={item.officer_type === 'muazin' ? 'warning' : 'info'}
        />
      ),
    },
    {
      key: 'officer',
      header: 'Nama Petugas',
      render: (item) => (
        <div>
          <div className="font-bold text-[#172033]">{item.officer_name}</div>
          {item.notes && (
            <div className="text-xs text-[#64748B]">{item.notes}</div>
          )}
        </div>
      ),
    },
    {
      key: 'time',
      header: 'Jam Mulai',
      render: (item) => (
        <span className="font-mono text-xs">{item.time_start || '-'}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <StatusBadge
          label={getScheduleStatusLabel(item.status)}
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
        <div className="inline-flex justify-end gap-1">
          <button
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`Edit jadwal ${item.officer_name}`}
            className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            aria-label={`Hapus jadwal ${item.officer_name}`}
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
      caption="Jadwal Imam dan Muazin"
      data={data}
      columns={columns}
      keyExtractor={(s) => s.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      totalLabel={`Menampilkan ${data.length} dari ${totalItems} jadwal`}
      emptyTitle="Belum ada jadwal petugas sholat"
    />
  );
};
