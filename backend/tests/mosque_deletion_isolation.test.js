const request = require('supertest');
const app = require('../src/app');

describe('Mosque Deletion and Account Invalidation Lifecycle', () => {
  let platformToken;
  let takmirToken;
  let mosqueId;
  const takmirEmail = 'takmir.testhapus@masjidhub.id';
  const takmirPassword = 'Demo@12345';

  const cleanup = async () => {
    const { query } = require('../src/database/db');
    await query('DELETE FROM users WHERE email LIKE "takmir.testhapus%"');
    await query('DELETE FROM mosques WHERE name LIKE "Masjid Test Hapus%"');
    await query('DELETE FROM mosque_registration_requests WHERE admin_email LIKE "takmir.testhapus%"');
  };

  beforeAll(async () => {
    await cleanup();
    // 1. Login Admin Platform
    const resPlat = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin.platform@masjidhub.id', password: 'Demo@12345' });
    expect(resPlat.status).toBe(200);
    platformToken = resPlat.body.data.token;
  });

  afterAll(async () => {
    await cleanup();
  });

  it('1. Pendaftaran masjid dan takmir baru berhasil', async () => {
    const res = await request(app)
      .post('/api/auth/register-mosque')
      .send({
        mosque_name: 'Masjid Test Hapus',
        mosque_type: 'Masjid Umum',
        address: 'Jl. Uji Coba No. 99',
        city: 'Kota Malang',
        province: 'Jawa Timur',
        contact_phone: '081234567890',
        contact_email: takmirEmail,
        admin_name: 'Takmir Test Hapus',
        admin_email: takmirEmail,
        admin_password: takmirPassword,
        admin_phone: '081234567890',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('2. Akun Takmir baru ditolak login sebelum disetujui, lalu disetujui Admin Platform dan dapat login', async () => {
    // A. Percobaan login sebelum disetujui harus ditolak (403)
    const resBlocked = await request(app)
      .post('/api/auth/login')
      .send({ email: takmirEmail, password: takmirPassword });
    expect(resBlocked.status).toBe(403);
    expect(resBlocked.body.message).toContain('menunggu persetujuan');

    // B. Admin Platform mengambil permohonan pendaftaran
    const resRequests = await request(app)
      .get('/api/mosques/registration-requests')
      .set('Authorization', `Bearer ${platformToken}`);
    expect(resRequests.status).toBe(200);
    const targetReq = resRequests.body.data.find((r) => r.admin_email === takmirEmail);
    expect(targetReq).toBeDefined();
    expect(targetReq.status).toBe('PENDING');

    // C. Admin Platform menyetujui pendaftaran masjid
    const resApprove = await request(app)
      .post(`/api/mosques/registration-requests/${targetReq.id}/approve`)
      .set('Authorization', `Bearer ${platformToken}`);
    expect(resApprove.status).toBe(200);
    expect(resApprove.body.success).toBe(true);
    mosqueId = resApprove.body.data.mosque_id;

    // D. Setelah disetujui, akun Takmir baru dapat login
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: takmirEmail, password: takmirPassword });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    takmirToken = res.body.data.token;
    expect(mosqueId).toBeDefined();

    // Akses endpoint masjid miliknya
    const resMosque = await request(app)
      .get(`/api/mosques/${mosqueId}`)
      .set('Authorization', `Bearer ${takmirToken}`);
    expect(resMosque.status).toBe(200);
    expect(resMosque.body.data.name).toBe('Masjid Test Hapus');
  });

  it('3. Admin Platform menghapus data masjid tersebut', async () => {
    const resDel = await request(app)
      .delete(`/api/mosques/${mosqueId}`)
      .set('Authorization', `Bearer ${platformToken}`);

    expect(resDel.status).toBe(200);
    expect(resDel.body.success).toBe(true);
  });

  it('4. Login ulang menggunakan akun Admin Masjid yang dihapus HARUS DITOLAK', async () => {
    const resLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: takmirEmail, password: takmirPassword });

    // Ditolak karena akun dinonaktifkan/masjid dihapus
    expect([401, 403]).toContain(resLogin.status);
    expect(resLogin.body.success).toBe(false);
  });

  it('5. Sesi atau token lama dari Admin Masjid yang dihapus DITOLAK saat mengakses data', async () => {
    // Coba akses endpoint tenant dengan token lama
    const resAccess = await request(app)
      .get(`/api/mosques/${mosqueId}/activities`)
      .set('Authorization', `Bearer ${takmirToken}`);

    expect([401, 403]).toContain(resAccess.status);
    expect(resAccess.body.success).toBe(false);

    // Coba /api/auth/me dengan token lama
    const resMe = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${takmirToken}`);

    expect([401, 403, 404]).toContain(resMe.status);
  });

  it('6. Pendaftaran ulang menggunakan email yang sama dapat dilakukan setelah masjid lama dihapus', async () => {
    const resReReg = await request(app)
      .post('/api/auth/register-mosque')
      .send({
        mosque_name: 'Masjid Test Hapus Reborn',
        mosque_type: 'Masjid Umum',
        address: 'Jl. Uji Coba No. 100',
        city: 'Kota Malang',
        province: 'Jawa Timur',
        contact_phone: '081234567890',
        contact_email: takmirEmail,
        admin_name: 'Takmir Test Baru',
        admin_email: takmirEmail,
        admin_password: takmirPassword,
        admin_phone: '081234567890',
      });

    expect(resReReg.status).toBe(201);
    expect(resReReg.body.success).toBe(true);

    // Ambil permohonan pendaftaran ulang dan setujui oleh Admin Platform
    const resRequests = await request(app)
      .get('/api/mosques/registration-requests')
      .set('Authorization', `Bearer ${platformToken}`);
    expect(resRequests.status).toBe(200);
    const targetReq = resRequests.body.data.find(
      (r) => r.admin_email === takmirEmail && r.status === 'PENDING'
    );
    expect(targetReq).toBeDefined();

    const resApprove = await request(app)
      .post(`/api/mosques/registration-requests/${targetReq.id}/approve`)
      .set('Authorization', `Bearer ${platformToken}`);
    expect(resApprove.status).toBe(200);

    // Akun baru dapat login dengan normal setelah disetujui
    const resLoginNew = await request(app)
      .post('/api/auth/login')
      .send({ email: takmirEmail, password: takmirPassword });

    expect(resLoginNew.status).toBe(200);
    expect(resLoginNew.body.data.user.mosque_name).toBe('Masjid Test Hapus Reborn');

    // Bersihkan data test ini
    const newMosqueId = resLoginNew.body.data.user.mosque_id;
    await request(app)
      .delete(`/api/mosques/${newMosqueId}`)
      .set('Authorization', `Bearer ${platformToken}`);
  });
});
