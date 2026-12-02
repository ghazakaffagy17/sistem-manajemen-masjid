import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  CalendarClock,
  CalendarDays,
  Megaphone,
  Newspaper,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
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
import { MosquePrayerScheduleCard } from '@/features/prayer-times/MosquePrayerScheduleCard';
import { Card } from '@/components/ui/Card';
import { dashboardService } from '@/services/endpoints/dashboardService';
import { mosqueService } from '@/services/endpoints/mosqueService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import type { Activity } from '@/types';
import { formatDateID, formatShortCurrencyIDR } from '@/utils/formatters';

export const MosqueDashboardPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const mosqueId =
    user?.role === 'ADMIN_MASJID'
      ? user.mosque_id || selectedMosqueId
      : selectedMosqueId;

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['mosque-dashboard', mosqueId],
    queryFn: () => dashboardService.getMosqueDashboard(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const { data: mosque } = useQuery({
    queryKey: ['mosque', mosqueId],
    queryFn: () => mosqueService.getById(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const { data: modules = [] } = useQuery({
    queryKey: ['mosque-modules', mosqueId],
    queryFn: () => mosqueService.getModules(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const disabledCodes = useMemo(() => {
    const set = new Set<string>();
    for (const m of modules) {
      if (!m.is_enabled && m.code) set.add(m.code.toUpperCase());
    }
    return set;
  }, [modules]);

  const cashFlowChart = [
    {
      name: 'Pemasukan',
      nominal: dashboard?.total_income ?? 0,
    },
    {
      name: 'Pengeluaran',
      nominal: dashboard?.total_expense ?? 0,
    },
    {
      name: 'Saldo Bersih',
      nominal: dashboard?.balance ?? 0,
    },
  ];

  const activityCols: DataTableColumn<Activity>[] = [
    {
      key: 'title',
      header: 'Agenda Kegiatan',
      render: (a) => (
        <div>
          <div className="font-bold text-[#172033]">{a.title}</div>
          <div className="text-xs text-[#64748B]">{a.speaker || '-'}</div>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Tanggal & Jam',
      render: (a) => (
        <div>
          <div className="font-medium">{formatDateID(a.date)}</div>
          <div className="text-xs text-[#64748B]">{a.time}</div>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Lokasi',
      render: (a) => <span className="text-xs text-[#64748B]">{a.location}</span>,
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Banner Masjid */}
      <div className="flex w-full flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#052B1E] via-[#0B5137] to-[#0E5E40] p-6 text-white shadow-sm">
        <div>
          <h2 className="text-2xl font-extrabold">
            {mosque?.name ?? user?.mosque_name ?? 'Workspace Takmir Masjid'}
          </h2>
          <p className="mt-1 text-sm text-emerald-100">
            {[mosque?.address, mosque?.city, mosque?.province].filter(Boolean).join(', ')}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/masjid/profile"
            className="rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0B5137] shadow-xs hover:bg-[#E8F4ED]"
          >
            Profil & Barcode QRIS
          </Link>
          {!disabledCodes.has('FINANCE') && (
            <Link
              to="/masjid/finances"
              className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
            >
              Catat Keuangan
            </Link>
          )}
        </div>
      </div>

      {/* Jadwal Waktu Salat Lokasi Masjid Terdaftar */}
      <MosquePrayerScheduleCard mosque={mosque} compact />

      {/* KPI Utama Full-Width */}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Saldo Kas Masjid"
          value={formatShortCurrencyIDR(dashboard?.balance ?? 0)}
          subtitle="Saldo aktif tercatat di sistem"
          icon={<Wallet className="h-5 w-5" />}
          tone="green"
        />
        <StatCard
          title="Total Pemasukan"
          value={formatShortCurrencyIDR(dashboard?.total_income ?? 0)}
          subtitle="Akumulasi infaq, sedekah & donasi"
          icon={<TrendingUp className="h-5 w-5" />}
          tone="blue"
        />
        <StatCard
          title="Total Pengeluaran"
          value={formatShortCurrencyIDR(dashboard?.total_expense ?? 0)}
          subtitle="Operasional, marbot & kegiatan"
          icon={<TrendingDown className="h-5 w-5" />}
          tone="amber"
        />
        <StatCard
          title="Kegiatan Mendatang"
          value={dashboard?.upcoming_activities_count ?? 0}
          subtitle={`Total ${dashboard?.total_activities ?? 0} agenda tercatat`}
          icon={<CalendarDays className="h-5 w-5" />}
          tone="green"
        />
        <StatCard
          title="Jadwal Imam/Muazin Hari Ini"
          value={dashboard?.total_schedules_today ?? 0}
          subtitle="Petugas sholat lima waktu terjadwal hari ini"
          icon={<CalendarClock className="h-5 w-5" />}
          tone="slate"
        />
        <StatCard
          title="Pengikut & Pengumuman"
          value={`${dashboard?.follower_count ?? 0} Pengikut`}
          subtitle={`${dashboard?.total_announcements ?? 0} pengumuman diterbitkan`}
          icon={<Users className="h-5 w-5" />}
          tone="blue"
        />
      </div>

      {/* Grafik Arus Kas & Kegiatan Mendatang */}
      <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-12">
        <Card
          title="Ikhtisar Arus Kas Masjid"
          subtitle="Perbandingan total pemasukan, pengeluaran, dan saldo akhir"
          className="xl:col-span-5"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashFlowChart} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis
                  tickFormatter={(v) => formatShortCurrencyIDR(v)}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  width={80}
                />
                <Tooltip formatter={(val) => formatShortCurrencyIDR(val)} />
                <Bar dataKey="nominal" name="Nominal (Rp)" fill="#0B5137" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="xl:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-bold text-[#172033]">Agenda Kegiatan Mendatang</h3>
            <Link to="/masjid/activities" className="text-xs font-bold text-[#0B5137] hover:underline">
              Kelola Kegiatan →
            </Link>
          </div>
          <DataTableWrapper
            caption="Agenda Kegiatan Mendatang"
            data={dashboard?.upcoming_activities ?? []}
            columns={activityCols}
            keyExtractor={(a) => a.id}
            isLoading={isLoading}
            emptyTitle="Belum ada kegiatan mendatang"
          />
        </div>
      </div>

      {/* Pengumuman Terbaru & Pintasan Modul */}
      <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-12">
        <Card
          title="Pengumuman Terbaru"
          subtitle="Maklumat yang diterbitkan ke jamaah"
          action={
            <Link to="/masjid/public-info" className="text-xs font-bold text-[#0B5137] hover:underline">
              Kelola →
            </Link>
          }
          className="xl:col-span-7"
        >
          {(dashboard?.recent_announcements ?? []).length === 0 ? (
            <p className="text-sm text-[#64748B]">Belum ada pengumuman terbaru.</p>
          ) : (
            <div className="space-y-3">
              {(dashboard?.recent_announcements ?? []).map((ann) => (
                <div
                  key={ann.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div>
                    <div className="text-sm font-bold text-[#172033]">{ann.title}</div>
                    <div className="text-xs text-[#64748B]">{formatDateID(ann.date)}</div>
                  </div>
                  <StatusBadge label={ann.category} tone="info" />
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Akses Cepat Modul" subtitle="Navigasi harian pengurus takmir" className="xl:col-span-5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {!disabledCodes.has('SCHEDULES') && (
              <Link
                to="/masjid/schedules"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-xs font-bold text-[#172033] hover:border-[#0B5137] hover:bg-[#E8F4ED]"
              >
                <CalendarClock className="h-4 w-4 text-[#0B5137]" /> Jadwal Imam & Muazin
              </Link>
            )}
            {!disabledCodes.has('ACTIVITIES') && (
              <Link
                to="/masjid/activities"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-xs font-bold text-[#172033] hover:border-[#0B5137] hover:bg-[#E8F4ED]"
              >
                <BookOpen className="h-4 w-4 text-[#0B5137]" /> Manajemen Kegiatan &amp; Kajian
              </Link>
            )}
            {!disabledCodes.has('NEWS') && (
              <Link
                to="/masjid/news"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-xs font-bold text-[#172033] hover:border-[#0B5137] hover:bg-[#E8F4ED]"
              >
                <Newspaper className="h-4 w-4 text-[#0B5137]" /> Berita &amp; Dakwah
              </Link>
            )}
            {!disabledCodes.has('PUBLIC_INFO') && (
              <Link
                to="/masjid/public-info"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-xs font-bold text-[#172033] hover:border-[#0B5137] hover:bg-[#E8F4ED]"
              >
                <Megaphone className="h-4 w-4 text-[#0B5137]" /> Pengumuman Publik
              </Link>
            )}
            <Link
              to="/masjid/module-config"
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-xs font-bold text-[#172033] hover:border-[#0B5137] hover:bg-[#E8F4ED]"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#0B5137]" /> Konfigurasi Modul
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

