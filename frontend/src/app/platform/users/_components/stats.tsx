import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ClipboardCheck,
  History,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import type { UserManagementTab, UserStatsSummary } from '@/lib/types/users';

interface StatsProps {
  stats: UserStatsSummary;
  activeTab: UserManagementTab;
  onTabChange: (tab: UserManagementTab) => void;
}

export const Stats: React.FC<StatsProps> = ({ stats, activeTab, onTabChange }) => {
  return (
    <div className="space-y-4">
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Pengguna"
          value={stats.totalUsers}
          subtitle="Seluruh akun terdaftar di platform"
          icon={<Users className="h-5 w-5" />}
          tone="green"
        />
        <StatCard
          title="Admin Masjid"
          value={stats.adminMosques}
          subtitle="Pengelola takmir masjid aktif"
          icon={<ShieldCheck className="h-5 w-5" />}
          tone="blue"
        />
        <StatCard
          title="Jamaah"
          value={stats.jemaah}
          subtitle="Akun jamaah terdaftar"
          icon={<UserCheck className="h-5 w-5" />}
          tone="slate"
        />
        <StatCard
          title="Permohonan Akses Pending"
          value={stats.pendingAccessRequests}
          subtitle="Menunggu verifikasi Admin Platform"
          icon={<ClipboardCheck className="h-5 w-5" />}
          tone="amber"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onTabChange('users')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'users'
                ? 'bg-[#0B5137] text-white'
                : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            <Users className="h-3.5 w-3.5" /> Daftar Pengguna
          </button>
          <button
            type="button"
            onClick={() => onTabChange('requests')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'requests'
                ? 'bg-[#0B5137] text-white'
                : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>Permohonan Akses</span>
            {stats.pendingAccessRequests > 0 && (
              <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-900">
                {stats.pendingAccessRequests}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => onTabChange('history')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'history'
                ? 'bg-[#0B5137] text-white'
                : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            <History className="h-3.5 w-3.5" /> Riwayat Login
          </button>
        </div>

        <Link
          to="/platform/mosques"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B5137]/20 px-3.5 py-2 text-xs font-bold text-[#0B5137] transition hover:bg-[#E8F4ED]"
          title="Kelola Permohonan Pendaftaran Masjid Baru di Data Masjid"
        >
          <Building2 className="h-3.5 w-3.5" />
          <span>Pendaftaran Masjid Baru &rarr;</span>
        </Link>
      </div>
    </div>
  );
};

