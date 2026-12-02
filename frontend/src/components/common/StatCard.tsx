import React from 'react';
import { cn } from '@/utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  tone?: 'green' | 'amber' | 'blue' | 'slate' | 'red';
  className?: string;
}

const toneClasses: Record<NonNullable<StatCardProps['tone']>, string> = {
  green: 'bg-[#E8F4ED] text-[#0B5137]',
  amber: 'bg-amber-50 text-[#D97706]',
  blue: 'bg-sky-50 text-sky-700',
  slate: 'bg-slate-100 text-slate-700',
  red: 'bg-red-50 text-red-600',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  tone = 'green',
  className,
}) => {
  return (
    <div
      className={cn(
        'flex w-full items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300',
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
          {title}
        </p>
        <p className="mt-2 truncate text-2xl font-extrabold text-[#172033]">
          {value}
        </p>
        {subtitle && (
          <p className="mt-1 truncate text-xs text-[#64748B]">{subtitle}</p>
        )}
      </div>
      <div
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
          toneClasses[tone],
        )}
      >
        {icon}
      </div>
    </div>
  );
};

