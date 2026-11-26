import React from 'react';
import { cn } from '@/utils/cn';

type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  className?: string;
}

const badgeTones: Record<BadgeTone, string> = {
  success: 'bg-[#E8F4ED] text-[#0B5137] border-[#0F6B48]/20',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone = 'neutral',
  className,
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        badgeTones[tone],
        className,
      )}
    >
      {label}
    </span>
  );
};

export function getStatusTone(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (
    s === 'aktif' ||
    s === 'active' ||
    s === 'selesai' ||
    s === 'income' ||
    s === 'pemasukan' ||
    s === 'terverifikasi' ||
    s === 'berhasil'
  ) {
    return 'success';
  }
  if (s === 'berlangsung' || s === 'terjadwal' || s === 'terencana' || s === 'publik') {
    return 'info';
  }
  if (s === 'diganti' || s === 'pending' || s === 'pending_verification' || s === 'internal') {
    return 'warning';
  }
  if (
    s === 'nonaktif' ||
    s === 'dibatalkan' ||
    s === 'expense' ||
    s === 'pengeluaran' ||
    s === 'gagal'
  ) {
    return 'danger';
  }
  return 'neutral';
}

