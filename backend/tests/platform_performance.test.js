/**
 * Tests — Real-Time Platform Performance Telemetry & Health Monitoring
 */

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const config = require('../src/config');
const { query, getPool } = require('../src/database/db');
const {
  calculateSystemHealthScore,
  getTelemetrySnapshot,
  resetTelemetryForTesting,
} = require('../src/services/telemetry.service');

describe('Platform Performance Monitoring & Telemetry API', () => {
  let platformToken = '';
  let adminMasjidToken = '';

  beforeAll(async () => {
    resetTelemetryForTesting();

    const [platRows] = await query(
      "SELECT id, email, role, mosque_id FROM users WHERE role = 'ADMIN_PLATFORM' AND deleted_at IS NULL AND is_active = 1 LIMIT 1"
    );
    if (platRows.length > 0) {
      platformToken = jwt.sign(
        { id: platRows[0].id, email: platRows[0].email, role: platRows[0].role },
        config.jwt.secret,
        { expiresIn: '1h' }
      );
    }

    const [masjidRows] = await query(
      "SELECT id, email, role, mosque_id FROM users WHERE role = 'ADMIN_MASJID' AND deleted_at IS NULL AND is_active = 1 LIMIT 1"
    );
    if (masjidRows.length > 0) {
      adminMasjidToken = jwt.sign(
        {
          id: masjidRows[0].id,
          email: masjidRows[0].email,
          role: masjidRows[0].role,
          mosque_id: masjidRows[0].mosque_id,
        },
        config.jwt.secret,
        { expiresIn: '1h' }
      );
    }
  });

  afterAll(async () => {
    await getPool().end();
  });

  it('menghitung health score sistem secara akurat dan menurunkan skor jika DB bermasalah atau terjadi error 5xx', () => {
    const healthy = calculateSystemHealthScore({
      dbConnected: true,
      dbPingMs: 4,
      telemetry: {
        success_rate_percent: 100,
        status_counts: { s5xx: 0 },
        latency: { avg_ms: 18, p95_ms: 40, sample_size: 20 },
      },
      runtime: {
        event_loop_lag_ms: 2.1,
        memory: { heap_used_mb: 50, heap_total_mb: 100, heap_usage_percent: 50 },
      },
    });
    expect(healthy.score).toBe(100);
    expect(healthy.status_label).toBe('Optimal');
    expect(healthy.breakdown).toHaveLength(4);

    const degraded = calculateSystemHealthScore({
      dbConnected: false,
      dbPingMs: 500,
      telemetry: {
        success_rate_percent: 80,
        status_counts: { s5xx: 4 },
        latency: { avg_ms: 420, p95_ms: 650, sample_size: 20 },
      },
      runtime: {
        event_loop_lag_ms: 120,
        memory: { heap_used_mb: 95, heap_total_mb: 100, heap_usage_percent: 95 },
      },
    });
    expect(degraded.score).toBeLessThan(50);
    expect(degraded.status_label).toBe('Kritis');
  });

  it('menolak akses tanpa token atau dengan role non-Admin Platform', async () => {
    const noAuth = await request(app).get('/api/dashboard/platform/performance');
    expect(noAuth.status).toBe(401);

    if (adminMasjidToken) {
      const forbidden = await request(app)
        .get('/api/dashboard/platform/performance')
        .set('Authorization', `Bearer ${adminMasjidToken}`);
      expect(forbidden.status).toBe(403);
    }
  });

  it('merekam trafik request HTTP nyata per portal dan mengembalikan metrik server + database aktual', async () => {
    // Hit endpoint publik dan health untuk menciptakan telemetri nyata
    await request(app).get('/api/health');
    await request(app).get('/api/public/mosques');

    const snapshotBefore = getTelemetrySnapshot();
    expect(snapshotBefore.total_requests).toBeGreaterThanOrEqual(2);

    const publikEntry = snapshotBefore.portal_traffic.find((p) => p.name === 'Portal Publik');
    expect(publikEntry).toBeDefined();
    expect(publikEntry.requests).toBeGreaterThanOrEqual(2);

    if (!platformToken) return;

    const perfRes = await request(app)
      .get('/api/dashboard/platform/performance')
      .set('Authorization', `Bearer ${platformToken}`);

    expect(perfRes.status).toBe(200);
    expect(perfRes.body.success).toBe(true);

    const data = perfRes.body.data;
    expect(data.health_score.score).toBeGreaterThanOrEqual(0);
    expect(data.health_score.score).toBeLessThanOrEqual(100);
    expect(data.database.connected).toBe(true);
    expect(data.database.table_count).toBeGreaterThan(0);
    expect(data.runtime.uptime_seconds).toBeGreaterThanOrEqual(0);
    expect(data.runtime.cpu.cores).toBeGreaterThanOrEqual(1);
    expect(data.telemetry.total_requests).toBeGreaterThanOrEqual(2);
    expect(Array.isArray(data.telemetry.latency_timeline)).toBe(true);
    expect(Array.isArray(data.telemetry.portal_traffic)).toBe(true);
    expect(data.database_entities).toHaveProperty('mosques');
    expect(data.database_entities).toHaveProperty('mosque_registrations');
    expect(data.database_entities).toHaveProperty('users');
    expect(data.database_entities).toHaveProperty('logins');

    // Cocokkan langsung jumlah masjid di response dengan query SQL langsung
    const [[{ cnt }]] = await query('SELECT COUNT(*) AS cnt FROM mosques WHERE deleted_at IS NULL');
    expect(data.database_entities.mosques.total).toBe(Number(cnt));
  });
});

