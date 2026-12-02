const os = require('os');

const MAX_LATENCY_SAMPLES = 250;
const MAX_MINUTE_BUCKETS = 24;
const MAX_RECENT_REQUESTS = 15;

const PORTAL_NAMES = [
  'Portal Publik',
  'Admin Masjid',
  'Portal Jamaah',
  'Admin Platform',
  'Autentikasi',
];

function createEmptyState() {
  const portals = {};
  for (const name of PORTAL_NAMES) {
    portals[name] = {
      name,
      requests: 0,
      errors: 0,
      totalLatencyMs: 0,
    };
  }

  return {
    startedAt: new Date().toISOString(),
    totalRequests: 0,
    statusCounts: {
      s2xx: 0,
      s3xx: 0,
      s4xx: 0,
      s5xx: 0,
    },
    latencySamples: [],
    minuteBuckets: new Map(),
    portals,
    recentRequests: [],
  };
}

const telemetryState = createEmptyState();

/**
 * Klasifikasikan request HTTP ke portal yang akurat berdasarkan role JWT (jika terautentikasi)
 * dan prefix endpoint REST API.
 */
function classifyPortal(req) {
  const role = String(req.user?.role || '').trim().toUpperCase();
  const path = String(req.originalUrl || req.url || '').split('?')[0];

  if (path.startsWith('/api/auth')) {
    return 'Autentikasi';
  }
  if (role === 'ADMIN_PLATFORM') {
    return 'Admin Platform';
  }
  if (role === 'ADMIN_MASJID') {
    return 'Admin Masjid';
  }
  if (role === 'JEMAAH' || role === 'JAMAAH') {
    return 'Portal Jamaah';
  }

  if (path.startsWith('/api/public') || path.startsWith('/api/articles/public') || path === '/health' || path === '/api/health') {
    return 'Portal Publik';
  }
  if (
    path.startsWith('/api/dashboard/platform') ||
    path.startsWith('/api/users') ||
    path.startsWith('/api/modules') ||
    path.startsWith('/api/articles') ||
    path.startsWith('/api/mosques/registration-requests')
  ) {
    return 'Admin Platform';
  }
  if (path.startsWith('/api/mosques')) {
    return 'Admin Masjid';
  }
  if (path.startsWith('/api/follows') || path.startsWith('/api/notifications')) {
    return 'Portal Jamaah';
  }
  return 'Portal Publik';
}

function formatWibMinuteWindow(date) {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return date.toISOString().slice(11, 16);
  }
}

function calculatePercentile(sortedValues, percentile) {
  if (!sortedValues.length) return 0;
  const idx = Math.min(
    sortedValues.length - 1,
    Math.max(0, Math.ceil((percentile / 100) * sortedValues.length) - 1)
  );
  return sortedValues[idx];
}

function recordRequestTelemetry(req, statusCode, latencyMs) {
  const path = String(req.originalUrl || req.url || '').split('?')[0];
  if (!path.startsWith('/api') && path !== '/health') return;
  if (req.method === 'OPTIONS') return;

  const roundedLatency = Math.max(0, Number(latencyMs.toFixed(2)));
  const now = new Date();
  const portalName = classifyPortal(req);

  telemetryState.totalRequests += 1;

  if (statusCode >= 500) {
    telemetryState.statusCounts.s5xx += 1;
  } else if (statusCode >= 400) {
    telemetryState.statusCounts.s4xx += 1;
  } else if (statusCode >= 300) {
    telemetryState.statusCounts.s3xx += 1;
  } else {
    telemetryState.statusCounts.s2xx += 1;
  }

  telemetryState.latencySamples.push(roundedLatency);
  if (telemetryState.latencySamples.length > MAX_LATENCY_SAMPLES) {
    telemetryState.latencySamples.shift();
  }

  const portalEntry = telemetryState.portals[portalName];
  if (portalEntry) {
    portalEntry.requests += 1;
    portalEntry.totalLatencyMs += roundedLatency;
    if (statusCode >= 500) {
      portalEntry.errors += 1;
    }
  }

  // Ring buffer bucket per menit (WIB)
  const minuteEpoch = Math.floor(now.getTime() / 60000);
  let bucket = telemetryState.minuteBuckets.get(minuteEpoch);
  if (!bucket) {
    bucket = {
      minuteEpoch,
      window: formatWibMinuteWindow(now),
      requests: 0,
      errors: 0,
      latencies: [],
    };
    telemetryState.minuteBuckets.set(minuteEpoch, bucket);
    if (telemetryState.minuteBuckets.size > MAX_MINUTE_BUCKETS) {
      const oldestKey = telemetryState.minuteBuckets.keys().next().value;
      telemetryState.minuteBuckets.delete(oldestKey);
    }
  }

  bucket.requests += 1;
  if (statusCode >= 500) bucket.errors += 1;
  bucket.latencies.push(roundedLatency);
  if (bucket.latencies.length > 200) {
    bucket.latencies.shift();
  }

  // Simpan jejak permintaan API terbaru (kecuali polling /platform/performance itu sendiri agar tidak mendominasi)
  if (!path.endsWith('/dashboard/platform/performance')) {
    telemetryState.recentRequests.unshift({
      method: req.method,
      path,
      portal: portalName,
      status_code: statusCode,
      latency_ms: roundedLatency,
      timestamp: now.toISOString(),
    });
    if (telemetryState.recentRequests.length > MAX_RECENT_REQUESTS) {
      telemetryState.recentRequests.length = MAX_RECENT_REQUESTS;
    }
  }
}

/**
 * Express middleware untuk mengukur waktu respons tiap endpoint API secara akurat
 */
function telemetryMiddleware(req, res, next) {
  const startNs = process.hrtime.bigint();
  res.on('finish', () => {
    const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1e6;
    recordRequestTelemetry(req, res.statusCode || 200, elapsedMs);
  });
  next();
}

/**
 * Mengukur delay Event Loop Node.js secara instan tanpa menyimpan interval/handle terbuka
 */
function measureEventLoopLagMs() {
  return new Promise((resolve) => {
    const startNs = process.hrtime.bigint();
    setImmediate(() => {
      const lagMs = Number(process.hrtime.bigint() - startNs) / 1e6;
      resolve(Number(Math.max(0, lagMs).toFixed(2)));
    });
  });
}

function getTelemetrySnapshot() {
  const sorted = [...telemetryState.latencySamples].sort((a, b) => a - b);
  const sampleCount = sorted.length;
  const avgLatencyMs = sampleCount
    ? Number((sorted.reduce((sum, val) => sum + val, 0) / sampleCount).toFixed(1))
    : 0;
  const p50LatencyMs = Number(calculatePercentile(sorted, 50).toFixed(1));
  const p95LatencyMs = Number(calculatePercentile(sorted, 95).toFixed(1));
  const maxLatencyMs = sampleCount ? Number(sorted[sampleCount - 1].toFixed(1)) : 0;

  const totalRequests = telemetryState.totalRequests;
  const serverErrors = telemetryState.statusCounts.s5xx;
  const clientErrors = telemetryState.statusCounts.s4xx;
  const successRequests = telemetryState.statusCounts.s2xx + telemetryState.statusCounts.s3xx;
  const successRatePercent = totalRequests > 0
    ? Number((((totalRequests - serverErrors) / totalRequests) * 100).toFixed(2))
    : 100;
  const uptimeMinutes = Math.max(1 / 60, process.uptime() / 60);
  const requestsPerMinute = Number((totalRequests / uptimeMinutes).toFixed(2));

  const latencyTimeline = [...telemetryState.minuteBuckets.values()]
    .sort((a, b) => a.minuteEpoch - b.minuteEpoch)
    .map((bucket) => {
      const bucketSorted = [...bucket.latencies].sort((a, b) => a - b);
      const bucketAvg = bucket.latencies.length
        ? Number((bucket.latencies.reduce((s, v) => s + v, 0) / bucket.latencies.length).toFixed(1))
        : 0;
      const bucketP95 = Number(calculatePercentile(bucketSorted, 95).toFixed(1));
      return {
        window: bucket.window,
        requests: bucket.requests,
        avgLatencyMs: bucketAvg,
        p95LatencyMs: bucketP95,
        errors: bucket.errors,
      };
    });

  const portalTraffic = PORTAL_NAMES.map((name) => {
    const item = telemetryState.portals[name];
    return {
      name: item.name,
      requests: item.requests,
      errors: item.errors,
      avgLatencyMs: item.requests > 0
        ? Number((item.totalLatencyMs / item.requests).toFixed(1))
        : 0,
    };
  });

  return {
    started_at: telemetryState.startedAt,
    total_requests: totalRequests,
    requests_per_minute: requestsPerMinute,
    success_rate_percent: successRatePercent,
    status_counts: {
      s2xx: telemetryState.statusCounts.s2xx,
      s3xx: telemetryState.statusCounts.s3xx,
      s4xx: clientErrors,
      s5xx: serverErrors,
      success_total: successRequests,
    },
    latency: {
      avg_ms: avgLatencyMs,
      p50_ms: p50LatencyMs,
      p95_ms: p95LatencyMs,
      max_ms: maxLatencyMs,
      sample_size: sampleCount,
      sla_target_ms: 150,
    },
    latency_timeline: latencyTimeline,
    portal_traffic: portalTraffic,
    recent_requests: [...telemetryState.recentRequests],
  };
}

function getRuntimeResourceSnapshot(eventLoopLagMs) {
  const memUsage = process.memoryUsage();
  const totalOsMemMb = Math.round(os.totalmem() / (1024 * 1024));
  const freeOsMemMb = Math.round(os.freemem() / (1024 * 1024));
  const usedOsMemMb = Math.max(0, totalOsMemMb - freeOsMemMb);
  const osUsagePercent = totalOsMemMb > 0
    ? Number(((usedOsMemMb / totalOsMemMb) * 100).toFixed(1))
    : 0;

  const heapUsedMb = Number((memUsage.heapUsed / (1024 * 1024)).toFixed(1));
  const heapTotalMb = Number((memUsage.heapTotal / (1024 * 1024)).toFixed(1));
  const rssMb = Number((memUsage.rss / (1024 * 1024)).toFixed(1));
  const heapUsagePercent = heapTotalMb > 0
    ? Number(((heapUsedMb / heapTotalMb) * 100).toFixed(1))
    : 0;

  const cpus = os.cpus() || [];
  const cores = Math.max(1, cpus.length);
  const loadAvg = os.loadavg();
  const load1m = Number((loadAvg[0] || 0).toFixed(2));
  const cpuLoadPercent = Math.min(100, Math.max(0, Math.round((load1m / cores) * 100)));

  return {
    uptime_seconds: Math.floor(process.uptime()),
    node_version: process.version,
    platform: `${os.platform()} ${os.arch()}`,
    event_loop_lag_ms: eventLoopLagMs,
    cpu: {
      cores,
      model: cpus[0]?.model || 'Server CPU',
      load_avg_1m: load1m,
      load_avg_5m: Number((loadAvg[1] || 0).toFixed(2)),
      estimated_usage_percent: cpuLoadPercent,
    },
    memory: {
      rss_mb: rssMb,
      heap_used_mb: heapUsedMb,
      heap_total_mb: heapTotalMb,
      heap_usage_percent: heapUsagePercent,
      os_total_mb: totalOsMemMb,
      os_used_mb: usedOsMemMb,
      os_free_mb: freeOsMemMb,
      os_usage_percent: osUsagePercent,
    },
  };
}

/**
 * Hitung Skor Kesehatan & Performa Web Standar (0-100) berdasarkan 4 pilar terukur
 */
function calculateSystemHealthScore({ dbConnected, dbPingMs, telemetry, runtime }) {
  // 1. Database Connectivity & Ping (25 poin)
  let dbScore = 0;
  if (dbConnected) {
    if (dbPingMs <= 25) dbScore = 25;
    else if (dbPingMs <= 80) dbScore = 22;
    else if (dbPingMs <= 180) dbScore = 17;
    else dbScore = 10;
  }

  // 2. Reliabilitas HTTP API (25 poin — berdasar success rate tanpa 5xx)
  const successRate = telemetry.success_rate_percent;
  let reliabilityScore = 25;
  if (successRate < 99.9) {
    reliabilityScore = Math.max(0, Math.round((successRate / 100) * 25 - telemetry.status_counts.s5xx * 2));
  }

  // 3. Kecepatan Respons SLA < 150ms (25 poin — berdasar P95 / Avg latency)
  const effectiveLatency = telemetry.latency.sample_size > 0
    ? telemetry.latency.p95_ms * 0.6 + telemetry.latency.avg_ms * 0.4
    : dbPingMs;
  let latencyScore = 25;
  if (effectiveLatency > 500) latencyScore = 6;
  else if (effectiveLatency > 300) latencyScore = 13;
  else if (effectiveLatency > 150) latencyScore = 19;
  else if (effectiveLatency > 90) latencyScore = 23;

  // 4. Stabilitas Runtime: Event Loop Lag & Heap Memory (25 poin)
  const lag = runtime.event_loop_lag_ms;
  const heapPct = runtime.memory.heap_usage_percent;
  let runtimeScore = 25;
  if (lag > 100) runtimeScore -= 12;
  else if (lag > 40) runtimeScore -= 6;
  else if (lag > 15) runtimeScore -= 2;

  if (heapPct > 92) runtimeScore -= 10;
  else if (heapPct > 85) runtimeScore -= 4;
  runtimeScore = Math.max(0, runtimeScore);

  const score = Math.min(100, Math.max(0, dbScore + reliabilityScore + latencyScore + runtimeScore));

  let statusLabel = 'Optimal';
  let statusTone = 'success';
  if (score < 50 || !dbConnected) {
    statusLabel = 'Kritis';
    statusTone = 'danger';
  } else if (score < 75) {
    statusLabel = 'Perlu Perhatian';
    statusTone = 'warning';
  } else if (score < 90) {
    statusLabel = 'Stabil';
    statusTone = 'success';
  }

  return {
    score,
    status_label: statusLabel,
    status_tone: statusTone,
    breakdown: [
      {
        key: 'database',
        label: 'Ketersediaan & Ping Database',
        score: dbScore,
        max_score: 25,
        detail: dbConnected ? `MySQL terhubung (${dbPingMs} ms)` : 'Koneksi MySQL gagal',
      },
      {
        key: 'reliability',
        label: 'Reliabilitas HTTP API',
        score: reliabilityScore,
        max_score: 25,
        detail: `${successRate}% respons non-5xx (${telemetry.status_counts.s5xx} server error)`,
      },
      {
        key: 'latency',
        label: 'Kecepatan Respons (SLA < 150 ms)',
        score: latencyScore,
        max_score: 25,
        detail: telemetry.latency.sample_size > 0
          ? `Avg ${telemetry.latency.avg_ms} ms • P95 ${telemetry.latency.p95_ms} ms`
          : `Ping awal ${dbPingMs} ms`,
      },
      {
        key: 'runtime',
        label: 'Stabilitas Runtime & Memori',
        score: runtimeScore,
        max_score: 25,
        detail: `Event loop ${lag} ms • Heap ${heapPct}% (${runtime.memory.heap_used_mb}/${runtime.memory.heap_total_mb} MB)`,
      },
    ],
  };
}

function resetTelemetryForTesting() {
  const fresh = createEmptyState();
  telemetryState.startedAt = fresh.startedAt;
  telemetryState.totalRequests = fresh.totalRequests;
  telemetryState.statusCounts = fresh.statusCounts;
  telemetryState.latencySamples = fresh.latencySamples;
  telemetryState.minuteBuckets = fresh.minuteBuckets;
  telemetryState.portals = fresh.portals;
  telemetryState.recentRequests = fresh.recentRequests;
}

module.exports = {
  telemetryMiddleware,
  measureEventLoopLagMs,
  getTelemetrySnapshot,
  getRuntimeResourceSnapshot,
  calculateSystemHealthScore,
  resetTelemetryForTesting,
};

