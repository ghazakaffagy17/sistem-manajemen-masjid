import React, { useMemo } from 'react';
import { Building2, Check, Eye, XCircle } from 'lucide-react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import type { MosqueRegistrationRequest } from '@/lib/types/mosques';
import { formatDateTimeID } from '@/utils/formatters';
import { getRegistrationStatusBadge } from '@/app/platform/mosques/_components/formatters';

interface RequestListProps {
  data: MosqueRegistrationRequest[];
  caption?: string;
  totalLabel?: string;
  isLoading: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  onViewDetail: (request: MosqueRegistrationRequest) => void;
  onApprove: (request: MosqueRegistrationRequest) => void;
  onReject: (request: MosqueRegistrationRequest) => void;
}

export const RequestList: React.FC<RequestListProps> = ({
  data,
  caption = 'Daftar Permohonan Pendaftaran Masjid Baru',
  totalLabel,
  isLoading,
  errorMessage = null,
  onRetry,
  emptyTitle = 'Tidak ada permohonan pendaftaran',
  emptyDescription = 'Belum ada pendaftaran masjid baru atau tidak ada data yang cocok dengan filter pencarian.',
  onViewDetail,
  onApprove,
  onReject,
}) => {
  const columns = useMemo<DataTableColumn<MosqueRegistrationRequest>[]>(
    () => [
      {
        key: 'mosque_name',
        header: 'Nama Masjid',
        headerClassName: 'min-w-[190px]',
        className: 'min-w-[190px]',
        render: (r) => (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F4ED] text-[#0F6B48]">
              <Building2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-[#172033]">{r.mosque_name}</div>
              <div className="text-xs text-[#64748B]">
                {[r.city, r.province].filter(Boolean).join(', ')}
              </div>
            </div>
          </div>
        ),
      },
      {
        key: 'address',
        header: 'Alamat Lengkap',
        headerClassName: 'min-w-[180px]',
        className: 'min-w-[180px]',
        render: (r) => (
          <div className="max-w-xs text-xs text-[#172033]">
            <div>{r.address}</div>
            {r.postal_code && (
              <div className="text-[#64748B]">Kode Pos: {r.postal_code}</div>
            )}
          </div>
        ),
      },
      {
        key: 'admin',
        header: 'Calon Admin Takmir',
        headerClassName: 'min-w-[170px]',
        className: 'min-w-[170px]',
        render: (r) => (
          <div>
            <div className="font-semibold text-[#172033]">{r.admin_name}</div>
            <div className="text-xs text-[#64748B]">{r.admin_email}</div>
            {r.admin_phone && (
              <div className="text-xs text-[#94A3B8]">{r.admin_phone}</div>
            )}
          </div>
        ),
      },
      {
        key: 'created_at',
        header: 'Waktu Pengajuan',
        headerClassName: 'min-w-[140px] whitespace-nowrap',
        className: 'min-w-[140px] whitespace-nowrap',
        render: (r) => (
          <span className="text-xs text-[#64748B]">
            {formatDateTimeID(r.created_at)}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        headerClassName: 'min-w-[150px] whitespace-nowrap',
        className: 'min-w-[150px] whitespace-nowrap',
        render: (r) => {
          const badge = getRegistrationStatusBadge(r.status);
          return (
            <div>
              <StatusBadge label={badge.label} tone={badge.tone} />
              {r.status === 'REJECTED' && r.reject_reason && (
                <div
                  className="mt-1 max-w-xs truncate text-[11px] text-red-600"
                  title={r.reject_reason}
                >
                  Alasan: {r.reject_reason}
                </div>
              )}
            </div>
          );
        },
      },
      {
        key: 'actions',
        header: 'Aksi',
        headerClassName: 'text-right min-w-[210px] whitespace-nowrap pr-4',
        className: 'text-right min-w-[210px] whitespace-nowrap pr-4',
        render: (r) => (
          <div className="inline-flex shrink-0 items-center justify-end gap-1.5 whitespace-nowrap">
            <button
              type="button"
              onClick={() => onViewDetail(r)}
              title="Lihat Detail Permohonan"
              aria-label={`Detail permohonan ${r.mosque_name}`}
              className="shrink-0 rounded-lg p-2 text-sky-600 transition hover:bg-sky-50"
            >
              <Eye className="h-4 w-4" />
            </button>
            {r.status === 'PENDING' && (
              <div className="inline-flex shrink-0 items-center gap-1.5">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => onApprove(r)}
                  className="!px-2.5 !py-1 inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold"
                >
                  <Check className="h-3.5 w-3.5 shrink-0" />
                  Setujui
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => onReject(r)}
                  className="!px-2.5 !py-1 inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold"
                >
                  <XCircle className="h-3.5 w-3.5 shrink-0" />
                  Tolak
                </Button>
              </div>
            )}
          </div>
        ),
      },
    ],
    [onViewDetail, onApprove, onReject],
  );

  return (
    <DataTableWrapper
      caption={caption}
      data={data}
      columns={columns}
      keyExtractor={(r) => r.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      totalLabel={totalLabel}
    />
  );
};

