import type React from 'react';
import { CalendarClock, Radio } from 'lucide-react';
import type {
  ActivityStatsSummary,
  ActivityStatusFilter,
} from '@/lib/types/activities';
import { ACTIVITY_STATUS_TABS } from './formatters';

interface StatsProps {
  stats: ActivityStatsSummary;
  statusFilter: ActivityStatusFilter;
  onStatusFilterChange: (nextStatus: ActivityStatusFilter) => void;
}

export const Stats: React.FC<StatsProps> = ({
  stats,
  statusFilter,
  onStatusFilterChange,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {ACTIVITY_STATUS_TABS.map((tab) => {
          const isActive = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onStatusFilterChange(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                isActive
                  ? 'border-[#0B5137] bg-[#0B5137] text-white shadow-xs'
                  : 'border-slate-200 bg-white text-[#64748B] hover:border-slate-300 hover:text-[#172033]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-extrabold ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-[#172033]'
                }`}
              >
                {stats.counts[tab.key]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Banner Ringkasan Otomatisasi Kajian Rutin */}
      <div className="flex flex-col gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3.5 text-xs text-[#0B5137] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <Radio className="h-4 w-4 shrink-0 animate-pulse text-[#0B5137]" />
          <span className="leading-relaxed">
            <strong>Fitur Otomatisasi Terjadwal:</strong> Kegiatan berkategori{' '}
            <strong>Kajian Rutin</strong> otomatis mengupdate notifikasi di
            portal jamaah &amp; tamu sesuai jam mulai tanpa perlu input ulang.
          </span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg bg-emerald-100/90 px-2.5 py-1 text-[11px] font-bold text-[#063827] sm:self-auto">
          <CalendarClock className="h-3 w-3 text-[#0B5137]" />
          {stats.autoAnnounceKajianCount} Kajian Otomatis Aktif
        </span>
      </div>
    </div>
  );
};
