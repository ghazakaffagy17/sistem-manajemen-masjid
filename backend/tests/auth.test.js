/**
 * Tests — Auth Endpoints
 * Jalankan: npm test
 * Requires: .env dengan DB yang valid
 */

const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const { query } = require('../src/database/db');

describe('Auth API', () => {
  const baseUrl = '/api/auth';

  beforeAll(async () => {
    const hash = await bcrypt.hash('Demo@12345', 12);
    await query('UPDATE users SET password_hash = ? WHERE email = ?', [hash, 'admin.platform@masjidhub.id']);
  });

  afterAll(async () => {
    const hash = await bcrypt.hash('Demo@12345', 12);
    await query('UPDATE users SET password_hash = ? WHERE email = ?', [hash, 'admin.platform@masjidhub.id']);
  });

  describe('POST /api/auth/login', () => {
    it('should login sebagai Admin Platform', async () => {
      const res = await request(app)
        .post(`${baseUrl}/login`)
        .send({ email: 'admin.platform@masjidhub.id', password: 'Demo@12345' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data.user.role).toBe('ADMIN_PLATFORM');
    });

    it('should gagal dengan password salah', async () => {
      const res = await request(app)
        .post(`${baseUrl}/login`)
        .send({ email: 'admin.platform@masjidhub.id', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should gagal dengan email tidak terdaftar', async () => {
      const res = await request(app)
        .post(`${baseUrl}/login`)
        .send({ email: 'notexist@test.com', password: 'Demo@12345' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should gagal validasi jika email kosong', async () => {
      const res = await request(app)
        .post(`${baseUrl}/login`)
        .send({ email: '', password: 'Demo@12345' });

      expect(res.status).toBe(422);
    });
  });

  describe('GET /api/auth/me', () => {
    let token;

    beforeAll(async () => {
      const res = await request(app)
        .post(`${baseUrl}/login`)
        .send({ email: 'admin.platform@masjidhub.id', password: 'Demo@12345' });
      token = res.body.data?.token;
    });

    it('should mengembalikan data user jika token valid', async () => {
      const res = await request(app)
        .get(`${baseUrl}/me`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('email');
    });

    it('should 401 jika tanpa token', async () => {
      const res = await request(app).get(`${baseUrl}/me`);
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/auth/change-password', () => {
    let token;

    beforeAll(async () => {
      const res = await request(app)
        .post(`${baseUrl}/login`)
        .send({ email: 'admin.platform@masjidhub.id', password: 'Demo@12345' });
      token = res.body.data?.token;
    });

    it('should gagal jika kata sandi saat ini salah', async () => {
      const res = await request(app)
        .post(`${baseUrl}/change-password`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          current_password: 'WrongPassword123!',
          new_password: 'NewPassword@123',
          confirm_password: 'NewPassword@123',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('saat ini tidak cocok');
    });

    it('should gagal jika konfirmasi kata sandi tidak cocok', async () => {
      const res = await request(app)
        .post(`${baseUrl}/change-password`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          current_password: 'Demo@12345',
          new_password: 'NewPassword@123',
          confirm_password: 'MismatchPassword@123',
        });

      expect(res.status).toBe(422);
    });

    it('should berhasil mengubah kata sandi dan login dengan kata sandi baru', async () => {
      // 1. Ubah password ke PasswordBaru@123
      const changeRes = await request(app)
        .post(`${baseUrl}/change-password`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          current_password: 'Demo@12345',
          new_password: 'PasswordBaru@123',
          confirm_password: 'PasswordBaru@123',
        });

      expect(changeRes.status).toBe(200);
      expect(changeRes.body.success).toBe(true);

      // 2. Login dengan password lama harus ditolak (401)
      const oldLoginRes = await request(app)
        .post(`${baseUrl}/login`)
        .send({ email: 'admin.platform@masjidhub.id', password: 'Demo@12345' });
      expect(oldLoginRes.status).toBe(401);

      // 3. Login dengan password baru harus berhasil (200)
      const newLoginRes = await request(app)
        .post(`${baseUrl}/login`)
        .send({ email: 'admin.platform@masjidhub.id', password: 'PasswordBaru@123' });
      expect(newLoginRes.status).toBe(200);
      expect(newLoginRes.body.success).toBe(true);

      // 4. Kembalikan kata sandi ke semula agar seed tetap konsisten
      const revertToken = newLoginRes.body.data.token;
      await request(app)
        .post(`${baseUrl}/change-password`)
        .set('Authorization', `Bearer ${revertToken}`)
        .send({
          current_password: 'PasswordBaru@123',
          new_password: 'Demo@12345',
          confirm_password: 'Demo@12345',
        });
    });
  });
});

describe('Multi-Tenant Isolation', () => {
  let tokenAdminMosque1, tokenAdminMosque2;
  let mosque1Id, mosque2Id;

  beforeAll(async () => {
    // Login sebagai admin masjid 1
    const res1 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'takmir.alfalah@gmail.com', password: 'Demo@12345' });
    tokenAdminMosque1 = res1.body.data?.token;
    mosque1Id = res1.body.data?.user?.mosque_id;

    // Login sebagai admin masjid 2
    const res2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'takmir.kampus@ululalbab.ac.id', password: 'Demo@12345' });
    tokenAdminMosque2 = res2.body.data?.token;
    mosque2Id = res2.body.data?.user?.mosque_id;
  });

  it('Admin Masjid 1 tidak boleh mengakses data Masjid 2', async () => {
    // Admin mosque1 mencoba akses activities mosque2 (harus ditolak)
    const res = await request(app)
      .get(`/api/mosques/${mosque2Id}/activities`)
      .set('Authorization', `Bearer ${tokenAdminMosque1}`);

    // GET activities publik bisa diakses, tapi operasi write harus ditolak
    // Test POST ke masjid yang bukan miliknya
    const resPost = await request(app)
      .post(`/api/mosques/${mosque2Id}/activities`)
      .set('Authorization', `Bearer ${tokenAdminMosque1}`)
      .send({
        title: 'Test Cross-Tenant', category: 'Kajian', date: '2026-12-01',
        time_start: '08:00', location: 'Test', speaker: 'Test', description: 'Test'
      });

    expect(resPost.status).toBe(403);
  });

  it('Admin Masjid 2 tidak boleh mengakses keuangan Masjid 1', async () => {
    const res = await request(app)
      .get(`/api/mosques/${mosque1Id}/finances`)
      .set('Authorization', `Bearer ${tokenAdminMosque2}`);

    expect(res.status).toBe(403);
  });
});

describe('Public API (tanpa auth)', () => {
  it('GET /api/public/mosques mengembalikan daftar masjid', async () => {
    const res = await request(app).get('/api/public/mosques');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

