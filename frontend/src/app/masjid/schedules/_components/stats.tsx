import type React from 'react';
import { CalendarClock, CheckCircle2, Mic, UserCheck } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import type { ScheduleStatsSummary } from '@/lib/types/schedules';

interface StatsProps {
  stats: ScheduleStatsSummary;
}

export const Stats: React.FC<StatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Jadwal"
        value={stats.total}
        subtitle="Seluruh jadwal petugas"
        tone="green"
        icon={<CalendarClock className="h-5 w-5" />}
      />
      <StatCard
        title="Petugas Imam"
        value={stats.imamCount}
        subtitle="Penugasan imam sholat"
        tone="blue"
        icon={<UserCheck className="h-5 w-5" />}
      />
      <StatCard
        title="Petugas Muazin"
        value={stats.muazinCount}
        subtitle="Penugasan muazin adzan"
        tone="amber"
        icon={<Mic className="h-5 w-5" />}
      />
      <StatCard
        title="Terjadwal Aktif"
        value={stats.activeCount}
        subtitle="Status jadwal aktif"
        tone="slate"
        icon={<CheckCircle2 className="h-5 w-5" />}
      />
    </div>
  );
};
