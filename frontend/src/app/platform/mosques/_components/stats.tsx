import React from 'react';
import { Building2, CheckCircle2, ClipboardCheck, QrCode } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import type { MosqueStatsSummary, MosqueTab } from '@/lib/types/mosques';

interface StatsProps {
  stats: MosqueStatsSummary;
  totalRequests: number;
  activeTab: MosqueTab;
  onTabChange: (tab: MosqueTab) => void;
}

export const Stats: React.FC<StatsProps> = ({
  stats,
  totalRequests,
  activeTab,
  onTabChange,
}) => {
  return (
    <div className="space-y-4">
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Masjid"
          value={stats.totalMosques}
          subtitle="Seluruh entitas masjid terdaftar"
          icon={<Building2 className="h-5 w-5" />}
          tone="green"
        />
        <StatCard
          title="Masjid Aktif"
          value={stats.activeMosques}
          subtitle="Tampil di portal publik & operasional"
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="blue"
        />
        <StatCard
          title="Menunggu Persetujuan"
          value={stats.pendingRegistrations}
          subtitle="Permohonan pendaftaran baru"
          icon={<ClipboardCheck className="h-5 w-5" />}
          tone="amber"
        />
        <StatCard
          title="Tersedia QRIS"
          value={stats.withQris}
          subtitle="Siap menerima donasi digital"
          icon={<QrCode className="h-5 w-5" />}
          tone="slate"
        />
      </div>

      {/* Switcher Tab Antara Masjid Aktif & Permohonan Pendaftaran */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
        <button
          type="button"
          onClick={() => onTabChange('mosques')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
            activeTab === 'mosques'
              ? 'bg-[#0F6B48] text-white shadow-xs'
              : 'text-[#64748B] hover:bg-slate-50 hover:text-[#172033]'
          }`}
        >
          <Building2 className="h-4 w-4" />
          Semua Masjid Terdaftar
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              activeTab === 'mosques'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {stats.totalMosques}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('requests')}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
            activeTab === 'requests'
              ? 'bg-[#0F6B48] text-white shadow-xs'
              : 'text-[#64748B] hover:bg-slate-50 hover:text-[#172033]'
          }`}
        >
          <ClipboardCheck className="h-4 w-4" />
          Permohonan Pendaftaran Baru
          {stats.pendingRegistrations > 0 ? (
            <span className="animate-pulse rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
              {stats.pendingRegistrations} Baru
            </span>
          ) : (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                activeTab === 'requests'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {totalRequests}
            </span>
          )}
        </button>
      </div>
    </div>
  );
};

