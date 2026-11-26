import React from 'react';
import { TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import type { FinancePeriodFilter, FinanceSummary } from '@/lib/types/finances';
import { formatCurrencyIDR } from '@/utils/formatters';

interface FinanceStatsProps {
  stats: FinanceSummary;
  periodFilter: FinancePeriodFilter;
  periodLabel: string;
}

export const Stats: React.FC<FinanceStatsProps> = ({
  stats,
  periodFilter,
  periodLabel,
}) => {
  return (
    <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
      <StatCard
        title="Total Pemasukan"
        value={formatCurrencyIDR(stats.total_income)}
        subtitle={
          periodFilter === 'all'
            ? 'Akumulasi dana masuk tercatat'
            : `Periode: ${periodLabel}`
        }
        icon={<TrendingUp className="h-5 w-5" />}
        tone="green"
      />
      <StatCard
        title="Total Pengeluaran"
        value={formatCurrencyIDR(stats.total_expense)}
        subtitle={
          periodFilter === 'all'
            ? 'Akumulasi dana keluar operasional'
            : `Periode: ${periodLabel}`
        }
        icon={<TrendingDown className="h-5 w-5" />}
        tone="red"
      />
      <StatCard
        title="Saldo Kas Akhir"
        value={formatCurrencyIDR(stats.balance)}
        subtitle="Selisih penerimaan dan pengeluaran"
        icon={<Wallet className="h-5 w-5" />}
        tone="blue"
      />
    </div>
  );
};
