import React from 'react';
import {
  Coins,
  HeartHandshake,
  Package,
  Scale,
  Users,
  Wallet,
  Wheat,
} from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import type { ZakatSummaryStats } from '@/lib/types/zakat';
import { formatCurrencyIDR } from '@/utils/formatters';
import { formatRiceKg } from './formatters';

interface ZakatStatsProps {
  summary: ZakatSummaryStats;
  showAllocationPanel: boolean;
}

export const Stats: React.FC<ZakatStatsProps> = ({ summary, showAllocationPanel }) => {
  return (
    <div className="space-y-4">
      {/* KPI Utama */}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Dana ZIS Terkumpul"
          value={formatCurrencyIDR(summary.totalCollectedIdr)}
          subtitle={`Fitrah ${formatCurrencyIDR(summary.fitrahIdr)} • Mal ${formatCurrencyIDR(summary.malIdr)}`}
          icon={<Coins className="h-5 w-5" />}
          tone="green"
        />
        <StatCard
          title="Beras Terkumpul"
          value={formatRiceKg(summary.totalCollectedRiceKg)}
          subtitle={`${summary.muzakkiHouseholds} KK / ${summary.muzakkiSouls} Jiwa Muzakki`}
          icon={<Wheat className="h-5 w-5" />}
          tone="amber"
        />
        <StatCard
          title="Tersalurkan (Mustahik)"
          value={formatCurrencyIDR(summary.totalDistributedIdr)}
          subtitle={`${formatRiceKg(summary.totalDistributedRiceKg)} beras • ${summary.mustahikRecipients} penerima`}
          icon={<HeartHandshake className="h-5 w-5" />}
          tone="blue"
        />
        <StatCard
          title="Sisa Saldo Siap Salur"
          value={formatCurrencyIDR(summary.balanceIdr)}
          subtitle={`Stok beras: ${formatRiceKg(summary.balanceRiceKg)} (${summary.ricePacks25Kg} kantong @2,5kg)`}
          icon={<Wallet className="h-5 w-5" />}
          tone="slate"
        />
      </div>

      {/* Panel Kalkulasi Amil/Mustahik, Estimasi Kemasan Beras & 8 Asnaf */}
      {showAllocationPanel && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Porsi Amil (12.5%) & Hak Mustahik (87.5%) + Kemasan Beras */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#172033]">
              <Scale className="h-4 w-4 text-[#0B5137]" />
              Kalkulasi Hak Amil (12,5%) & Mustahik (87,5%)
            </div>
            <div className="space-y-2 rounded-lg border border-[#0B5137]/20 bg-[#E8F4ED]/60 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#0B5137]">Hak Mustahik (87,5%)</span>
                <span className="font-extrabold text-[#0B5137]">
                  {formatCurrencyIDR(summary.mustahikShareIdr)} • {formatRiceKg(summary.mustahikShareRiceKg)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#0B5137]/15 pt-2">
                <span className="font-semibold text-slate-700">Hak Amil (12,5%)</span>
                <span className="font-bold text-[#172033]">
                  {formatCurrencyIDR(summary.amilShareIdr)} • {formatRiceKg(summary.amilShareRiceKg)}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs">
              <Package className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold text-amber-950">Estimasi Pengemasan Sisa Beras</p>
                <p className="mt-0.5 text-amber-800">
                  {summary.ricePacks25Kg} kantong @2,5 kg atau {summary.ricePacks5Kg} kantong @5 kg
                </p>
              </div>
            </div>
          </div>

          {/* Rekap Penyaluran 8 Asnaf */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#172033]">
                <Users className="h-4 w-4 text-[#0B5137]" />
                Distribusi Berdasarkan 8 Golongan Asnaf
              </div>
              <span className="text-xs font-semibold text-[#64748B]">
                Total Jiwa Mustahik: {summary.mustahikSouls} jiwa
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {summary.asnafBreakdown.map((item) => (
                <div
                  key={item.asnaf}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#172033]">{item.label}</span>
                    <span className="rounded-full bg-[#E8F4ED] px-2 py-0.5 text-[10px] font-bold text-[#0B5137]">
                      {item.recipients_count}x
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-[#0B5137]">
                    {formatCurrencyIDR(item.amount_idr)}
                  </p>
                  <p className="text-[11px] text-[#64748B]">{formatRiceKg(item.rice_kg)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

