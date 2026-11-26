import React, { useEffect, useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import type { InventoryCondition, InventoryReport } from '@/lib/types/inventory';
import { formatDateID } from '@/utils/formatters';
import {
  filterInventoryDetailItems,
  getConditionLabel,
  getConditionTone,
  getReportStatusLabel,
  getReportStatusTone,
} from './formatters';

interface DetailInventoryDialogProps {
  isOpen: boolean;
  report: InventoryReport | null;
  onClose: () => void;
  onPrintPdf: (report: InventoryReport) => void;
}

const CONDITION_TABS: ReadonlyArray<'all' | InventoryCondition> = [
  'all',
  'baik',
  'rusak_ringan',
  'rusak_berat',
];

export const DetailDialog: React.FC<DetailInventoryDialogProps> = ({
  isOpen,
  report,
  onClose,
  onPrintPdf,
}) => {
  const [conditionFilter, setConditionFilter] = useState<'all' | InventoryCondition>('all');

  useEffect(() => {
    if (isOpen) {
      setConditionFilter('all');
    }
  }, [isOpen, report?.id]);

  const filteredItems = useMemo(
    () => filterInventoryDetailItems(report?.items, conditionFilter),
    [report?.items, conditionFilter],
  );

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title={report ? `Detail Inventaris — ${report.location}` : 'Detail Inventaris'}
      subtitle={
        report
          ? `Pemeriksaan: ${formatDateID(report.inspection_date)} • Petugas: ${report.inspector_name || 'Sarpras'}`
          : undefined
      }
      size="xl"
      footer={
        <div className="flex w-full items-center justify-between">
          <div className="text-xs text-[#64748B]">
            Total {report?.item_count ?? 0} jenis barang ({report?.total_quantity ?? 0} unit)
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => report && onPrintPdf(report)}
              className="inline-flex items-center gap-1.5"
            >
              <Printer className="h-4 w-4 text-[#0F6B48]" />
              <span>Pratinjau / Cetak PDF</span>
            </Button>
            <Button size="sm" variant="primary" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </div>
      }
    >
      {report && (
        <div className="space-y-4">
          {/* Filter kondisi di detail */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[#64748B]">Filter Kondisi:</span>
              {CONDITION_TABS.map((cond) => (
                <button
                  key={cond}
                  type="button"
                  onClick={() => setConditionFilter(cond)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    conditionFilter === cond
                      ? 'bg-[#0F6B48] text-white'
                      : 'bg-slate-100 text-[#64748B] hover:bg-slate-200'
                  }`}
                >
                  {cond === 'all'
                    ? 'Semua'
                    : cond === 'baik'
                      ? `Baik (${report.count_baik})`
                      : cond === 'rusak_ringan'
                        ? `Rusak Ringan (${report.count_rusak_ringan})`
                        : `Rusak Berat (${report.count_rusak_berat})`}
                </button>
              ))}
            </div>
            <StatusBadge
              label={getReportStatusLabel(report.status, 'detail')}
              tone={getReportStatusTone(report.status)}
            />
          </div>

          {/* Tabel Detail Barang */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[650px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 font-bold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="w-10 px-3 py-2.5 text-center">No</th>
                  <th className="px-3 py-2.5">Nama Barang</th>
                  <th className="w-24 px-3 py-2.5 text-center">Kuantitas</th>
                  <th className="w-28 px-3 py-2.5 text-center">Kondisi</th>
                  <th className="px-3 py-2.5">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-xs text-[#64748B]">
                      Tidak ada barang yang sesuai dengan filter kondisi ini.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((it, idx) => (
                    <tr key={it.id || idx} className="hover:bg-slate-50/60">
                      <td className="px-3 py-2.5 text-center font-semibold text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-[#172033]">{it.item_name}</td>
                      <td className="px-3 py-2.5 text-center font-bold text-[#0F6B48]">
                        {it.quantity}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <StatusBadge
                          label={getConditionLabel(it.condition_status)}
                          tone={getConditionTone(it.condition_status)}
                        />
                      </td>
                      <td className="px-3 py-2.5 text-[#64748B]">{it.notes || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {report.notes && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-[#64748B]">
              <strong className="text-slate-800">Catatan Tambahan:</strong> {report.notes}
            </div>
          )}
        </div>
      )}
    </ModalDialog>
  );
};
