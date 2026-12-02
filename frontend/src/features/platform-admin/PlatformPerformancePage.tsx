import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  Building2,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Gauge,
  Globe,
  Info,
  RefreshCw,
  Server,
  ShieldCheck,
  Users,
} from 'lucide-react';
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
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { dashboardService } from '@/services/endpoints/dashboardService';
import type { PlatformPerformanceReport } from '@/types';
import { formatDateTimeID } from '@/utils/formatters';

interface BrowserTimingSnapshot {
  ttfbMs: number | null;
  domInteractiveMs: number | null;
  pageLoadMs: number | null;
}

function formatUptime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  if (days > 0) return `${days}h ${hours}j ${minutes}m`;
  if (hours > 0) return `${hours}j ${minutes}m ${secs}d`;
  if (minutes > 0) return `${minutes}m ${secs}d`;
  return `${secs} detik`;
}

function readBrowserNavigationTiming(): BrowserTimingSnapshot {
  if (typeof window === 'undefined' || typeof window.performance?.getEntriesByType !== 'function') {
    return { ttfbMs: null, domInteractiveMs: null, pageLoadMs: null };
  }

  const navEntries = window.performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  const nav = navEntries?.[0];
  if (!nav) {
    return { ttfbMs: null, domInteractiveMs: null, pageLoadMs: null };
  }

  const ttfbMs = nav.responseStart > 0 ? Math.round(nav.responseStart - nav.requestStart) : null;
  const domInteractiveMs = nav.domInteractive > 0 ? Math.round(nav.domInteractive) : null;
  const pageLoadMs = nav.loadEventEnd > 0 ? Math.round(nav.loadEventEnd) : null;

  return {
    ttfbMs: ttfbMs !== null && ttfbMs >= 0 ? ttfbMs : null,
    domInteractiveMs,
    pageLoadMs,
  };
}

function getHttpStatusBadgeTone(code: number): 'success' | 'warning' | 'danger' | 'info' {
  if (code >= 500) return 'danger';
  if (code >= 400) return 'warning';
  if (code >= 300) return 'info';
  return 'success';
}

export const PlatformPerformancePage: React.FC = () => {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [clientPingMs, setClientPingMs] = useState<number | null>(null);
  const [browserTiming] = useState<BrowserTimingSnapshot>(() => readBrowserNavigationTiming());
  const [portalViewMode, setPortalViewMode] = useState<'http_traffic' | 'login_history'>('http_traffic');

  const {
    data: report,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useQuery<PlatformPerformanceReport>({
    queryKey: ['platform-performance'],
    queryFn: () => dashboardService.getPlatformPerformance(),
    refetchInterval: autoRefresh ? 10000 : false,
  });

  const runLivePingAndRefresh = useCallback(async () => {
    try {
      const pingResult = await dashboardService.pingHealth();
      setClientPingMs(pingResult.rttMs);
    } catch {
      setClientPingMs(null);
    }
    await refetch();
  }, [refetch]);

  useEffect(() => {
    let active = true;
    dashboardService
      .pingHealth()
      .then((res) => {
        if (active) setClientPingMs(res.rttMs);
      })
      .catch(() => {
        if (active) setClientPingMs(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const healthScore = report?.health_score;
  const telemetry = report?.telemetry;
  const database = report?.database;
  const runtime = report?.runtime;
  const entities = report?.database_entities;

  const portalChartData = useMemo(() => {
    if (portalViewMode === 'login_history') {
      return (entities?.logins.by_role ?? []).map((item) => ({
        name: item.role,
        requests: item.count,
      }));
    }
    return telemetry?.portal_traffic ?? [];
  }, [portalViewMode, entities, telemetry]);

  const scoreValue = healthScore?.score ?? 0;
  const scoreRingColor =
    scoreValue >= 90
      ? 'border-[#0B5137] bg-[#E8F4ED] text-[#0B5137]'
      : scoreValue >= 75
        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
        : scoreValue >= 50
          ? 'border-amber-500 bg-amber-50 text-amber-800'
          : 'border-red-500 bg-red-50 text-red-700';

  return (
    <div className="w-full space-y-6">
      {/* Header & Live Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#172033]">
            Performa Sistem &amp; Pemantauan Web
          </h2>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Telemetri server Express, kesehatan database MySQL, trafik HTTP API aktual, dan metrik performa browser secara real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            label={
              isError
                ? 'Koneksi API Terganggu'
                : database?.connected
                  ? 'Terhubung Real-Time • Data Asli Server & MySQL'
                  : 'Memuat Telemetri...'
            }
            tone={isError ? 'danger' : database?.connected ? 'success' : 'info'}
          />
          <button
            type="button"
            onClick={() => setAutoRefresh((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              autoRefresh
                ? 'border-[#0B5137] bg-[#E8F4ED] text-[#0B5137]'
                : 'border-slate-200 bg-white text-[#475569] hover:bg-slate-50'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>{autoRefresh ? 'Auto-Refresh 10d: Aktif' : 'Auto-Refresh: Jeda'}</span>
          </button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={isFetching}
            onClick={() => void runLivePingAndRefresh()}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Uji Ping &amp; Segarkan</span>
          </Button>
        </div>
      </div>

      {/* Skor Performa Web Keseluruhan (Standar Pemantau Sistem Web 0-100) */}
      <Card className="border-[#0B5137]/20 bg-gradient-to-br from-white via-white to-[#F4FAF6]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div
              data-testid="system-health-score-badge"
              className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border-2 ${scoreRingColor}`}
            >
              <span className="text-2xl font-black leading-none">
                {isLoading ? '--' : scoreValue}
              </span>
              <span className="mt-1 text-[10px] font-extrabold uppercase tracking-wider">
                / 100
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
                  Indeks Kesehatan &amp; Performa Sistem Web
                </span>
                {healthScore && (
                  <StatusBadge label={healthScore.status_label} tone={healthScore.status_tone} />
                )}
              </div>
              <h3 className="mt-1 text-lg font-extrabold text-[#172033]">
                {isLoading
                  ? 'Menghitung skor kesehatan sistem...'
                  : scoreValue >= 90
                    ? 'Seluruh layanan berjalan optimal di bawah ambang SLA.'
                    : scoreValue >= 75
                      ? 'Sistem berjalan baik dan stabil.'
                      : 'Terdeteksi beban tinggi atau gangguan komponen, periksa detail di bawah.'}
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                {report?.checked_at
                  ? `Pemeriksaan terakhir: ${formatDateTimeID(report.checked_at)} • Mode: ${report.environment}`
                  : 'Menghubungkan ke endpoint diagnostik...'}
              </p>
            </div>
          </div>

          {/* 4 Pilar Skor Standar Web */}
          <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:max-w-2xl">
            {(healthScore?.breakdown ?? []).map((item) => {
              const pct = item.max_score > 0 ? Math.round((item.score / item.max_score) * 100) : 0;
              return (
                <div
                  key={item.key}
                  className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#172033]">
                    <span className="truncate">{item.label}</span>
                    <span className="font-mono text-[#0B5137]">
                      {item.score}/{item.max_score}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        pct >= 80 ? 'bg-[#0B5137]' : pct >= 55 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1 truncate text-[11px] text-[#64748B]">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* 4 KPI Utama Real-Time */}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Status Server & Database"
          value={database?.connected ? 'Online (200 OK)' : isLoading ? 'Memeriksa...' : 'Gangguan DB'}
          subtitle={
            runtime
              ? `Uptime ${formatUptime(runtime.uptime_seconds)} • Ping DB ${database?.ping_ms ?? 0} ms`
              : 'Express + MySQL Pool'
          }
          icon={<Activity className="h-5 w-5" />}
          tone={database?.connected ? 'green' : 'red'}
        />

        <StatCard
          title="Masjid & Pendaftaran (Riil)"
          value={`${entities?.mosques.active ?? 0} Aktif`}
          subtitle={`${entities?.mosques.total ?? 0} terdaftar • ${entities?.mosque_registrations.pending ?? 0} pending (${entities?.mosque_registrations.total ?? 0} riwayat)`}
          icon={<Building2 className="h-5 w-5" />}
          tone="blue"
        />

        <StatCard
          title="Latensi API Nyata (SLA < 150 ms)"
          value={
            telemetry
              ? `${telemetry.latency.sample_size > 0 ? telemetry.latency.avg_ms : database?.ping_ms ?? 0} ms`
              : '-- ms'
          }
          subtitle={`P95: ${telemetry?.latency.p95_ms ?? 0} ms • Ping Klien: ${clientPingMs ?? '--'} ms`}
          icon={<Gauge className="h-5 w-5" />}
          tone="amber"
        />

        <StatCard
          title="Keandalan HTTP API"
          value={`${telemetry?.success_rate_percent ?? 100}%`}
          subtitle={`${telemetry?.total_requests ?? 0} request aktif • ${telemetry?.status_counts.s5xx ?? 0} error 5xx`}
          icon={<ShieldCheck className="h-5 w-5" />}
          tone={(telemetry?.status_counts.s5xx ?? 0) > 0 ? 'amber' : 'green'}
        />
      </div>

      {/* Dua Diagram Utama (100% Data Riil) */}
      <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Grafik Latensi Respons API Nyata (Per Menit)"
          subtitle={
            telemetry
              ? `Rata-rata & P95 waktu proses server sejak ${formatDateTimeID(telemetry.started_at)} (dalam milidetik)`
              : 'Memuat riwayat latensi server...'
          }
        >
          {telemetry && telemetry.latency_timeline.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={telemetry.latency_timeline}
                  margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="window" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} unit="ms" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="avgLatencyMs"
                    name="Rata-rata Latensi (ms)"
                    stroke="#0B5137"
                    fill="#E8F4ED"
                    strokeWidth={2.5}
                  />
                  <Area
                    type="monotone"
                    dataKey="p95LatencyMs"
                    name="P95 Latensi (ms)"
                    stroke="#C5A15A"
                    fill="#FEF3C7"
                    fillOpacity={0.35}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 text-xs text-[#64748B]">
              Belum ada sampel jendela waktu. Klik &quot;Uji Ping &amp; Segarkan&quot; atau akses modul untuk merekam trafik.
            </div>
          )}
        </Card>

        <Card
          title={
            portalViewMode === 'http_traffic'
              ? 'Distribusi Permintaan HTTP API per Portal (Data Server Riil)'
              : 'Distribusi Riwayat Login Pengguna per Portal (Data MySQL)'
          }
          subtitle={
            portalViewMode === 'http_traffic'
              ? 'Total panggilan endpoint REST API backend sejak server berjalan (bukan jumlah pendaftar masjid)'
              : 'Jumlah sesi login berhasil yang tersimpan di tabel login_histories database'
          }
          action={
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPortalViewMode('http_traffic')}
                className={`rounded-lg px-2.5 py-1 font-bold transition ${
                  portalViewMode === 'http_traffic'
                    ? 'bg-[#0B5137] text-white shadow-2xs'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                Request API
              </button>
              <button
                type="button"
                onClick={() => setPortalViewMode('login_history')}
                className={`rounded-lg px-2.5 py-1 font-bold transition ${
                  portalViewMode === 'login_history'
                    ? 'bg-[#0B5137] text-white shadow-2xs'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                Riwayat Login
              </button>
            </div>
          }
        >
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-emerald-900/15 bg-[#F4FAF6] px-3 py-2 text-[11px] leading-relaxed text-[#063827]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0B5137]" />
            <span>
              <strong>Penjelasan Akurasi Diagram:</strong>{' '}
              {portalViewMode === 'http_traffic' ? (
                <>
                  Angka pada grafik ini adalah <strong>jumlah permintaan HTTP API aktual</strong> yang masuk ke server per jalur portal (misalnya membuka dashboard, kas, jadwal salat, atau data masjid), <strong>bukan</strong> jumlah pendaftaran masjid. Data entitas masjid riil ({entities?.mosques.total ?? 0} masjid) ditampilkan pada panel Rekonsiliasi Database di bawah.
                </>
              ) : (
                <>
                  Angka ini berasal langsung dari tabel <code>login_histories</code> di MySQL ({entities?.logins.total ?? 0} total login, {entities?.logins.last_24h ?? 0} dalam 24 jam terakhir).
                </>
              )}
            </span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={portalChartData}
                margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar
                  dataKey="requests"
                  name={portalViewMode === 'http_traffic' ? 'Permintaan API' : 'Jumlah Login'}
                  fill="#0B5137"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Rekonsiliasi Data Entitas & Pendaftaran Riil (MySQL) + Kesehatan Server & Web Browser */}
      <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Data Entitas & Pendaftaran Riil (IMARUNA_db)"
          subtitle="Angka faktual langsung dari database untuk dicocokkan dengan halaman Data Masjid & Pengguna"
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[11px] font-bold uppercase text-[#64748B]">Masjid Terdaftar</div>
              <div className="mt-1 text-2xl font-black text-[#172033]">
                {entities?.mosques.total ?? 0}
              </div>
              <div className="text-[11px] text-[#0B5137] font-semibold">
                {entities?.mosques.active ?? 0} aktif • {entities?.mosques.inactive ?? 0} nonaktif
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[11px] font-bold uppercase text-[#64748B]">Permohonan Daftar</div>
              <div className="mt-1 text-2xl font-black text-[#172033]">
                {entities?.mosque_registrations.total ?? 0}
              </div>
              <div className="text-[11px] text-[#64748B]">
                Pending: {entities?.mosque_registrations.pending ?? 0} • Disetujui:{' '}
                {entities?.mosque_registrations.approved ?? 0}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-[11px] font-bold uppercase text-[#64748B]">Akun Pengguna</div>
              <div className="mt-1 text-2xl font-black text-[#172033]">
                {entities?.users.total ?? 0}
              </div>
              <div className="text-[11px] text-[#64748B]">
                Takmir: {entities?.users.admin_masjid ?? 0} • Jamaah: {entities?.users.jamaah ?? 0}
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-5">
            <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2">
              <div className="text-[10px] font-bold uppercase text-[#64748B]">Kegiatan</div>
              <div className="mt-0.5 font-extrabold text-[#172033]">
                {entities?.records.activities ?? 0}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2">
              <div className="text-[10px] font-bold uppercase text-[#64748B]">Pengumuman</div>
              <div className="mt-0.5 font-extrabold text-[#172033]">
                {entities?.records.announcements ?? 0}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2">
              <div className="text-[10px] font-bold uppercase text-[#64748B]">Berita/Dakwah</div>
              <div className="mt-0.5 font-extrabold text-[#172033]">
                {entities?.records.articles ?? 0}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2">
              <div className="text-[10px] font-bold uppercase text-[#64748B]">Kas/Infaq</div>
              <div className="mt-0.5 font-extrabold text-[#172033]">
                {entities?.records.finances ?? 0}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2">
              <div className="text-[10px] font-bold uppercase text-[#64748B]">Zakat</div>
              <div className="mt-0.5 font-extrabold text-[#172033]">
                {entities?.records.zakat_records ?? 0}
              </div>
            </div>
          </div>
        </Card>

        {/* Kesehatan Runtime Server, Database & Web Browser */}
        <Card
          title="Telemetri Infrastruktur & Performa Web"
          subtitle="Sumber daya Node.js, MySQL aktual, serta metrik pemuatan halaman sisi browser"
        >
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <Server className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5137]" />
              <div className="min-w-0">
                <div className="font-bold text-[#172033]">Runtime Server &amp; Event Loop</div>
                <div className="mt-0.5 text-[#475569]">
                  {runtime ? `${runtime.node_version} (${runtime.platform})` : 'Node.js Express'}
                </div>
                <div className="mt-1 text-[11px] text-[#64748B]">
                  Event Loop Lag: <strong>{runtime?.event_loop_lag_ms ?? 0} ms</strong> • Throughput:{' '}
                  <strong>{telemetry?.requests_per_minute ?? 0} req/mnt</strong>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <Cpu className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5137]" />
              <div className="min-w-0">
                <div className="font-bold text-[#172033]">CPU &amp; Memori Server</div>
                <div className="mt-0.5 text-[#475569]">
                  {runtime
                    ? `${runtime.cpu.cores} Core • Load 1m: ${runtime.cpu.load_avg_1m} (${runtime.cpu.estimated_usage_percent}%)`
                    : 'Memuat CPU...'}
                </div>
                <div className="mt-1 text-[11px] text-[#64748B]">
                  Heap: <strong>{runtime?.memory.heap_used_mb ?? 0}/{runtime?.memory.heap_total_mb ?? 0} MB</strong> ({runtime?.memory.heap_usage_percent ?? 0}%) • RSS {runtime?.memory.rss_mb ?? 0} MB
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5137]" />
              <div className="min-w-0">
                <div className="font-bold text-[#172033]">
                  Database Relasional ({database?.name ?? 'IMARUNA_db'})
                </div>
                <div className="mt-0.5 text-[#475569]">
                  <strong>{database?.table_count ?? 0} Tabel</strong> • Ukuran{' '}
                  <strong>{database?.size_mb ?? 0} MB</strong>
                </div>
                <div className="mt-1 text-[11px] text-[#64748B]">
                  Koneksi Aktif: <strong>{database?.threads_connected ?? 1}</strong> • Ping{' '}
                  <strong>{database?.ping_ms ?? 0} ms</strong>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <Globe className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5137]" />
              <div className="min-w-0">
                <div className="font-bold text-[#172033]">Performa Browser Klien (Navigation Timing)</div>
                <div className="mt-0.5 text-[#475569]">
                  TTFB: <strong>{browserTiming.ttfbMs !== null ? `${browserTiming.ttfbMs} ms` : 'N/A'}</strong> • DOM Ready:{' '}
                  <strong>{browserTiming.domInteractiveMs !== null ? `${browserTiming.domInteractiveMs} ms` : 'N/A'}</strong>
                </div>
                <div className="mt-1 text-[11px] text-[#64748B]">
                  Page Load: <strong>{browserTiming.pageLoadMs !== null ? `${browserTiming.pageLoadMs} ms` : 'N/A'}</strong> • API Ping:{' '}
                  <strong>{clientPingMs !== null ? `${clientPingMs} ms` : '--'}</strong>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Ringkasan Status HTTP & Log Permintaan API Terakhir */}
      <Card
        title="Jejak Permintaan HTTP API Terakhir (Live Trace)"
        subtitle="Pantau kode status HTTP dan waktu respons endpoint aktual untuk memastikan seluruh modul berjalan sehat"
        action={
          telemetry && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[#0B5137]">
                2xx Sukses: {telemetry.status_counts.s2xx}
              </span>
              <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-amber-800">
                4xx Klien: {telemetry.status_counts.s4xx}
              </span>
              <span className="rounded-lg bg-red-50 px-2.5 py-1 text-red-700">
                5xx Server: {telemetry.status_counts.s5xx}
              </span>
            </div>
          )
        }
      >
        {telemetry && telemetry.recent_requests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-2.5 pr-3">Waktu</th>
                  <th className="py-2.5 pr-3">Metode</th>
                  <th className="py-2.5 pr-3">Endpoint</th>
                  <th className="py-2.5 pr-3">Portal</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Latensi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {telemetry.recent_requests.map((log, idx) => (
                  <tr key={`${log.timestamp}-${idx}`} className="hover:bg-slate-50/70">
                    <td className="py-2 pr-3 font-mono text-[11px] text-[#64748B]">
                      {formatDateTimeID(log.timestamp)}
                    </td>
                    <td className="py-2 pr-3">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#172033]">
                        {log.method}
                      </span>
                    </td>
                    <td className="py-2 pr-3 font-mono text-[11px] text-[#172033]">{log.path}</td>
                    <td className="py-2 pr-3 text-[#475569]">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3 text-[#0B5137]" />
                        {log.portal}
                      </span>
                    </td>
                    <td className="py-2 pr-3">
                      <StatusBadge
                        label={String(log.status_code)}
                        tone={getHttpStatusBadgeTone(log.status_code)}
                      />
                    </td>
                    <td className="py-2 text-right font-mono font-bold text-[#0B5137]">
                      {log.latency_ms} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-xs text-[#64748B]">
            <CheckCircle2 className="h-4 w-4 text-[#0B5137]" />
            <span>
              Belum ada jejak request lain sejak server baru dimulai. Navigasikan menu di aplikasi atau klik &quot;Uji Ping &amp; Segarkan&quot; untuk melihat log telemetri langsung.
            </span>
          </div>
        )}
      </Card>
    </div>
  );
};
