/**
 * Tests — Multi-Tenant Security & RBAC Isolation
 * Pengujian isolasi data antar masjid (Shared DB, Shared Schema)
 * Jalankan: npm test
 */

const request = require('supertest');
const app = require('../src/app');

describe('Security & Multi-Tenant Isolation Suite', () => {
  let tokenAdmin1, tokenAdmin2, tokenPlatform, tokenJemaah;
  const mosque1Id = 'seed-mosque-alfalah-0001';
  const mosque2Id = 'seed-mosque-ululalbab-02';

  beforeAll(async () => {
    // 1. Login Admin Masjid 1 (Al-Falah)
    const res1 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'takmir.alfalah@gmail.com', password: 'Demo@12345' });
    tokenAdmin1 = res1.body.data?.token;

    // 2. Login Admin Masjid 2 (Ulul Albab)
    const res2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'takmir.kampus@ululalbab.ac.id', password: 'Demo@12345' });
    tokenAdmin2 = res2.body.data?.token;

    // 3. Login Admin Platform
    const resPlat = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin.platform@masjidhub.id', password: 'Demo@12345' });
    tokenPlatform = resPlat.body.data?.token;

    // 4. Login Jemaah
    const resJem = await request(app)
      .post('/api/auth/login')
      .send({ email: 'jemaah@masjidhub.id', password: 'Demo@12345' });
    tokenJemaah = resJem.body.data?.token;
  });

  describe('Cross-Tenant Data Leak Prevention (Admin Masjid 1 -> Masjid 2)', () => {
    it('Admin Masjid 1 DITOLAK menulis kegiatan di Masjid 2', async () => {
      const res = await request(app)
        .post(`/api/mosques/${mosque2Id}/activities`)
        .set('Authorization', `Bearer ${tokenAdmin1}`)
        .send({
          title: 'Kegiatan Ilegal Cross-Tenant',
          category: 'Kajian Subuh',
          date: '2026-12-15',
          time_start: '04:30',
          location: 'Ruang Utama',
          speaker: 'Penyusup',
          description: 'Akses tidak sah',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('Admin Masjid 1 DITOLAK membaca buku kas / keuangan Masjid 2', async () => {
      const res = await request(app)
        .get(`/api/mosques/${mosque2Id}/finances`)
        .set('Authorization', `Bearer ${tokenAdmin1}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('Admin Masjid 1 DITOLAK mencatat transaksi kas di Masjid 2', async () => {
      const res = await request(app)
        .post(`/api/mosques/${mosque2Id}/finances`)
        .set('Authorization', `Bearer ${tokenAdmin1}`)
        .send({
          category: 'Infaq Siluman',
          amount: 5000000,
          type: 'income',
          description: 'Transfer fiktif',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('Admin Masjid 1 DITOLAK menerbitkan warta / pengumuman di Masjid 2', async () => {
      const res = await request(app)
        .post(`/api/mosques/${mosque2Id}/announcements`)
        .set('Authorization', `Bearer ${tokenAdmin1}`)
        .send({
          title: 'Pengumuman Palsu Cross-Tenant',
          content: 'Konten manipulasi data masjid lain',
          category: 'Informasi Umum',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('Admin Masjid 1 DITOLAK membuat jadwal imam/muazin di Masjid 2', async () => {
      const res = await request(app)
        .post(`/api/mosques/${mosque2Id}/schedules`)
        .set('Authorization', `Bearer ${tokenAdmin1}`)
        .send({
          schedule_date: '2026-12-20',
          prayer_time: 'subuh',
          officer_type: 'imam',
          officer_name: 'Ust. Anonim',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('Admin Masjid 1 DITOLAK membuat jadwal kajian di Masjid 2', async () => {
      const res = await request(app)
        .post(`/api/mosques/${mosque2Id}/study-sessions`)
        .set('Authorization', `Bearer ${tokenAdmin1}`)
        .send({
          title: 'Kajian Ilegal',
          ustadz_name: 'Ust. Fulan',
          session_date: '2026-12-20',
          time_start: '18:30',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('Admin Masjid 1 DITOLAK mengakses dashboard statistik Masjid 2', async () => {
      const res = await request(app)
        .get(`/api/dashboard/mosque/${mosque2Id}`)
        .set('Authorization', `Bearer ${tokenAdmin1}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  describe('RBAC & Role Restriction Enforcement', () => {
    it('Admin Masjid DITOLAK mengakses dashboard Platform (khusus Admin Platform)', async () => {
      const res = await request(app)
        .get('/api/dashboard/platform')
        .set('Authorization', `Bearer ${tokenAdmin1}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('Jemaah DITOLAK mencatat keuangan masjid', async () => {
      const res = await request(app)
        .post(`/api/mosques/${mosque1Id}/finances`)
        .set('Authorization', `Bearer ${tokenJemaah}`)
        .send({
          category: 'Infaq',
          amount: 50000,
          type: 'income',
        });

      expect(res.status).toBe(403);
    });

    it('Jemaah DITOLAK mengakses daftar seluruh pengguna platform', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${tokenJemaah}`);

      expect(res.status).toBe(403);
    });

    it('Admin Platform DIIZINKAN mengakses dashboard platform dan dashboard masjid manapun', async () => {
      const resPlat = await request(app)
        .get('/api/dashboard/platform')
        .set('Authorization', `Bearer ${tokenPlatform}`);

      expect(resPlat.status).toBe(200);
      expect(resPlat.body.success).toBe(true);

      const resMosque = await request(app)
        .get(`/api/dashboard/mosque/${mosque1Id}`)
        .set('Authorization', `Bearer ${tokenPlatform}`);

      expect(resMosque.status).toBe(200);
      expect(resMosque.body.success).toBe(true);
    });
  });
});

