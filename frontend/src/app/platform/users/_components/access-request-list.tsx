import React, { useMemo } from 'react';
import { Check, XCircle } from 'lucide-react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import type { MosqueAccessRequest } from '@/lib/types/users';
import { formatDateTimeID } from '@/utils/formatters';
import { getAccessRequestStatusBadge } from '@/app/platform/users/_components/formatters';

interface AccessRequestListProps {
  data: MosqueAccessRequest[];
  totalItems: number;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  onApprove: (request: MosqueAccessRequest) => void;
  onReject: (request: MosqueAccessRequest) => void;
}

export const AccessRequestList: React.FC<AccessRequestListProps> = ({
  data,
  totalItems,
  isLoading,
  errorMessage,
  onRetry,
  onApprove,
  onReject,
}) => {
  const columns = useMemo<DataTableColumn<MosqueAccessRequest>[]>(
    () => [
      {
        key: 'applicant',
        header: 'Pemohon & Jabatan',
        render: (r) => (
          <div>
            <div className="font-bold text-[#172033]">{r.applicant_name}</div>
            <div className="text-xs text-[#64748B]">
              {r.position} • {r.applicant_email} • {r.applicant_phone}
            </div>
            {r.notes && (
              <div className="mt-0.5 text-[11px] italic text-slate-500">
                Catatan: {r.notes}
              </div>
            )}
          </div>
        ),
      },
      {
        key: 'mosque',
        header: 'Masjid Tujuan',
        render: (r) => (
          <div>
            <div className="font-semibold text-[#172033]">{r.mosque_name}</div>
            <div className="text-xs text-[#64748B]">{r.mosque_city || '-'}</div>
          </div>
        ),
      },
      {
        key: 'created',
        header: 'Tanggal Pengajuan',
        render: (r) => (
          <span className="text-xs text-[#64748B]">
            {formatDateTimeID(r.created_at)}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (r) => {
          const badge = getAccessRequestStatusBadge(r.status);
          return <StatusBadge label={badge.label} tone={badge.tone} />;
        },
      },
      {
        key: 'actions',
        header: 'Aksi',
        headerClassName: 'text-right min-w-[190px] whitespace-nowrap pr-4',
        className: 'text-right min-w-[190px] whitespace-nowrap pr-4',
        render: (r) =>
          r.status === 'PENDING' ? (
            <div className="inline-flex shrink-0 items-center justify-end gap-1.5 whitespace-nowrap">
              <Button
                size="sm"
                onClick={() => onApprove(r)}
                className="shrink-0 whitespace-nowrap"
              >
                <Check className="h-3.5 w-3.5" /> Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="shrink-0 whitespace-nowrap text-red-600 hover:bg-red-50"
                onClick={() => onReject(r)}
              >
                <XCircle className="h-3.5 w-3.5" /> Tolak
              </Button>
            </div>
          ) : (
            <span className="text-xs text-[#64748B]">
              Oleh {r.reviewed_by || 'Admin Platform'}
            </span>
          ),
      },
    ],
    [onApprove, onReject],
  );

  return (
    <DataTableWrapper
      caption="Permohonan Akses Pengurus Masjid"
      data={data}
      columns={columns}
      keyExtractor={(r) => r.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle="Belum ada permohonan akses masuk"
      emptyDescription="Permohonan akses pengurus dari halaman Ajukan Akses ke Masjid Terdaftar akan tampil di sini."
      totalLabel={`Menampilkan ${data.length} dari ${totalItems} permohonan akses`}
    />
  );
};

