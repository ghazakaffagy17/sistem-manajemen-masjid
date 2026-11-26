import type React from 'react';
import { Globe, Lock, Megaphone, Pin } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import type { PublicInfoStatsSummary } from '@/lib/types/public-info';

interface StatsProps {
  stats: PublicInfoStatsSummary;
}

export const Stats: React.FC<StatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Pengumuman"
        value={stats.total}
        subtitle="Seluruh maklumat masjid"
        tone="green"
        icon={<Megaphone className="h-5 w-5" />}
      />
      <StatCard
        title="Disematkan"
        value={stats.pinnedCount}
        subtitle="Pengumuman prioritas atas"
        tone="amber"
        icon={<Pin className="h-5 w-5" />}
      />
      <StatCard
        title="Tampil Publik"
        value={stats.publicCount}
        subtitle="Terbuka untuk jamaah & tamu"
        tone="blue"
        icon={<Globe className="h-5 w-5" />}
      />
      <StatCard
        title="Internal Takmir"
        value={stats.internalCount}
        subtitle="Khusus internal pengurus"
        tone="slate"
        icon={<Lock className="h-5 w-5" />}
      />
    </div>
  );
};
