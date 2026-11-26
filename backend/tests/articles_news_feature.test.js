const request = require('supertest');
const app = require('../src/app');
const { query } = require('../src/database/db');

function makeBase64Image(mime, bytes) {
  const buf = Buffer.alloc(bytes, 0x41);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

describe('Berita & Dakwah — Upload Foto 10 MB, Permanent Slug, & Privasi Draft', () => {
  let takmirToken;
  const mosqueId = 'seed-mosque-ululalbab-02';
  const createdIds = [];

  const cleanup = async () => {
    if (createdIds.length > 0) {
      const placeholders = createdIds.map(() => '?').join(',');
      await query(`DELETE FROM mosque_articles WHERE id IN (${placeholders})`, createdIds);
    }
    await query("DELETE FROM mosque_articles WHERE title LIKE '[TEST_BERITA]%'");
  };

  beforeAll(async () => {
    await cleanup();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'takmir.kampus@ululalbab.ac.id', password: 'Demo@12345' });
    expect(res.status).toBe(200);
    takmirToken = res.body.data.token;
  }, 15000);

  afterAll(async () => {
    await cleanup();
  });

  it('1. Upload foto ukuran 2 MB berhasil (201) dan menghasilkan slug permanen unik', async () => {
    const img2Mb = makeBase64Image('image/jpeg', 2 * 1024 * 1024);
    const res = await request(app)
      .post(`/api/mosques/${mosqueId}/articles`)
      .set('Authorization', `Bearer ${takmirToken}`)
      .send({
        title: '[TEST_BERITA] Keutamaan Memakmurkan Masjid',
        category: 'Nasihat Islami',
        author_name: 'Ustadz Penguji',
        content: 'Paragraf pertama nasihat.\n\nParagraf kedua pengingat umat.',
        image_url: img2Mb,
        is_published: true,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.slug).toBe('test-berita-keutamaan-memakmurkan-masjid');
    createdIds.push(res.body.data.id);
  }, 20000);

  it('2. Upload foto ukuran 9 MB (WEBP) berhasil (201)', async () => {
    const img9Mb = makeBase64Image('image/webp', 9 * 1024 * 1024);
    const res = await request(app)
      .post(`/api/mosques/${mosqueId}/articles`)
      .set('Authorization', `Bearer ${takmirToken}`)
      .send({
        title: '[TEST_BERITA] Dokumentasi Kajian 9 MB',
        category: 'Berita Masjid',
        author_name: 'Takmir Penguji',
        content: 'Dokumentasi kajian akbar dengan resolusi tinggi.',
        image_url: img9Mb,
        is_published: true,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    createdIds.push(res.body.data.id);
  }, 30000);

  it('3. Upload foto lebih dari 10 MB ditolak (400) dengan notifikasi batas 10 MB', async () => {
    const imgOver10Mb = makeBase64Image('image/png', 10 * 1024 * 1024 + 512 * 1024);
    const res = await request(app)
      .post(`/api/mosques/${mosqueId}/articles`)
      .set('Authorization', `Bearer ${takmirToken}`)
      .send({
        title: '[TEST_BERITA] Foto Terlalu Besar',
        category: 'Berita Masjid',
        author_name: 'Takmir Penguji',
        content: 'Seharusnya ditolak.',
        image_url: imgOver10Mb,
        is_published: true,
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('10 MB');
  }, 30000);

  it('4. Upload format foto yang tidak didukung (GIF / PDF) ditolak (400)', async () => {
    const badGif = makeBase64Image('image/gif', 1024);
    const resGif = await request(app)
      .post(`/api/mosques/${mosqueId}/articles`)
      .set('Authorization', `Bearer ${takmirToken}`)
      .send({
        title: '[TEST_BERITA] Format GIF Ditolak',
        category: 'Berita Masjid',
        author_name: 'Takmir Penguji',
        content: 'Format GIF harus ditolak.',
        image_url: badGif,
        is_published: true,
      });

    expect(resGif.status).toBe(400);
    expect(resGif.body.success).toBe(false);
    expect(resGif.body.message).toContain('JPG, JPEG, PNG, atau WEBP');

    const badPdf = makeBase64Image('application/pdf', 1024);
    const resPdf = await request(app)
      .post(`/api/mosques/${mosqueId}/articles`)
      .set('Authorization', `Bearer ${takmirToken}`)
      .send({
        title: '[TEST_BERITA] Format PDF Ditolak',
        category: 'Berita Masjid',
        author_name: 'Takmir Penguji',
        content: 'Format PDF harus ditolak.',
        image_url: badPdf,
        is_published: true,
      });

    expect(resPdf.status).toBe(400);
    expect(resPdf.body.success).toBe(false);
  });

  it('5. Artikel terbit dapat diakses via permanent link publik tanpa login, sedangkan artikel draft & terhapus ditolak (404)', async () => {
    // Akses artikel terbit dari test 1 via slug tanpa token
    const resPubList = await request(app).get('/api/public/articles');
    expect(resPubList.status).toBe(200);
    const publishedItem = resPubList.body.data.find((item) => item.id === createdIds[0]);
    expect(publishedItem).toBeDefined();
    expect(publishedItem.slug).toBe('test-berita-keutamaan-memakmurkan-masjid');

    const resBySlug = await request(app).get(
      '/api/public/articles/test-berita-keutamaan-memakmurkan-masjid'
    );
    expect(resBySlug.status).toBe(200);
    expect(resBySlug.body.data.id).toBe(createdIds[0]);
    expect(resBySlug.body.data.mosque_name).toBeTruthy();

    // Buat artikel berstatus draft
    const resDraft = await request(app)
      .post(`/api/mosques/${mosqueId}/articles`)
      .set('Authorization', `Bearer ${takmirToken}`)
      .send({
        title: '[TEST_BERITA] Artikel Masih Draft',
        category: 'Nasihat Islami',
        author_name: 'Ustadz Draft',
        content: 'Tidak boleh dibuka publik.',
        is_published: false,
      });
    expect(resDraft.status).toBe(201);
    const draftId = resDraft.body.data.id;
    const draftSlug = resDraft.body.data.slug;
    createdIds.push(draftId);

    // Draft tidak boleh muncul di daftar publik maupun detail publik
    const resDraftSlug = await request(app).get(`/api/public/articles/${draftSlug}`);
    expect(resDraftSlug.status).toBe(404);
    const resDraftById = await request(app).get(`/api/public/articles/${draftId}`);
    expect(resDraftById.status).toBe(404);

    // Artikel terbit yang diubah ke draft atau dihapus tidak boleh lagi diakses publik
    await request(app)
      .put(`/api/mosques/${mosqueId}/articles/${createdIds[0]}`)
      .set('Authorization', `Bearer ${takmirToken}`)
      .send({ is_published: false });
    const resUnpublished = await request(app).get(
      '/api/public/articles/test-berita-keutamaan-memakmurkan-masjid'
    );
    expect(resUnpublished.status).toBe(404);

    await request(app)
      .put(`/api/mosques/${mosqueId}/articles/${createdIds[0]}`)
      .set('Authorization', `Bearer ${takmirToken}`)
      .send({ is_published: true });
    const resRepublished = await request(app).get(
      '/api/public/articles/test-berita-keutamaan-memakmurkan-masjid'
    );
    expect(resRepublished.status).toBe(200);

    await request(app)
      .delete(`/api/mosques/${mosqueId}/articles/${createdIds[0]}`)
      .set('Authorization', `Bearer ${takmirToken}`);
    const resAfterDelete = await request(app).get(
      '/api/public/articles/test-berita-keutamaan-memakmurkan-masjid'
    );
    expect(resAfterDelete.status).toBe(404);
  });
});
