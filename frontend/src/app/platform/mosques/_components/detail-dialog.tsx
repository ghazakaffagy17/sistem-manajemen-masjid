import React from 'react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { QrisDisplayWidget } from '@/components/common/QrisDisplayWidget';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import type { Mosque } from '@/lib/types/mosques';
import { formatDateID } from '@/utils/formatters';

interface DetailDialogProps {
  isOpen: boolean;
  mosque: Mosque | null;
  onClose: () => void;
}

export const DetailDialog: React.FC<DetailDialogProps> = ({
  isOpen,
  mosque,
  onClose,
}) => {
  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title={mosque?.name ?? 'Detail Masjid'}
      subtitle={mosque ? `Terdaftar ${formatDateID(mosque.created_at)}` : undefined}
      size="lg"
      footer={
        <Button variant="primary" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      {mosque && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusBadge
              label={mosque.is_active ? 'Status Aktif' : 'Nonaktif'}
              tone={mosque.is_active ? 'success' : 'danger'}
            />
            <span className="font-mono text-xs text-[#64748B]">ID: {mosque.id}</span>
          </div>

          <p className="text-sm leading-relaxed text-[#64748B]">
            {mosque.description || 'Belum ada deskripsi masjid.'}
          </p>

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
            <div>
              <div className="text-xs text-[#64748B]">Ketua Takmir</div>
              <div className="font-bold">{mosque.takmir_leader || '-'}</div>
            </div>
            <div>
              <div className="text-xs text-[#64748B]">Telepon</div>
              <div className="font-bold">{mosque.phone || '-'}</div>
            </div>
            <div className="sm:col-span-2">
              <div className="text-xs text-[#64748B]">Email Resmi</div>
              <div className="break-all font-bold">{mosque.email || '-'}</div>
            </div>
            <div className="sm:col-span-2">
              <div className="text-xs text-[#64748B]">Alamat Lengkap</div>
              <div className="font-semibold">
                {mosque.address}, {mosque.city}, {mosque.province} {mosque.postal_code}
              </div>
            </div>
          </div>

          <QrisDisplayWidget
            mosqueName={mosque.name}
            qrisImage={mosque.qris_image}
            bankName={mosque.bank_name}
            bankAccount={mosque.bank_account}
          />
        </div>
      )}
    </ModalDialog>
  );
};

