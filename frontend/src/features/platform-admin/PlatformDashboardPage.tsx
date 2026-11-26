import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Megaphone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Card } from '@/components/ui/Card';
import { dashboardService } from '@/services/endpoints/dashboardService';
import { moduleService } from '@/services/endpoints/moduleService';
import { mosqueService } from '@/services/endpoints/mosqueService';
import type { LoginHistoryItem, Mosque } from '@/types';
import { formatDateID, formatDateTimeID } from '@/utils/formatters';

export const PlatformDashboardPage: React.FC = () => {
  const { data: dashboard, isLoading: loadingDash } = useQuery({
    queryKey: ['platform-dashboard'],
    queryFn: () => dashboardService.getPlatformDashboard(),
  });

  const { data: mosques = [] } = useQuery({
    queryKey: ['mosques', 'ADMIN_PLATFORM'],
    queryFn: () => mosqueService.list(),
  });

  const { data: modules = [] } = useQuery({
    queryKey: ['system-modules'],
    queryFn: () => moduleService.list(),
  });

  const mosqueStatusDistribution = useMemo(() => {
    const active = mosques.filter((m) => m.is_active).length;
    const pendingOrInactive = mosques.filter((m) => !m.is_active).length;
    return [
      { name: 'Aktif Beroperasi', total: active },
      { name: 'Nonaktif / Menunggu', total: pendingOrInactive },
    ];
  }, [mosques]);

  const recentMosqueCols: DataTableColumn<Mosque>[] = [
    {
      key: 'name',
      header: 'Nama Masjid',
      render: (m) => (
        <div>
          <div className="font-bold text-[#172033]">{m.name}</div>
          <div className="text-xs text-[#64748B]">{m.city || '-'}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (m) => (
        <StatusBadge label={m.is_active ? 'Aktif' : 'Nonaktif'} tone={m.is_active ? 'success' : 'danger'} />
      ),
    },
    {
      key: 'created',
      header: 'Terdaftar',
      render: (m) => <span className="text-xs text-[#64748B]">{formatDateID(m.created_at)}</span>,
    },
  ];

  const loginCols: DataTableColumn<LoginHistoryItem>[] = [
    {
      key: 'user',
      header: 'Pengguna',
      render: (item) => (
        <div>
          <div className="font-bold text-[#172033]">{item.name}</div>
          <div className="text-xs text-[#64748B]">{item.email}</div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Peran',
      render: (item) => <StatusBadge label={item.role ?? '-'} tone="info" />,
    },
    {
      key: 'time',
      header: 'Waktu Akses',
      render: (item) => (
        <span className="text-xs text-[#64748B]">{formatDateTimeID(item.created_at)}</span>
      ),
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Banner Sambutan */}
      <div className="flex w-full flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#0B5137] via-[#0F6B48] to-[#168354] p-6 text-white shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" /> Pusat Kendali IMARUNA
          </div>
          <h2 className="mt-2.5 text-2xl font-extrabold">
            HALAMAN IMARUNA
          </h2>
          <p className="mt-1 text-sm text-emerald-100">
            Pantau pertumbuhan masjid terhubung, aktivitas pengguna, kegiatan umat, dan kestabilan platform.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/platform/mosques"
            className="rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0B5137] shadow-xs hover:bg-[#E8F4ED]"
          >
            Kelola Data Masjid
          </Link>
          <Link
            to="/platform/users"
            className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
          >
            Kelola Pengguna
          </Link>
        </div>
      </div>

      {/* KPI Grid Full-Width */}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Masjid Terdaftar"
          value={dashboard?.total_mosques ?? mosques.length}
          subtitle={`${dashboard?.active_mosques ?? 0} entitas berstatus aktif`}
          icon={<Building2 className="h-5 w-5" />}
          tone="green"
        />
        <StatCard
          title="Total Pengguna Sistem"
          value={dashboard?.total_users ?? 0}
          subtitle={`${dashboard?.total_jemaah ?? 0} akun Jamaah terdaftar`}
          icon={<Users className="h-5 w-5" />}
          tone="blue"
        />
        <StatCard
          title="Masjid Terverifikasi"
          value={dashboard?.active_mosques ?? 0}
          subtitle={`Menunggu: ${dashboard?.pending_mosques ?? 0}`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="green"
        />
        <StatCard
          title="Total Agenda Kegiatan"
          value={dashboard?.total_activities ?? 0}
          subtitle="Lintas seluruh masjid terdaftar"
          icon={<CalendarDays className="h-5 w-5" />}
          tone="amber"
        />
        <StatCard
          title="Total Pengumuman"
          value={dashboard?.total_announcements ?? 0}
          subtitle="Dipublikasikan kepada jamaah"
          icon={<Megaphone className="h-5 w-5" />}
          tone="slate"
        />
        <StatCard
          title="Status Katalog Modul"
          value={`${modules.length || 7} Modul`}
          subtitle="Arsitektur modular tanpa batasan tier"
          icon={<ShieldCheck className="h-5 w-5" />}
          tone="green"
        />
      </div>

      {/* Grafik & Entitas Terbaru */}
      <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-12">
        <Card
          title="Status Entitas Masjid"
          subtitle="Komposisi status keaktifan entitas masjid di platform"
          className="xl:col-span-5"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mosqueStatusDistribution} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="total" name="Jumlah Masjid" fill="#0F6B48" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="xl:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-bold text-[#172033]">Masjid Terbaru Terdaftar</h3>
            <Link to="/platform/mosques" className="text-xs font-bold text-[#0F6B48] hover:underline">
              Lihat Semua →
            </Link>
          </div>
          <DataTableWrapper
            caption="Masjid Terbaru Terdaftar"
            data={dashboard?.recent_mosques ?? []}
            columns={recentMosqueCols}
            keyExtractor={(m) => m.id}
            isLoading={loadingDash}
          />
        </div>
      </div>

      {/* Log Login Terbaru */}
      <div className="w-full space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#172033]">Aktivitas Login Terbaru</h3>
          <Link to="/platform/users" className="text-xs font-bold text-[#0F6B48] hover:underline">
            Buka Riwayat Lengkap →
          </Link>
        </div>
        <DataTableWrapper
          caption="Aktivitas Login Terbaru Platform"
          data={dashboard?.recent_logins ?? []}
          columns={loginCols}
          keyExtractor={(item,) => `${item.email}-${item.created_at}`}
          isLoading={loadingDash}
          emptyTitle="Belum ada catatan login"
        />
      </div>
    </div>
  );
};
