import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PlatformPerformancePage } from '@/features/platform-admin/PlatformPerformancePage';
import { dashboardService } from '@/services/endpoints/dashboardService';
import type { PlatformPerformanceReport } from '@/types';

const mockReport: PlatformPerformanceReport = {
  checked_at: '2026-11-30T04:10:00.000Z',
  environment: 'development',
  health_score: {
    score: 97,
    status_label: 'Optimal',
    status_tone: 'success',
    breakdown: [
      {
        key: 'database',
        label: 'Ketersediaan & Ping Database',
        score: 25,
        max_score: 25,
        detail: 'MySQL terhubung (3.2 ms)',
      },
      {
        key: 'reliability',
        label: 'Reliabilitas HTTP API',
        score: 25,
        max_score: 25,
        detail: '100% respons non-5xx (0 server error)',
      },
      {
        key: 'latency',
        label: 'Kecepatan Respons (SLA < 150 ms)',
        score: 25,
        max_score: 25,
        detail: 'Avg 14.5 ms • P95 28.0 ms',
      },
      {
        key: 'runtime',
        label: 'Stabilitas Runtime & Memori',
        score: 22,
        max_score: 25,
        detail: 'Event loop 1.8 ms • Heap 61.2% (48.0/78.4 MB)',
      },
    ],
  },
  database: {
    connected: true,
    name: 'IMARUNA_db',
    ping_ms: 3.2,
    table_count: 21,
    size_mb: 2.45,
    approx_rows: 184,
    threads_connected: 4,
  },
  runtime: {
    uptime_seconds: 3725,
    node_version: 'v22.12.0',
    platform: 'darwin arm64',
    event_loop_lag_ms: 1.8,
    cpu: {
      cores: 8,
      model: 'Apple M2',
      load_avg_1m: 1.25,
      load_avg_5m: 1.1,
      estimated_usage_percent: 16,
    },
    memory: {
      rss_mb: 112.4,
      heap_used_mb: 48.0,
      heap_total_mb: 78.4,
      heap_usage_percent: 61.2,
      os_total_mb: 16384,
      os_used_mb: 8192,
      os_free_mb: 8192,
      os_usage_percent: 50,
    },
  },
  telemetry: {
    started_at: '2026-11-30T03:00:00.000Z',
    total_requests: 34,
    requests_per_minute: 2.8,
    success_rate_percent: 100,
    status_counts: {
      s2xx: 34,
      s3xx: 0,
      s4xx: 0,
      s5xx: 0,
      success_total: 34,
    },
    latency: {
      avg_ms: 14.5,
      p50_ms: 12,
      p95_ms: 28,
      max_ms: 39,
      sample_size: 34,
      sla_target_ms: 150,
    },
    latency_timeline: [
      { window: '11:08', requests: 12, avgLatencyMs: 13.2, p95LatencyMs: 24, errors: 0 },
      { window: '11:09', requests: 22, avgLatencyMs: 15.1, p95LatencyMs: 28, errors: 0 },
    ],
    portal_traffic: [
      { name: 'Portal Publik', requests: 14, errors: 0, avgLatencyMs: 11.2 },
      { name: 'Admin Masjid', requests: 9, errors: 0, avgLatencyMs: 18.4 },
      { name: 'Portal Jamaah', requests: 6, errors: 0, avgLatencyMs: 15.0 },
      { name: 'Admin Platform', requests: 3, errors: 0, avgLatencyMs: 12.6 },
      { name: 'Autentikasi', requests: 2, errors: 0, avgLatencyMs: 22.1 },
    ],
    recent_requests: [
      {
        method: 'GET',
        path: '/api/mosques',
        portal: 'Admin Platform',
        status_code: 200,
        latency_ms: 11.4,
        timestamp: '2026-11-30T04:09:50.000Z',
      },
    ],
  },
  database_entities: {
    mosques: { total: 2, active: 2, inactive: 0 },
    mosque_registrations: { total: 5, pending: 0, approved: 5, rejected: 0 },
    users: { total: 7, admin_masjid: 2, jamaah: 4, admin_platform: 1 },
    logins: {
      total: 18,
      last_24h: 6,
      by_role: [
        { role: 'Admin Masjid', count: 5 },
        { role: 'Portal Jamaah', count: 9 },
        { role: 'Admin Platform', count: 4 },
      ],
    },
    records: {
      activities: 8,
      announcements: 5,
      articles: 4,
      finances: 12,
      zakat_records: 3,
    },
  },
};

describe('PlatformPerformancePage Real Monitoring UI', () => {
  beforeEach(() => {
    if (typeof window.ResizeObserver === 'undefined') {
      window.ResizeObserver = class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      };
    }
    vi.spyOn(dashboardService, 'getPlatformPerformance').mockResolvedValue(mockReport);
    vi.spyOn(dashboardService, 'pingHealth').mockResolvedValue({
      status: 'OK',
      rttMs: 9.4,
      uptimeSeconds: 3725,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('menampilkan skor kesehatan sistem riil, jumlah masjid & pendaftaran akurat, dan log request live', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <PlatformPerformancePage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByTestId('system-health-score-badge')).toHaveTextContent('97');
    expect(screen.getByText('Optimal')).toBeInTheDocument();
    expect(screen.getByText(/2 terdaftar • 0 pending \(5 riwayat\)/i)).toBeInTheDocument();
    expect(screen.getByText(/21 Tabel/i)).toBeInTheDocument();
    expect(screen.getByText('/api/mosques')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/Ping Klien: 9\.4 ms/i)).toBeInTheDocument();
    });

    // Beralih mode diagram ke Riwayat Login Database
    fireEvent.click(screen.getByRole('button', { name: 'Riwayat Login' }));
    expect(
      await screen.findByText('Distribusi Riwayat Login Pengguna per Portal (Data MySQL)'),
    ).toBeInTheDocument();
  });
});
