import React from 'react';
import { CheckCircle2, FileEdit, Newspaper, Tags } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import type { ArticleStatsSummary } from '@/lib/types/articles';

interface ArticleStatsProps {
  stats: ArticleStatsSummary;
}

export const Stats: React.FC<ArticleStatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Artikel"
        value={stats.totalArticles}
        subtitle="Seluruh tulisan & dakwah"
        icon={<Newspaper className="h-5 w-5" />}
        tone="slate"
      />
      <StatCard
        title="Terbit ke Jamaah"
        value={stats.publishedArticles}
        subtitle="Tampil aktif di portal jamaah"
        icon={<CheckCircle2 className="h-5 w-5" />}
        tone="green"
      />
      <StatCard
        title="Draf"
        value={stats.draftArticles}
        subtitle="Belum dipublikasikan"
        icon={<FileEdit className="h-5 w-5" />}
        tone="amber"
      />
      <StatCard
        title="Jumlah Kategori"
        value={stats.categoryCount}
        subtitle="Variasi topik dakwah"
        icon={<Tags className="h-5 w-5" />}
        tone="blue"
      />
    </div>
  );
};
