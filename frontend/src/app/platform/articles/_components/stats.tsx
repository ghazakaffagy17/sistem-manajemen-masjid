import React from 'react';
import { Building2, CheckCircle2, FileText, Newspaper } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import type { PlatformArticleStatsSummary } from '@/lib/types/platform-articles';

interface StatsProps {
  stats: PlatformArticleStatsSummary;
}

export const Stats: React.FC<StatsProps> = ({ stats }) => {
  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        title="Total Artikel"
        value={stats.totalArticles}
        subtitle="Lintas seluruh masjid"
        icon={<Newspaper className="h-5 w-5" />}
        tone="green"
      />
      <StatCard
        title="Sudah Diterbitkan"
        value={stats.publishedArticles}
        subtitle="Tampil untuk jamaah terdaftar"
        icon={<CheckCircle2 className="h-5 w-5" />}
        tone="blue"
      />
      <StatCard
        title="Draf Takmir"
        value={stats.draftArticles}
        subtitle="Belum dipublikasikan"
        icon={<FileText className="h-5 w-5" />}
        tone="amber"
      />
      <StatCard
        title="Masjid Berkontribusi"
        value={stats.contributingMosques}
        subtitle="Aktif menerbitkan konten dakwah"
        icon={<Building2 className="h-5 w-5" />}
        tone="slate"
      />
    </div>
  );
};

