/**
 * Tests — Penghapusan mod_study, Permohonan Tambahan Modul, Pembuatan Modul Baru, & Modul Zakat
 */

const request = require('supertest');
const app = require('../src/app');
const { query } = require('../src/database/db');

describe('Modules Workflow & Zakat API Suite', () => {
  let tokenAdmin1;
  let tokenAdmin2;
  let tokenPlatform;
  const mosque1Id = 'seed-mosque-alfalah-0001';
  const mosque2Id = 'seed-mosque-ululalbab-02';
  const createdModuleIds = [];
  const createdRequestIds = [];
  const createdZakatIds = [];

  beforeAll(async () => {
    const res1 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'takmir.alfalah@gmail.com', password: 'Demo@12345' });
    tokenAdmin1 = res1.body.data?.token;

    const res2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'takmir.kampus@ululalbab.ac.id', password: 'Demo@12345' });
    tokenAdmin2 = res2.body.data?.token;

    const resPlat = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin.platform@masjidhub.id', password: 'Demo@12345' });
    tokenPlatform = resPlat.body.data?.token;
  });

  afterAll(async () => {
    for (const zId of createdZakatIds) {
      await query('DELETE FROM zakat_records WHERE id = ?', [zId]);
    }
    for (const reqId of createdRequestIds) {
      await query('DELETE FROM notifications WHERE ref_id = ?', [reqId]);
      await query('DELETE FROM mosque_module_requests WHERE id = ?', [reqId]);
    }
    for (const modId of createdModuleIds) {
      await query('DELETE FROM mosque_module_configs WHERE module_id = ?', [modId]);
      await query('DELETE FROM system_modules WHERE id = ?', [modId]);
    }
  });

  describe('1. Penghapusan mod_study (Jadwal Kajian & Pengisi Materi)', () => {
    it('Katalog modul dan konfigurasi modul masjid tidak lagi menampilkan mod_study / STUDY', async () => {
      const catRes = await request(app).get('/api/modules');
      expect(catRes.status).toBe(200);
      const codes = (catRes.body.data || []).map((m) => m.code);
      expect(codes).not.toContain('STUDY');
      expect(codes).toContain('ACTIVITIES');
      expect(codes).toContain('ZAKAT');

      const mosqueModRes = await request(app)
        .get(`/api/mosques/${mosque1Id}/modules`)
        .set('Authorization', `Bearer ${tokenAdmin1}`);
      expect(mosqueModRes.status).toBe(200);
      const mosqueCodes = (mosqueModRes.body.data || []).map((m) => m.code);
      expect(mosqueCodes).not.toContain('STUDY');
    });
  });

  describe('2. Permohonan Tambahan Modul (Admin Masjid -> Admin Platform)', () => {
    let requestId;

    it('Admin Masjid dapat mengirim permohonan tambahan modul tertulis', async () => {
      const res = await request(app)
        .post('/api/modules/requests')
        .set('Authorization', `Bearer ${tokenAdmin1}`)
        .send({
          module_name: 'Manajemen Kurban Test Otomatis',
          category: 'Keuangan & Sosial',
          description: 'Dibutuhkan fitur pencatatan shohibul qurban, hewan kurban, dan distribusi daging.',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('PENDING');
      expect(res.body.data.mosque_id).toBe(mosque1Id);
      requestId = res.body.data.id;
      createdRequestIds.push(requestId);
    });

    it('Admin Platform melihat notifikasi permohonan PENDING dan Admin Masjid lain terisolasi', async () => {
      const platRes = await request(app)
        .get('/api/modules/requests?status=PENDING')
        .set('Authorization', `Bearer ${tokenPlatform}`);
      expect(platRes.status).toBe(200);
      expect(platRes.body.data.pending_count).toBeGreaterThanOrEqual(1);
      expect(platRes.body.data.items.some((r) => r.id === requestId)).toBe(true);

      const admin2Res = await request(app)
        .get('/api/modules/requests')
        .set('Authorization', `Bearer ${tokenAdmin2}`);
      expect(admin2Res.status).toBe(200);
      expect((admin2Res.body.data.items || []).some((r) => r.id === requestId)).toBe(false);
    });

    it('Admin Platform dapat menyetujui permohonan sehingga modul baru langsung dibuat & diaktifkan', async () => {
      const code = `QURBAN_TEST_${Date.now().toString(36).toUpperCase()}`;
      const revRes = await request(app)
        .post(`/api/modules/requests/${requestId}/review`)
        .set('Authorization', `Bearer ${tokenPlatform}`)
        .send({
          action: 'APPROVE',
          module_code: code,
          admin_note: 'Disetujui dan dibuatkan modul baru.',
        });

      expect(revRes.status).toBe(200);
      expect(revRes.body.data.request.status).toBe('APPROVED');
      expect(revRes.body.data.created_module).toBeTruthy();
      expect(revRes.body.data.created_module.code).toBe(code);
      createdModuleIds.push(revRes.body.data.created_module.id);
    });
  });

  describe('3. Modul Zakat (Fitrah, Mal, Fidyah & Penyaluran 8 Asnaf)', () => {
    let zakatFitrahId;
    let zakatDistId;

    beforeAll(async () => {
      // Pastikan modul ZAKAT aktif di Masjid Al-Falah
      await query(
        `INSERT INTO mosque_module_configs (mosque_id, module_id, is_enabled, updated_by)
         VALUES (?, 'mod_zakat', 1, 'TestSetup')
         ON DUPLICATE KEY UPDATE is_enabled = 1`,
        [mosque1Id]
      );
    });

    it('Admin Masjid dapat mencatat penerimaan Zakat Fitrah (beras & uang)', async () => {
      const res = await request(app)
        .post(`/api/mosques/${mosque1Id}/zakat`)
        .set('Authorization', `Bearer ${tokenAdmin1}`)
        .send({
          record_kind: 'COLLECTION',
          zakat_type: 'FITRAH',
          period_label: 'Ramadhan 1447 H',
          person_name: 'Keluarga H. Sulaiman Test',
          family_members: 4,
          payment_method: 'CAMPURAN',
          amount_idr: 90000,
          rice_kg: 5,
          officer_name: 'Amil Test',
          transaction_date: '2026-11-29',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.family_members).toBe(4);
      expect(res.body.data.amount_idr).toBe(90000);
      expect(res.body.data.rice_kg).toBe(5);
      zakatFitrahId = res.body.data.id;
      createdZakatIds.push(zakatFitrahId);
    });

    it('Admin Masjid dapat mencatat penyaluran Mustahik dengan kategori 8 Asnaf', async () => {
      const res = await request(app)
        .post(`/api/mosques/${mosque1Id}/zakat`)
        .set('Authorization', `Bearer ${tokenAdmin1}`)
        .send({
          record_kind: 'DISTRIBUTION',
          zakat_type: 'FITRAH',
          period_label: 'Ramadhan 1447 H',
          person_name: 'Ibu Aminah Mustahik Test',
          family_members: 3,
          asnaf_category: 'FAKIR',
          address: 'RT 04 / RW 02 Jl. Cendana',
          payment_method: 'CAMPURAN',
          amount_idr: 250000,
          rice_kg: 5,
          officer_name: 'Amil Test',
          distribution_status: 'TERSALURKAN',
          transaction_date: '2026-11-29',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.asnaf_category).toBe('FAKIR');
      zakatDistId = res.body.data.id;
      createdZakatIds.push(zakatDistId);
    });

    it('Admin Masjid lain DITOLAK mengakses data zakat Masjid 1 (Tenant Isolation)', async () => {
      const res = await request(app)
        .get(`/api/mosques/${mosque1Id}/zakat`)
        .set('Authorization', `Bearer ${tokenAdmin2}`);

      expect(res.status).toBe(403);
    });

    it('Admin Masjid dapat mengedit dan menghapus transaksi zakat miliknya', async () => {
      const putRes = await request(app)
        .put(`/api/mosques/${mosque1Id}/zakat/${zakatFitrahId}`)
        .set('Authorization', `Bearer ${tokenAdmin1}`)
        .send({
          amount_idr: 135000,
          notes: 'Diperbarui menjadi 3 jiwa uang + 2 jiwa beras',
        });

      expect(putRes.status).toBe(200);
      expect(putRes.body.data.amount_idr).toBe(135000);

      const delRes = await request(app)
        .delete(`/api/mosques/${mosque1Id}/zakat/${zakatDistId}`)
        .set('Authorization', `Bearer ${tokenAdmin1}`);
      expect(delRes.status).toBe(200);
    });
  });

  describe('4. Pemisahan Barcode QRIS Infaq/Sedekah vs QRIS Zakat per Masjid', () => {
    it('Admin Masjid dapat menyimpan zakat_qris_image terpisah dari qris_image dan tampil di Portal Publik', async () => {
      const [beforeRows] = await query(
        'SELECT qris_image, zakat_qris_image, phone FROM mosques WHERE id = ? LIMIT 1',
        [mosque1Id]
      );
      const original = beforeRows[0];

      try {
        const updateRes = await request(app)
          .put(`/api/mosques/${mosque1Id}`)
          .set('Authorization', `Bearer ${tokenAdmin1}`)
          .send({
            qris_image: 'https://example.com/infaq-qris-test.png',
            zakat_qris_image: 'https://example.com/zakat-qris-test.png',
          });

        expect(updateRes.status).toBe(200);
        expect(updateRes.body.data.qris_image).toBe('https://example.com/infaq-qris-test.png');
        expect(updateRes.body.data.zakat_qris_image).toBe('https://example.com/zakat-qris-test.png');

        const pubRes = await request(app).get(`/api/public/mosques/${mosque1Id}`);
        expect(pubRes.status).toBe(200);
        expect(pubRes.body.data.qris_image).toBe('https://example.com/infaq-qris-test.png');
        expect(pubRes.body.data.zakat_qris_image).toBe('https://example.com/zakat-qris-test.png');
        expect(pubRes.body.data.phone).toBeTruthy();
      } finally {
        await query(
          'UPDATE mosques SET qris_image = ?, zakat_qris_image = ? WHERE id = ?',
          [original.qris_image ?? null, original.zakat_qris_image ?? null, mosque1Id]
        );
      }
    });
  });

  describe('5. Pencatatan Otomatis Scan QRIS / Transfer Bank (Infaq, Sedekah & Zakat)', () => {
    it('Scan QRIS / Transfer Infaq & Sedekah otomatis terekap ke list keuangan masjid', async () => {
      let createdFinanceId = null;
      try {
        const res = await request(app)
          .post(`/api/public/mosques/${mosque1Id}/auto-donations/infaq`)
          .send({
            donor_name: 'Jamaah DANA Test',
            category: 'Sedekah Subuh',
            payment_method: 'DANA (Dompet Digital)',
            amount: 150000,
            description: 'Sedekah subuh via DANA untuk operasional TPA',
          });

        expect(res.status).toBe(201);
        expect(res.body.data.type).toBe('income');
        expect(res.body.data.category).toBe('Sedekah Subuh');
        expect(res.body.data.amount).toBe(150000);
        expect(res.body.data.receipt_number).toMatch(/^AUTO-INF-/);
        expect(res.body.data.description).toContain('Sedekah subuh via DANA');
        createdFinanceId = res.body.data.id;

        const listRes = await request(app)
          .get(`/api/mosques/${mosque1Id}/finances`)
          .set('Authorization', `Bearer ${tokenAdmin1}`);
        expect(listRes.status).toBe(200);
        expect((listRes.body.data || []).some((f) => f.id === createdFinanceId)).toBe(true);
      } finally {
        if (createdFinanceId) {
          await query('DELETE FROM notifications WHERE ref_id = ?', [createdFinanceId]);
          await query('DELETE FROM finances WHERE id = ?', [createdFinanceId]);
        }
      }
    });

    it('Scan QRIS / Transfer Zakat otomatis terekap ke list zakat_records dan finances masjid', async () => {
      let createdZakatId = null;
      let createdFinanceId = null;
      try {
        const res = await request(app)
          .post(`/api/public/mosques/${mosque1Id}/auto-donations/zakat`)
          .send({
            person_name: 'H. Arifin Muzakki Test',
            zakat_type: 'FITRAH',
            family_members: 3,
            payment_channel: 'Bank Jatim',
            amount_idr: 135000,
            description: 'Zakat Fitrah 3 jiwa transfer Bank Jatim',
          });

        expect(res.status).toBe(201);
        expect(res.body.data.receipt_number).toMatch(/^AUTO-ZKT-/);
        expect(res.body.data.zakat_record.zakat_type).toBe('FITRAH');
        expect(res.body.data.zakat_record.amount_idr).toBe(135000);
        expect(res.body.data.finance_record.amount).toBe(135000);
        createdZakatId = res.body.data.zakat_record.id;
        createdFinanceId = res.body.data.finance_record.id;

        const zakatListRes = await request(app)
          .get(`/api/mosques/${mosque1Id}/zakat`)
          .set('Authorization', `Bearer ${tokenAdmin1}`);
        expect(zakatListRes.status).toBe(200);
        expect((zakatListRes.body.data.items || []).some((z) => z.id === createdZakatId)).toBe(true);
      } finally {
        if (createdZakatId) {
          await query('DELETE FROM notifications WHERE ref_id = ?', [createdZakatId]);
          await query('DELETE FROM zakat_records WHERE id = ?', [createdZakatId]);
        }
        if (createdFinanceId) {
          await query('DELETE FROM finances WHERE id = ?', [createdFinanceId]);
        }
      }
    });
  });
});

