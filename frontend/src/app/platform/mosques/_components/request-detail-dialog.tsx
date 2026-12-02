import React from 'react';
import { Check, XCircle } from 'lucide-react';
import { InteractiveOsmMap } from '@/components/common/InteractiveOsmMap';
import { ModalDialog } from '@/components/common/ModalDialog';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { resolveIndonesiaTimezone } from '@/features/prayer-times/indonesiaCities';
import type { MosqueRegistrationRequest } from '@/lib/types/mosques';
import { formatDateTimeID } from '@/utils/formatters';
import { getRegistrationStatusBadge } from '@/app/platform/mosques/_components/formatters';

interface RequestDetailDialogProps {
  isOpen: boolean;
  request: MosqueRegistrationRequest | null;
  onClose: () => void;
  onApprove: (request: MosqueRegistrationRequest) => void;
  onReject: (request: MosqueRegistrationRequest) => void;
}

export const RequestDetailDialog: React.FC<RequestDetailDialogProps> = ({
  isOpen,
  request,
  onClose,
  onApprove,
  onReject,
}) => {
  const statusBadge = request ? getRegistrationStatusBadge(request.status) : null;

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title={request?.mosque_name ?? 'Detail Pendaftaran'}
      subtitle={
        request
          ? `${request.mosque_type} • Diajukan ${formatDateTimeID(request.created_at)}`
          : undefined
      }
      size="lg"
      footer={
        <div className="flex w-full items-center justify-between">
          <div>
            {request?.status === 'PENDING' && (
              <div className="flex gap-2">
                <Button variant="primary" size="sm" onClick={() => onApprove(request)}>
                  <Check className="h-4 w-4" /> Setujui
                </Button>
                <Button variant="danger" size="sm" onClick={() => onReject(request)}>
                  <XCircle className="h-4 w-4" /> Tolak
                </Button>
              </div>
            )}
          </div>
          <Button variant="outline" onClick={onClose}>
            Tutup
          </Button>
        </div>
      }
    >
      {request && statusBadge && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusBadge label={statusBadge.label} tone={statusBadge.tone} />
            <span className="font-mono text-xs text-[#64748B]">ID: {request.id}</span>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B5137]">
              Identitas &amp; Lokasi Masjid
            </h4>
            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <div className="text-xs text-[#64748B]">Nama Masjid</div>
                <div className="font-bold text-[#172033]">{request.mosque_name}</div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Tipe Masjid</div>
                <div className="font-bold text-[#172033]">{request.mosque_type}</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-[#64748B]">Alamat Lengkap</div>
                <div className="font-semibold text-[#172033]">
                  {request.address}
                  {request.district ? `, Kec. ${request.district}` : ''}, {request.city}, {request.province} (Kode Pos:{' '}
                  {request.postal_code || '-'})
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Zona Waktu Masjid</div>
                <div className="font-bold text-[#0B5137]">
                  {(() => {
                    const tz = resolveIndonesiaTimezone({
                      latitude: request.latitude,
                      longitude: request.longitude,
                      province: request.province,
                      explicitTimezone: request.timezone,
                    });
                    return `${tz.code} (${tz.iana})`;
                  })()}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Koordinat Google Maps</div>
                <div className="font-mono text-xs font-semibold text-[#172033]">
                  {typeof request.latitude === 'number' && typeof request.longitude === 'number'
                    ? `${request.latitude.toFixed(6)}, ${request.longitude.toFixed(6)}`
                    : 'Belum dilampirkan'}
                </div>
              </div>
            </div>
            {typeof request.latitude === 'number' && typeof request.longitude === 'number' && (
              <div className="pt-2">
                <InteractiveOsmMap
                  latitude={request.latitude}
                  longitude={request.longitude}
                  mosqueLabel={request.mosque_name}
                  readOnly
                  heightClassName="h-44"
                />
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <div className="text-xs text-[#64748B]">Telepon Sekretariat</div>
                <div className="font-semibold text-[#172033]">
                  {request.contact_phone || '-'}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Email Sekretariat</div>
                <div className="font-semibold text-[#172033]">
                  {request.contact_email || '-'}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B5137]">
              Akun Calon Admin Takmir
            </h4>
            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <div className="text-xs text-[#64748B]">Nama Pengurus / Ketua</div>
                <div className="font-bold text-[#172033]">{request.admin_name}</div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">No. WhatsApp / Telepon</div>
                <div className="font-bold text-[#172033]">{request.admin_phone || '-'}</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-[#64748B]">Email Login Takmir</div>
                <div className="font-bold text-[#0B5137]">{request.admin_email}</div>
              </div>
            </div>
          </div>

          {request.status !== 'PENDING' && (
            <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs text-[#64748B]">
              <div>
                Ditinjau oleh:{' '}
                <strong className="text-[#172033]">{request.reviewed_by || '-'}</strong>
              </div>
              {request.reviewed_at && (
                <div>
                  Waktu peninjauan:{' '}
                  <strong className="text-[#172033]">
                    {formatDateTimeID(request.reviewed_at)}
                  </strong>
                </div>
              )}
              {request.reject_reason && (
                <div className="mt-1 font-semibold text-red-600">
                  Alasan Penolakan: {request.reject_reason}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </ModalDialog>
  );
};

