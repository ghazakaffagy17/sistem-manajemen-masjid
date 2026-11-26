/**
 * K6 Performance Test — Sistem Manajemen Masjid
 *
 * Jalankan: k6 run tests/k6/performance.test.js
 * Dengan env: k6 run -e BASE_URL=http://localhost:3001 tests/k6/performance.test.js
 *
 * Simpan hasil: k6 run --out json=results/k6_result.jsonl tests/k6/performance.test.js
 *
 * CATATAN OPTIMASI:
 * - Token di-cache sekali di setup() dan dibagikan ke semua VU via __ENV/data
 * - Ini mencerminkan pola penggunaan nyata (user tidak login setiap request)
 * - Hanya 1 auth request di awal (bukan 50 × iterasi)
 */

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// ── Custom Metrics ─────────────────────────────────────────
const errorRate    = new Rate('error_rate');
const mosqueDuration = new Trend('mosque_duration', true);
const feedDuration   = new Trend('feed_duration', true);
const authDuration   = new Trend('auth_duration', true);

// ── Konfigurasi Virtual Users ──────────────────────────────
export const options = {
  stages: [
    { duration: '30s', target: 10 },   // Ramp up: 0 → 10 VU
    { duration: '1m',  target: 25 },   // Sustain: 25 VU selama 1 menit
    { duration: '30s', target: 50 },   // Peak: 50 VU selama 30 detik
    { duration: '30s', target: 25 },   // Ramp down
    { duration: '30s', target: 0 },    // Cool down
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'], // 95% request harus < 2 detik
    http_req_failed:   ['rate<0.05'],  // Error rate < 5%
    error_rate:        ['rate<0.05'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3001';
const API = `${BASE_URL}/api`;

// ── Akun Demo untuk Pengujian ──────────────────────────────
const TEST_ACCOUNTS = {
  adminPlatform: { email: 'admin.platform@masjidhub.id', password: 'Demo@12345' },
  adminMosque:   { email: 'takmir.alfalah@gmail.com',   password: 'Demo@12345' },
  jemaah:        { email: 'jemaah@masjidhub.id',        password: 'Demo@12345' },
};

// ── Helper: Login dan ambil token ──────────────────────────
function loginOnce(credentials) {
  const res = http.post(`${API}/auth/login`, JSON.stringify(credentials), {
    headers: { 'Content-Type': 'application/json' },
  });
  authDuration.add(res.timings.duration);
  if (res.status === 200) {
    const body = JSON.parse(res.body);
    return body.data?.token || null;
  }
  console.error(`Login gagal [${credentials.email}]: status=${res.status} body=${res.body}`);
  return null;
}

function authHeader(token) {
  return { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } };
}

// ── setup(): Dijalankan SEKALI sebelum semua VU mulai ──────
// Token di-cache di sini dan dibagikan ke default() via parameter `data`
export function setup() {
  console.log('⏳ [setup] Login untuk mendapatkan token cache...');

  const jemaahToken   = loginOnce(TEST_ACCOUNTS.jemaah);
  const adminToken    = loginOnce(TEST_ACCOUNTS.adminMosque);

  if (!jemaahToken || !adminToken) {
    console.error('❌ [setup] Gagal mendapatkan token — periksa server dan seed data');
  }

  // Ambil mosque_id admin dari /auth/me
  let adminMosqueId = 'seed-mosque-alfalah-0001'; // fallback default
  if (adminToken) {
    const meRes = http.get(`${API}/auth/me`, authHeader(adminToken));
    if (meRes.status === 200) {
      const mosqueId = JSON.parse(meRes.body).data?.mosque_id;
      if (mosqueId) adminMosqueId = mosqueId;
    }
  }

  console.log(`✅ [setup] Token jemaah: ${jemaahToken ? 'OK' : 'GAGAL'}`);
  console.log(`✅ [setup] Token admin:  ${adminToken ? 'OK' : 'GAGAL'}`);
  console.log(`✅ [setup] Mosque ID:    ${adminMosqueId}`);

  return { jemaahToken, adminToken, adminMosqueId };
}

// ── Skenario Utama (menerima data dari setup) ──────────────
export default function (data) {
  const { jemaahToken, adminToken, adminMosqueId } = data;

  // ── 1. Endpoint Publik — Daftar Masjid ───────────────────
  group('1. GET Daftar Masjid (Publik)', () => {
    const res = http.get(`${API}/public/mosques`);
    mosqueDuration.add(res.timings.duration);
    const ok = check(res, {
      'status 200': (r) => r.status === 200,
      'data array': (r) => {
        if (!r.body) return false;
        try { return Array.isArray(JSON.parse(r.body).data); } catch { return false; }
      },
    });
    errorRate.add(!ok);
  });

  sleep(0.3);

  // ── 2. Endpoint Publik — Profil + Konten Masjid ───────────
  group('2. GET Profil & Konten Masjid (Publik)', () => {
    const res = http.get(`${API}/public/mosques/${adminMosqueId}`);
    mosqueDuration.add(res.timings.duration);
    check(res, { 'profil masjid OK': (r) => r.status === 200 });

    const actRes = http.get(`${API}/public/mosques/${adminMosqueId}/activities`);
    check(actRes, { 'kegiatan publik OK': (r) => r.status === 200 });
    errorRate.add(actRes.status !== 200);

    const annRes = http.get(`${API}/public/mosques/${adminMosqueId}/announcements`);
    check(annRes, { 'pengumuman publik OK': (r) => r.status === 200 });
    errorRate.add(annRes.status !== 200);

    const schedRes = http.get(`${API}/public/mosques/${adminMosqueId}/schedules`);
    check(schedRes, { 'jadwal imam publik OK': (r) => r.status === 200 });
    errorRate.add(schedRes.status !== 200);

    const ssRes = http.get(`${API}/public/mosques/${adminMosqueId}/study-sessions`);
    check(ssRes, { 'jadwal kajian publik OK': (r) => r.status === 200 });
    errorRate.add(ssRes.status !== 200);
  });

  sleep(0.3);

  // ── 3. Jemaah — Feed & Notifikasi (Token di-cache) ────────
  group('3. Jemaah — Feed & Notifikasi (Autentikasi)', () => {
    if (!jemaahToken) {
      errorRate.add(1);
      return;
    }

    const notifRes = http.get(`${API}/notifications`, authHeader(jemaahToken));
    check(notifRes, { 'notifikasi OK': (r) => r.status === 200 });
    errorRate.add(notifRes.status !== 200);

    const followRes = http.get(`${API}/follows/my-mosques`, authHeader(jemaahToken));
    check(followRes, { 'my-mosques OK': (r) => r.status === 200 });
    errorRate.add(followRes.status !== 200);

    const feedRes = http.get(`${API}/follows/feed`, authHeader(jemaahToken));
    feedDuration.add(feedRes.timings.duration);
    check(feedRes, { 'feed OK': (r) => r.status === 200 });
    errorRate.add(feedRes.status !== 200);
  });

  sleep(0.5);

  // ── 4. Admin Masjid — Dashboard & Keuangan ────────────────
  group('4. Admin Masjid — Dashboard & Keuangan (Autentikasi)', () => {
    if (!adminToken) {
      errorRate.add(1);
      return;
    }

    const dashRes = http.get(`${API}/dashboard/mosque/${adminMosqueId}`, authHeader(adminToken));
    check(dashRes, { 'dashboard masjid OK': (r) => r.status === 200 });
    errorRate.add(dashRes.status !== 200);

    const finRes = http.get(`${API}/mosques/${adminMosqueId}/finances/summary`, authHeader(adminToken));
    check(finRes, { 'ringkasan keuangan OK': (r) => r.status === 200 });
    errorRate.add(finRes.status !== 200);

    const actRes = http.get(`${API}/mosques/${adminMosqueId}/activities`, authHeader(adminToken));
    check(actRes, { 'daftar kegiatan admin OK': (r) => r.status === 200 });
    errorRate.add(actRes.status !== 200);

    const annRes = http.get(`${API}/mosques/${adminMosqueId}/announcements`, authHeader(adminToken));
    check(annRes, { 'daftar pengumuman admin OK': (r) => r.status === 200 });
    errorRate.add(annRes.status !== 200);
  });

  sleep(0.5);

  // ── 5. Auth — Login Baru (Simulasi user baru login) ───────
  // Hanya 1 dari setiap 10 iterasi yang melakukan login baru
  // Ini lebih realistis daripada login setiap iterasi
  group('5. Auth — Login Simulasi (1/10 iterasi)', () => {
    if (Math.random() < 0.1) {
      const res = http.post(`${API}/auth/login`, JSON.stringify(TEST_ACCOUNTS.jemaah), {
        headers: { 'Content-Type': 'application/json' },
      });
      authDuration.add(res.timings.duration);
      const ok = check(res, {
        'login status 200': (r) => r.status === 200,
        'token diterima':   (r) => JSON.parse(r.body).data?.token !== undefined,
      });
      errorRate.add(!ok);
    }
  });

  sleep(1);
}

// ── Summary di akhir test ──────────────────────────────────
export function handleSummary(data) {
  return {
    'tests/k6/results/summary.json': JSON.stringify(data, null, 2),
    stdout: textSummary(data),
  };
}

function textSummary(data) {
  const m = data.metrics;
  const p95 = m.http_req_duration?.values?.['p(95)']?.toFixed(2) ?? '-';
  const p99 = m.http_req_duration?.values?.['p(99)']?.toFixed(2) ?? '-';
  const avg = m.http_req_duration?.values?.avg?.toFixed(2) ?? '-';
  const errRate = ((m.http_req_failed?.values?.rate ?? 0) * 100).toFixed(2);
  const rps = (m.http_reqs?.values?.rate ?? 0).toFixed(2);
  const count = m.http_reqs?.values?.count ?? '-';
  const authP95 = m.auth_duration?.values?.['p(95)']?.toFixed(2) ?? '-';
  const feedP95 = m.feed_duration?.values?.['p(95)']?.toFixed(2) ?? '-';

  return `
╔══════════════════════════════════════════════════════╗
║          RINGKASAN HASIL PENGUJIAN PERFORMA K6       ║
╚══════════════════════════════════════════════════════╝

  Total Request     : ${count}
  Error Rate        : ${errRate}%
  Avg Response Time : ${avg} ms
  P95 Response Time : ${p95} ms
  P99 Response Time : ${p99} ms
  Throughput (RPS)  : ${rps} req/s

  Auth Duration p95 : ${authP95} ms
  Feed Duration p95 : ${feedP95} ms

  Threshold p(95)<2000ms: ${parseFloat(p95) < 2000 ? '✅ PASSED' : '❌ FAILED'}
  Threshold error<5%:     ${parseFloat(errRate) < 5 ? '✅ PASSED' : '❌ FAILED'}

`;
}
