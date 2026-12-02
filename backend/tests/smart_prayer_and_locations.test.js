/**
 * Tests — Smart Prayer Time, Timezone Indonesia, Google Maps Resolver & Mosque Geo Registration
 */

const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const { query, getPool } = require('../src/database/db');
const {
  resolveIndonesiaTimezone,
  searchIndonesianCities,
} = require('../src/utils/indonesia-locations');
const {
  parseCoordinatesFromMapsUrl,
  resolveGoogleMapsUrl,
} = require('../src/services/googleMaps.service');

describe('Smart Prayer Time & Dual Location Contexts (Backend)', () => {
  let platformToken = '';
  const createdEmails = [];
  const createdMosqueIds = [];

  beforeAll(async () => {
    const hash = await bcrypt.hash('Demo@12345', 12);
    await query('UPDATE users SET password_hash = ? WHERE email = ?', [
      hash,
      'admin.platform@masjidhub.id',
    ]);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin.platform@masjidhub.id', password: 'Demo@12345' });
    platformToken = loginRes.body.data?.token || '';
  });

  afterAll(async () => {
    for (const mId of createdMosqueIds) {
      await query('DELETE FROM mosque_module_configs WHERE mosque_id = ?', [mId]);
      await query('DELETE FROM mosques WHERE id = ?', [mId]);
    }
    for (const email of createdEmails) {
      await query('DELETE FROM mosque_registration_requests WHERE admin_email = ?', [email]);
      await query('DELETE FROM users WHERE email = ?', [email]);
    }
    await getPool().end();
  });

  describe('1. Zona Waktu Indonesia (WIB, WITA, WIT)', () => {
    it('menentukan WIB, WITA, dan WIT secara akurat untuk Malang, Jakarta, Makassar, Jayapura, serta perbatasan Kalimantan', () => {
      expect(resolveIndonesiaTimezone({ latitude: -7.9839, longitude: 112.6214 })).toMatchObject({
        iana: 'Asia/Jakarta',
        code: 'WIB',
      });
      expect(resolveIndonesiaTimezone({ latitude: -6.2088, longitude: 106.8456 })).toMatchObject({
        iana: 'Asia/Jakarta',
        code: 'WIB',
      });
      expect(resolveIndonesiaTimezone({ latitude: -5.1477, longitude: 119.4327 })).toMatchObject({
        iana: 'Asia/Makassar',
        code: 'WITA',
      });
      expect(resolveIndonesiaTimezone({ latitude: -2.5337, longitude: 140.7181 })).toMatchObject({
        iana: 'Asia/Jayapura',
        code: 'WIT',
      });
      // Kalimantan Tengah (Palangka Raya) -> WIB, Kalimantan Selatan (Banjarmasin) -> WITA
      expect(resolveIndonesiaTimezone({ latitude: -2.2136, longitude: 113.9108 })).toMatchObject({
        iana: 'Asia/Jakarta',
        code: 'WIB',
      });
      expect(resolveIndonesiaTimezone({ latitude: -3.3194, longitude: 114.5908 })).toMatchObject({
        iana: 'Asia/Makassar',
        code: 'WITA',
      });
    });

    it('GET /api/public/locations/cities mengembalikan daftar kota WIB/WITA/WIT sesuai pencarian', async () => {
      const res = await request(app).get('/api/public/locations/cities?q=Jayapura');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.some((c) => c.city === 'Kota Jayapura' && c.timezone === 'Asia/Jayapura')).toBe(
        true,
      );
      expect(searchIndonesianCities('Malang').some((c) => c.timezone === 'Asia/Jakarta')).toBe(true);
    });
  });

  describe('2. Jadwal Salat 5 Waktu Kemenag RI per Wilayah', () => {
    it.each([
      { label: 'Malang (WIB)', lat: -7.9839, lng: 112.6214, expectedTz: 'Asia/Jakarta', code: 'WIB' },
      { label: 'Jakarta (WIB)', lat: -6.2088, lng: 106.8456, expectedTz: 'Asia/Jakarta', code: 'WIB' },
      { label: 'Makassar (WITA)', lat: -5.1477, lng: 119.4327, expectedTz: 'Asia/Makassar', code: 'WITA' },
      { label: 'Jayapura (WIT)', lat: -2.5337, lng: 140.7181, expectedTz: 'Asia/Jayapura', code: 'WIT' },
    ])('menghitung jadwal 5 waktu salat akurat untuk $label', async ({ lat, lng, expectedTz, code }) => {
      const res = await request(app)
        .get(`/api/public/prayer-times?lat=${lat}&lng=${lng}&date=2026-11-29`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.timezone).toBe(expectedTz);
      expect(res.body.data.timezone_code).toBe(code);
      expect(res.body.data.method).toMatch(/Kementerian Agama/i);
      for (const key of ['subuh', 'zuhur', 'asar', 'magrib', 'isya']) {
        expect(res.body.data.timings[key]).toMatch(/^\d{2}:\d{2}$/);
      }
      expect(res.body.data.hijri?.formatted).toMatch(/\d+\s+.+\s+\d{4}\s+H/);
    });
  });

  describe('3. Google Maps URL Parser, Short Link Resolver & Anti-SSRF', () => {
    it('mengekstrak koordinat & zona waktu dari berbagai variasi URL Google Maps', async () => {
      const malangUrl =
        'https://www.google.com/maps/place/Masjid+Raden+Patah/@-7.952546,112.61409,17z/data=!3m1!4b1!4m6!3m5!1s0x2e788276b7!8m2!3d-7.952546!4d112.61409';
      const parsed = parseCoordinatesFromMapsUrl(malangUrl);
      expect(parsed).toMatchObject({ latitude: -7.952546, longitude: 112.61409 });

      const makassarRes = await request(app)
        .post('/api/public/locations/resolve-maps-url')
        .send({ url: 'https://maps.google.com/?q=-5.147665,119.432731' });
      expect(makassarRes.status).toBe(200);
      expect(makassarRes.body.data.timezone).toBe('Asia/Makassar');
      expect(makassarRes.body.data.timezone_code).toBe('WITA');

      const jayapuraRes = await request(app)
        .post('/api/public/locations/resolve-maps-url')
        .send({ url: 'https://www.google.com/maps/@-2.5337,140.7181,16z' });
      expect(jayapuraRes.status).toBe(200);
      expect(jayapuraRes.body.data.timezone).toBe('Asia/Jayapura');
      expect(jayapuraRes.body.data.timezone_code).toBe('WIT');
    });

    it('me-resolve short link maps.app.goo.gl secara aman dengan mock fetch', async () => {
      const mockFetch = async () => ({
        status: 302,
        headers: {
          get: () =>
            'https://www.google.com/maps/place/Masjid+Raya+Makassar/@-5.1342,119.4139,17z/data=!3d-5.1342!4d119.4139',
        },
      });
      const resolved = await resolveGoogleMapsUrl(
        'https://maps.app.goo.gl/TestMosqueMakassar',
        mockFetch,
      );
      expect(resolved.latitude).toBeCloseTo(-5.1342, 4);
      expect(resolved.longitude).toBeCloseTo(119.4139, 4);
      expect(resolved.timezone).toBe('Asia/Makassar');
      expect(resolved.timezone_code).toBe('WITA');
    });

    it('me-resolve short link mobile (?g_st=awb) ketika URL tujuan tidak mengandung @lat,lng namun HTML memuat staticmap center=%2C & APP_INITIALIZATION_STATE', async () => {
      const featurePlaceUrl =
        'https://www.google.com/maps/place/Masjid+Al+Ghozali,+Jl.+Cengger+Ayam+No.15,+RW.02,+Tulusrejo,+Kec.+Lowokwaru,+Kota+Malang,+Jawa+Timur+65141/data=!4m2!3m1!1s0x2dd629dad502eaab:0xbc22fa7cf1e4e3c5!18m1!1e1?g_st=awb';
      const htmlBody =
        '<html><head>' +
        '<meta content="https://maps.google.com/maps/api/staticmap?center=-7.95662945%2C112.6176185&amp;zoom=14&amp;size=900x900" property="og:image">' +
        '</head><body>' +
        'x'.repeat(210 * 1024) +
        '<script>window.APP_INITIALIZATION_STATE=[[[2669.81,112.61761849999999,-7.95662945],null,[1024,768]]];</script>' +
        '</body></html>';

      let callCount = 0;
      const mockFetch = async () => {
        callCount += 1;
        if (callCount === 1) {
          return {
            status: 302,
            headers: { get: (k) => (k.toLowerCase() === 'location' ? featurePlaceUrl : null) },
          };
        }
        return {
          status: 200,
          ok: true,
          headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'text/html; charset=UTF-8' : null) },
          text: async () => htmlBody,
        };
      };

      const resolved = await resolveGoogleMapsUrl(
        'https://maps.app.goo.gl/nQtouMu41B9r6hiv6?g_st=awb',
        mockFetch,
      );
      expect(resolved.latitude).toBeCloseTo(-7.9566295, 5);
      expect(resolved.longitude).toBeCloseTo(112.6176185, 5);
      expect(resolved.timezone).toBe('Asia/Jakarta');
      expect(resolved.timezone_code).toBe('WIB');
      expect(resolved.place_name).toContain('Masjid Al Ghozali');
    });

    it('menolak URL berbahaya / non-Google Maps (proteksi SSRF)', async () => {
      for (const badUrl of [
        'http://127.0.0.1:3001/api/health',
        'http://169.254.169.254/latest/meta-data/',
        'https://evil.example.com/maps/@-7.95,112.61,15z',
      ]) {
        const res = await request(app)
          .post('/api/public/locations/resolve-maps-url')
          .send({ url: badUrl });
        expect(res.status).toBe(400);
        expect(res.body.success).toBe(false);
      }
    });
  });

  describe('4. Pendaftaran Masjid dengan Google Maps -> Persetujuan -> Jadwal Salat Konteks Masjid', () => {
    it('menyimpan koordinat & zona waktu dari registrasi masjid, menyetujui, dan memperbarui lokasi masjid', async () => {
      const uniqueSuffix = Date.now();
      const adminEmail = `takmir.geo.${uniqueSuffix}@test.id`;
      createdEmails.push(adminEmail);

      // 1. Pendaftaran masjid di Makassar (WITA) dengan Google Maps
      const regRes = await request(app)
        .post('/api/auth/register-mosque')
        .send({
          mosque_name: `Masjid Uji Geo ${uniqueSuffix}`,
          mosque_type: 'Masjid Umum',
          address: 'Jl. Andalas No. 45',
          city: 'Kota Makassar',
          district: 'Bontoala',
          province: 'Sulawesi Selatan',
          google_maps_url: 'https://www.google.com/maps/@-5.1342,119.4139,17z',
          latitude: -5.1342,
          longitude: 119.4139,
          timezone: 'Asia/Makassar',
          admin_name: 'Ust. Geo Takmir',
          admin_email: adminEmail,
          admin_password: 'Password123',
          admin_phone: '081234567890',
        });

      expect(regRes.status).toBe(201);
      expect(regRes.body.data.timezone).toBe('Asia/Makassar');
      const requestId = regRes.body.data.request_id;

      // 2. Admin Platform menyetujui pendaftaran
      const approveRes = await request(app)
        .post(`/api/mosques/registration-requests/${requestId}/approve`)
        .set('Authorization', `Bearer ${platformToken}`);

      expect(approveRes.status).toBe(200);
      const mosqueId = approveRes.body.data.mosque_id;
      createdMosqueIds.push(mosqueId);

      // 3. Jadwal salat konteks masjid memakai koordinat Makassar (WITA)
      const mosquePrayerRes = await request(app).get(
        `/api/public/mosques/${mosqueId}/prayer-times?date=2026-11-29`,
      );
      expect(mosquePrayerRes.status).toBe(200);
      expect(mosquePrayerRes.body.data.mosque.timezone).toBe('Asia/Makassar');
      expect(mosquePrayerRes.body.data.mosque.timezone_code).toBe('WITA');
      expect(mosquePrayerRes.body.data.mosque.coordinate_source).toBe('mosque_coordinates');

      // 4. Pengurus memperbarui lokasi masjid ke Jayapura (WIT) -> timezone otomatis sinkron
      const adminLoginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: adminEmail, password: 'Password123' });
      expect(adminLoginRes.status).toBe(200);
      const mosqueAdminToken = adminLoginRes.body.data.token;

      const updateRes = await request(app)
        .put(`/api/mosques/${mosqueId}`)
        .set('Authorization', `Bearer ${mosqueAdminToken}`)
        .send({
          city: 'Kota Jayapura',
          province: 'Papua',
          district: 'Abepura',
          latitude: -2.6061,
          longitude: 140.6642,
          google_maps_url: 'https://www.google.com/maps/@-2.6061,140.6642,17z',
        });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.timezone).toBe('Asia/Jayapura');

      const updatedPrayerRes = await request(app).get(
        `/api/public/mosques/${mosqueId}/prayer-times?date=2026-11-29`,
      );
      expect(updatedPrayerRes.status).toBe(200);
      expect(updatedPrayerRes.body.data.timezone).toBe('Asia/Jayapura');
      expect(updatedPrayerRes.body.data.timezone_code).toBe('WIT');
    });
  });
});

