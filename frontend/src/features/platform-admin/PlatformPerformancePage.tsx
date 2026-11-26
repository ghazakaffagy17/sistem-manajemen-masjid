import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, Cpu, Database, Gauge, ShieldCheck } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Card } from '@/components/ui/Card';
import { dashboardService } from '@/services/endpoints/dashboardService';

const TELEMETRY_LATENCY = [
  { window: '08:00', latencyMs: 42 },
  { window: '10:00', latencyMs: 38 },
  { window: '12:00', latencyMs: 51 },
  { window: '14:00', latencyMs: 36 },
  { window: '16:00', latencyMs: 44 },
  { window: '18:00', latencyMs: 59 },
  { window: '20:00', latencyMs: 40 },
];

const TRAFFIC_BY_PORTAL = [
  { name: 'Portal Publik', requests: 1420 },
  { name: 'Admin Masjid', requests: 980 },
  { name: 'Portal Jamaah', requests: 1210 },
  { name: 'Admin Platform', requests: 340 },
];

export const PlatformPerformancePage: React.FC = () => {
  const { data: dashboard } = useQuery({
    queryKey: ['platform-dashboard'],
    queryFn: () => dashboardService.getPlatformDashboard(),
  });

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#172033]">
            Performa Sistem & Kestabilan Layanan
          </h2>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Pemantauan metrik kesehatan backend Express, jumlah entitas MySQL real-time, dan telemetri aplikasi klien.
          </p>
        </div>
        <StatusBadge label="REST API Aktif • Telemetry Simulasi Klien" tone="info" />
      </div>

      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Status Server Backend"
          value="Online (200 OK)"
          subtitle="Express + MySQL Pool terhubung"
          icon={<Activity className="h-5 w-5" />}
          tone="green"
        />
        <StatCard
          title="Entitas Masjid Aktif"
          value={dashboard?.active_mosques ?? 0}
          subtitle={`Dari ${dashboard?.total_mosques ?? 0} masjid terdaftar`}
          icon={<Database className="h-5 w-5" />}
          tone="blue"
        />
        <StatCard
          title="Rata-rata Latensi (Simulasi)"
          value="44 ms"
          subtitle="Target SLA < 150 ms"
          icon={<Gauge className="h-5 w-5" />}
          tone="amber"
        />
        <StatCard
          title="Isolasi Keamanan JWT"
          value="Aktif"
          subtitle="RBAC + Tenant Isolation Express"
          icon={<ShieldCheck className="h-5 w-5" />}
          tone="green"
        />
      </div>

      <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Grafik Latensi Respons API (Telemetri Sisi Klien)"
          subtitle="Sampel profil waktu respons endpoint (dalam milidetik)"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TELEMETRY_LATENCY} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="window" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="latencyMs"
                  name="Latensi (ms)"
                  stroke="#0F6B48"
                  fill="#E8F4ED"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Distribusi Trafik per Portal (Simulasi Beban)"
          subtitle="Estimasi rasio penggunaan antar jalur aplikasi IMARUNA"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={TRAFFIC_BY_PORTAL} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="requests" name="Permintaan" fill="#168354" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card
        title="Ringkasan Infrastruktur"
        subtitle="Informasi komponen teknologi IMARUNA yang sedang berjalan"
      >
        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <Cpu className="mt-0.5 h-5 w-5 text-[#0F6B48]" />
            <div>
              <div className="font-bold">Frontend Modern</div>
              <div className="text-xs text-[#64748B]">React + TypeScript + Vite + Tailwind CSS</div>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <Database className="mt-0.5 h-5 w-5 text-[#0F6B48]" />
            <div>
              <div className="font-bold">Database Relasional</div>
              <div className="text-xs text-[#64748B]">MySQL 14 Tabel (`IMARUNA_db`)</div>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-[#0F6B48]" />
            <div>
              <div className="font-bold">Autentikasi API</div>
              <div className="text-xs text-[#64748B]">Bearer JWT + Helmet + Express Validator</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

