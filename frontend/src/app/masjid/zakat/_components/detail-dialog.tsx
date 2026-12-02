import React from 'react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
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

interface DetailZakatDialogProps {
  target: ZakatRecord | null;
  onClose: () => void;
  onEdit: (record: ZakatRecord) => void;
}

export const DetailDialog: React.FC<DetailZakatDialogProps> = ({
  target,
  onClose,
  onEdit,
}) => {
  return (
    <ModalDialog
      open={Boolean(target)}
      onClose={onClose}
      title="Detail Transaksi Zakat"
      subtitle={target ? `Periode ${target.period_label} • ${formatDateID(target.transaction_date)}` : undefined}
      size="md"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Tutup
          </Button>
          {target && (
            <Button
              type="button"
              variant="primary"
              onClick={() => {
                onClose();
                onEdit(target);
              }}
            >
              Edit Data
            </Button>
          )}
        </>
      }
    >
      {target && (
        <div className="space-y-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div>
              <p className="text-xs text-[#64748B]">
                {target.record_kind === 'COLLECTION' ? 'Nama Muzakki' : 'Nama Mustahik'}
              </p>
              <p className="text-base font-extrabold text-[#172033]">{target.person_name}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge
                label={getZakatTypeLabel(target.zakat_type)}
                tone="info"
              />
              <StatusBadge
                label={getZakatStatusLabel(target.distribution_status)}
                tone={getZakatStatusTone(target.distribution_status)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-[#64748B]">Nominal Uang</p>
              <p className="mt-1 text-base font-extrabold text-[#0B5137]">
                {formatCurrencyIDR(target.amount_idr)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-[#64748B]">Berat Beras</p>
              <p className="mt-1 text-base font-extrabold text-[#172033]">
                {formatRiceKg(target.rice_kg)}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
            <div>
              <dt className="text-[#64748B]">Jumlah Jiwa</dt>
              <dd className="font-bold text-[#172033]">{target.family_members} jiwa</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Metode Pembayaran</dt>
              <dd className="font-bold text-[#172033]">
                {getPaymentMethodLabel(target.payment_method)}
              </dd>
            </div>
            {target.asnaf_category && (
              <div>
                <dt className="text-[#64748B]">Golongan Asnaf</dt>
                <dd className="font-bold text-amber-800">{getAsnafLabel(target.asnaf_category)}</dd>
              </div>
            )}
            {target.mal_subtype && (
              <div>
                <dt className="text-[#64748B]">Jenis Harta Mal</dt>
                <dd className="font-bold text-[#172033]">{target.mal_subtype}</dd>
              </div>
            )}
            {target.gross_asset_idr > 0 && (
              <div>
                <dt className="text-[#64748B]">Total Harta Kena Zakat</dt>
                <dd className="font-bold text-[#172033]">
                  {formatCurrencyIDR(target.gross_asset_idr)}
                </dd>
              </div>
            )}
            {target.fidyah_days > 0 && (
              <div>
                <dt className="text-[#64748B]">Hari Fidyah</dt>
                <dd className="font-bold text-[#172033]">{target.fidyah_days} hari</dd>
              </div>
            )}
            <div>
              <dt className="text-[#64748B]">Petugas Amil</dt>
              <dd className="font-bold text-[#172033]">{target.officer_name}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Telepon / WA</dt>
              <dd className="font-bold text-[#172033]">{target.phone || '-'}</dd>
            </div>
          </dl>

          {target.address && (
            <div className="rounded-lg border border-slate-200 p-3 text-xs">
              <p className="font-semibold text-[#64748B]">Alamat / Rute Pengantaran</p>
              <p className="mt-1 text-[#172033]">{target.address}</p>
            </div>
          )}

          {target.notes && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
              <p className="font-semibold text-[#64748B]">Catatan</p>
              <p className="mt-1 text-[#172033]">{target.notes}</p>
            </div>
          )}
        </div>
      )}
    </ModalDialog>
  );
};

