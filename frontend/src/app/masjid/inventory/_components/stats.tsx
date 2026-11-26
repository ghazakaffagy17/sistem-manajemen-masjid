import React from 'react';
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  FileSpreadsheet,
  XCircle,
} from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import type { InventorySummary } from '@/lib/types/inventory';

interface InventoryStatsProps {
  summary: InventorySummary | undefined;
}

export const Stats: React.FC<InventoryStatsProps> = ({ summary }) => {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <StatCard
        title="Total Jenis Barang"
        value={`${summary?.total_items ?? 0} Jenis`}
        subtitle="Aset tercatat di sistem"
        icon={<Boxes className="h-5 w-5" />}
      />
      <StatCard
        title="Total Kuantitas Aset"
        value={`${summary?.total_quantity ?? 0} Unit`}
        subtitle="Akumulasi seluruh barang"
        icon={<FileSpreadsheet className="h-5 w-5" />}
      />
      <StatCard
        title="Kondisi Baik"
        value={`${summary?.count_baik ?? 0} Jenis`}
        subtitle="Berfungsi prima & layak"
        icon={<CheckCircle2 className="h-5 w-5" />}
        tone="green"
      />
      <StatCard
        title="Rusak Ringan"
        value={`${summary?.count_rusak_ringan ?? 0} Jenis`}
        subtitle="Perlu perbaikan kecil"
        icon={<AlertTriangle className="h-5 w-5" />}
        tone="amber"
      />
      <StatCard
        title="Rusak Berat"
        value={`${summary?.count_rusak_berat ?? 0} Jenis`}
        subtitle="Tidak dapat digunakan"
        icon={<XCircle className="h-5 w-5" />}
        tone="red"
      />
    </div>
  );
};
