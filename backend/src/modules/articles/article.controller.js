const { v4: uuidv4 } = require('uuid');
const { query } = require('../../database/db');
const { successResponse, errorResponse } = require('../../utils/response');

const MAX_ARTICLE_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

let slugReadyPromise = null;

function slugifyTitle(title) {
  const normalized = String(title || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180)
    .replace(/-+$/g, '');
  return normalized || 'artikel-dakwah';
}

async function generateUniqueSlug(title, excludeArticleId = null) {
  const baseSlug = slugifyTitle(title);
  const [rows] = await query(
    'SELECT id, slug FROM mosque_articles WHERE slug = ? OR slug LIKE ?',
    [baseSlug, `${baseSlug}-%`]
  );
  const used = new Set(
    rows
      .filter((r) => !excludeArticleId || r.id !== excludeArticleId)
      .map((r) => r.slug)
      .filter(Boolean)
  );
  if (!used.has(baseSlug)) return baseSlug;
  let suffix = 2;
  while (used.has(`${baseSlug}-${suffix}`)) {
    suffix += 1;
  }
  return `${baseSlug}-${suffix}`;
}

async function ensureArticleSlugReady() {
  if (!slugReadyPromise) {
    slugReadyPromise = (async () => {
      const [colRows] = await query(
        `SELECT 1 FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'mosque_articles' AND COLUMN_NAME = 'slug'
         LIMIT 1`
      );
      if (colRows.length === 0) {
        await query('ALTER TABLE mosque_articles ADD COLUMN slug VARCHAR(280) NULL AFTER title');
      }

      const [idxRows] = await query(
        `SELECT 1 FROM information_schema.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'mosque_articles' AND INDEX_NAME = 'idx_ma_slug'
         LIMIT 1`
      );
      if (idxRows.length === 0) {
        await query('CREATE UNIQUE INDEX idx_ma_slug ON mosque_articles (slug)');
      }

      const [missingRows] = await query(
        "SELECT id, title FROM mosque_articles WHERE slug IS NULL OR slug = '' ORDER BY created_at ASC"
      );
      for (const row of missingRows) {
        const uniqueSlug = await generateUniqueSlug(row.title, row.id);
        await query('UPDATE mosque_articles SET slug = ? WHERE id = ?', [uniqueSlug, row.id]);
      }
    })().catch((err) => {
      slugReadyPromise = null;
      throw err;
    });
  }
  return slugReadyPromise;
}

function validateArticleImageInput(imageUrl) {
  if (imageUrl === null || imageUrl === undefined || imageUrl === '') {
    return { valid: true, value: null };
  }
  if (typeof imageUrl !== 'string') {
    return {
      valid: false,
      message: 'Format foto tidak didukung. Gunakan format JPG, JPEG, PNG, atau WEBP.',
    };
  }
  const trimmed = imageUrl.trim();
  if (!trimmed) {
    return { valid: true, value: null };
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return { valid: true, value: trimmed };
  }
  if (trimmed.startsWith('data:')) {
    const marker = ';base64,';
    const markerIndex = trimmed.indexOf(marker);
    if (markerIndex === -1) {
      return {
        valid: false,
        message: 'Format foto tidak didukung. Gunakan format JPG, JPEG, PNG, atau WEBP.',
      };
    }
    const mime = trimmed.slice(5, markerIndex).trim().toLowerCase();
    if (!ALLOWED_IMAGE_MIMES.has(mime)) {
      return {
        valid: false,
        message: 'Format foto tidak didukung. Gunakan format JPG, JPEG, PNG, atau WEBP.',
      };
    }
    const base64Part = trimmed.slice(markerIndex + marker.length).replace(/\s+/g, '');
    if (!base64Part || !/^[A-Za-z0-9+/=]+$/.test(base64Part)) {
      return {
        valid: false,
        message: 'File foto tidak valid atau kosong.',
      };
    }
    const padding = base64Part.endsWith('==') ? 2 : base64Part.endsWith('=') ? 1 : 0;
    const byteLength = Math.floor((base64Part.length * 3) / 4) - padding;
    if (byteLength <= 0) {
      return {
        valid: false,
        message: 'File foto tidak valid atau kosong.',
      };
    }
    if (byteLength > MAX_ARTICLE_IMAGE_BYTES) {
      return {
        valid: false,
        message: 'Ukuran foto melebihi batas maksimal 10 MB per foto.',
      };
    }
    return { valid: true, value: trimmed };
  }
  return {
    valid: false,
    message: 'Format foto tidak didukung. Gunakan format JPG, JPEG, PNG, atau WEBP.',
  };
}

async function _notifyFollowersOfArticle(mosqueId, articleId, title, category) {
  try {
    const [followers] = await query(
      'SELECT user_id FROM mosque_follows WHERE mosque_id = ?',
      [mosqueId]
    );
    for (const { user_id } of followers) {
      await query(
        'INSERT INTO notifications (user_id, mosque_id, type, title, message, ref_id) VALUES (?, ?, "general", ?, ?, ?)',
        [
          user_id,
          mosqueId,
          `Berita & Dakwah Baru: ${title}`,
          `${category}: ${title} baru saja diterbitkan oleh takmir masjid.`,
          articleId,
        ]
      );
    }
  } catch (_) {
    /* non-critical */
  }
}

/** GET /api/mosques/:mosqueId/articles */
async function getMosqueArticles(req, res) {
  try {
    await ensureArticleSlugReady();
    const { mosqueId } = req.params;
    const { search = '', category } = req.query;
    const params = [mosqueId];
    let where = 'WHERE a.mosque_id = ? AND a.deleted_at IS NULL';

    if (category && category !== 'all') {
      where += ' AND a.category = ?';
      params.push(category);
    }
    if (search) {
      where += ' AND (a.title LIKE ? OR a.content LIKE ? OR a.author_name LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    const [rows] = await query(
      `SELECT a.*, m.name AS mosque_name, m.city AS mosque_city
       FROM mosque_articles a
       JOIN mosques m ON m.id = a.mosque_id
       ${where}
       ORDER BY a.created_at DESC`,
      params
    );

    return successResponse(res, rows);
  } catch (err) {
    console.error('[ARTICLES/GET_MOSQUE]', err);
    return errorResponse(res, 'Gagal mengambil artikel berita & dakwah.', 500);
  }
}

/** POST /api/mosques/:mosqueId/articles */
async function createArticle(req, res) {
  try {
    await ensureArticleSlugReady();
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { title, category, content, author_name, image_url, is_published } = req.body;

    if (!title || !title.trim() || !content || !content.trim()) {
      return errorResponse(res, 'Judul dan isi artikel wajib diisi.', 400);
    }

    const imageCheck = validateArticleImageInput(image_url);
    if (!imageCheck.valid) {
      return errorResponse(res, imageCheck.message, 400);
    }

    const id = uuidv4();
    const slug = await generateUniqueSlug(title.trim());
    const resolvedCategory = (category || 'Berita Masjid').trim();
    const resolvedAuthor = (author_name || req.user?.name || 'Admin Masjid').trim();
    const publishedFlag = is_published === false || is_published === 0 || is_published === 'false' ? 0 : 1;

    await query(
      `INSERT INTO mosque_articles (id, mosque_id, title, slug, category, content, author_name, image_url, is_published, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        mosqueId,
        title.trim(),
        slug,
        resolvedCategory,
        content.trim(),
        resolvedAuthor,
        imageCheck.value,
        publishedFlag,
        req.user?.id || null,
      ]
    );

    if (publishedFlag === 1) {
      await _notifyFollowersOfArticle(mosqueId, id, title.trim(), resolvedCategory);
    }

    const [created] = await query(
      `SELECT a.*, m.name AS mosque_name, m.city AS mosque_city
       FROM mosque_articles a
       JOIN mosques m ON m.id = a.mosque_id
       WHERE a.id = ?`,
      [id]
    );
    return successResponse(res, created[0], 'Berita / dakwah berhasil diterbitkan.', 201);
  } catch (err) {
    console.error('[ARTICLES/CREATE]', err);
    return errorResponse(res, 'Gagal menyimpan artikel berita & dakwah.', 500);
  }
}

/** PUT /api/mosques/:mosqueId/articles/:articleId */
async function updateArticle(req, res) {
  try {
    await ensureArticleSlugReady();
    const { mosqueId, articleId } = req.params;
    const verifiedMosqueId = req.verifiedMosqueId || mosqueId;

    const [existing] = await query(
      'SELECT * FROM mosque_articles WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [articleId, verifiedMosqueId]
    );
    if (!existing.length) {
      return errorResponse(res, 'Artikel tidak ditemukan.', 404);
    }

    const body = { ...req.body };
    if (body.image_url !== undefined) {
      const imageCheck = validateArticleImageInput(body.image_url);
      if (!imageCheck.valid) {
        return errorResponse(res, imageCheck.message, 400);
      }
      body.image_url = imageCheck.value;
    }

    if (body.is_published !== undefined) {
      body.is_published =
        body.is_published === true ||
        body.is_published === 1 ||
        body.is_published === 'true' ||
        body.is_published === '1'
          ? 1
          : 0;
    }

    const fields = ['title', 'category', 'content', 'author_name', 'image_url', 'is_published'];
    const updates = [];
    const values = [];
    for (const f of fields) {
      if (body[f] !== undefined) {
        updates.push(`${f} = ?`);
        values.push(typeof body[f] === 'string' && f !== 'image_url' ? body[f].trim() : body[f]);
      }
    }

    if (!existing[0].slug) {
      const targetTitle = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : existing[0].title;
      const generatedSlug = await generateUniqueSlug(targetTitle, articleId);
      updates.push('slug = ?');
      values.push(generatedSlug);
    }

    if (updates.length) {
      values.push(articleId, verifiedMosqueId);
      await query(
        `UPDATE mosque_articles SET ${updates.join(', ')} WHERE id = ? AND mosque_id = ?`,
        values
      );
    }

    const [updated] = await query(
      `SELECT a.*, m.name AS mosque_name, m.city AS mosque_city
       FROM mosque_articles a
       JOIN mosques m ON m.id = a.mosque_id
       WHERE a.id = ?`,
      [articleId]
    );
    return successResponse(res, updated[0], 'Artikel berita & dakwah berhasil diperbarui.');
  } catch (err) {
    console.error('[ARTICLES/UPDATE]', err);
    return errorResponse(res, 'Gagal memperbarui artikel berita & dakwah.', 500);
  }
}

/** DELETE /api/mosques/:mosqueId/articles/:articleId */
async function deleteArticle(req, res) {
  try {
    const { mosqueId, articleId } = req.params;
    const verifiedMosqueId = req.verifiedMosqueId || mosqueId;
    const [result] = await query(
      'UPDATE mosque_articles SET deleted_at = NOW() WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [articleId, verifiedMosqueId]
    );
    if (!result.affectedRows) {
      return errorResponse(res, 'Artikel tidak ditemukan.', 404);
    }
    return successResponse(res, null, 'Artikel berhasil dihapus.');
  } catch (err) {
    console.error('[ARTICLES/DELETE]', err);
    return errorResponse(res, 'Gagal menghapus artikel.', 500);
  }
}

/** GET /api/public/articles */
async function getPublicArticles(req, res) {
  try {
    await ensureArticleSlugReady();
    const { mosque_id, category, search = '' } = req.query;
    const params = [];
    let where = `
      WHERE a.is_published = 1
        AND a.deleted_at IS NULL
        AND m.is_active = 1
        AND m.deleted_at IS NULL
        AND NOT EXISTS (
          SELECT 1 FROM mosque_module_configs mmc
          WHERE mmc.mosque_id = a.mosque_id
            AND mmc.module_id = 'mod_news'
            AND mmc.is_enabled = 0
        )`;

    if (mosque_id && mosque_id !== 'all') {
      where += ' AND a.mosque_id = ?';
      params.push(mosque_id);
    }
    if (category && category !== 'all') {
      where += ' AND a.category = ?';
      params.push(category);
    }
    if (search) {
      where += ' AND (a.title LIKE ? OR a.content LIKE ? OR a.author_name LIKE ? OR m.name LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }

    const [rows] = await query(
      `SELECT a.id, a.slug, a.mosque_id, a.title, a.category, a.content, a.author_name, a.image_url, a.is_published, a.created_at, a.updated_at,
              m.name AS mosque_name, m.city AS mosque_city
       FROM mosque_articles a
       JOIN mosques m ON m.id = a.mosque_id
       ${where}
       ORDER BY a.created_at DESC`,
      params
    );

    return successResponse(res, rows);
  } catch (err) {
    console.error('[ARTICLES/PUBLIC]', err);
    return errorResponse(res, 'Gagal mengambil artikel berita & dakwah publik.', 500);
  }
}

/** GET /api/public/articles/:slugOrId */
async function getPublicArticleBySlugOrId(req, res) {
  try {
    await ensureArticleSlugReady();
    const { slugOrId } = req.params;
    const [rows] = await query(
      `SELECT a.id, a.slug, a.mosque_id, a.title, a.category, a.content, a.author_name,
              a.image_url, a.is_published, a.created_at, a.updated_at,
              m.name AS mosque_name, m.city AS mosque_city, m.address AS mosque_address
       FROM mosque_articles a
       JOIN mosques m ON m.id = a.mosque_id
       WHERE (a.slug = ? OR a.id = ?)
         AND a.is_published = 1
         AND a.deleted_at IS NULL
         AND m.is_active = 1
         AND m.deleted_at IS NULL
         AND NOT EXISTS (
           SELECT 1 FROM mosque_module_configs mmc
           WHERE mmc.mosque_id = a.mosque_id
             AND mmc.module_id = 'mod_news'
             AND mmc.is_enabled = 0
         )
       LIMIT 1`,
      [slugOrId, slugOrId]
    );

    if (!rows.length) {
      return errorResponse(res, 'Artikel tidak ditemukan atau belum dipublikasikan.', 404);
    }

    return successResponse(res, rows[0]);
  } catch (err) {
    console.error('[ARTICLES/PUBLIC_DETAIL]', err);
    return errorResponse(res, 'Gagal mengambil detail artikel berita & dakwah.', 500);
  }
}

/** GET /api/articles/platform-recap */
async function getPlatformArticlesRecap(req, res) {
  try {
    await ensureArticleSlugReady();
    const { mosque_id, category, search = '' } = req.query;
    const params = [];
    let where = 'WHERE a.deleted_at IS NULL AND m.deleted_at IS NULL';

    if (mosque_id && mosque_id !== 'all') {
      where += ' AND a.mosque_id = ?';
      params.push(mosque_id);
    }
    if (category && category !== 'all') {
      where += ' AND a.category = ?';
      params.push(category);
    }
    if (search) {
      where += ' AND (a.title LIKE ? OR a.content LIKE ? OR a.author_name LIKE ? OR m.name LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }

    const [articles] = await query(
      `SELECT a.*, m.name AS mosque_name, m.city AS mosque_city
       FROM mosque_articles a
       JOIN mosques m ON m.id = a.mosque_id
       ${where}
       ORDER BY a.created_at DESC`,
      params
    );

    const [allArticles] = await query(
      `SELECT a.id, a.mosque_id, a.category, a.is_published
       FROM mosque_articles a
       JOIN mosques m ON m.id = a.mosque_id
       WHERE a.deleted_at IS NULL AND m.deleted_at IS NULL`
    );

    const byCategory = {};
    const contributingMosques = new Set();
    let publishedArticles = 0;
    let draftArticles = 0;

    for (const item of allArticles) {
      contributingMosques.add(item.mosque_id);
      if (Number(item.is_published) === 1) publishedArticles += 1;
      else draftArticles += 1;
      byCategory[item.category] = (byCategory[item.category] || 0) + 1;
    }

    return successResponse(res, {
      articles,
      stats: {
        total_articles: allArticles.length,
        published_articles: publishedArticles,
        draft_articles: draftArticles,
        contributing_mosques: contributingMosques.size,
        by_category: byCategory,
      },
    });
  } catch (err) {
    console.error('[ARTICLES/PLATFORM_RECAP]', err);
    return errorResponse(res, 'Gagal mengambil rekap artikel platform.', 500);
  }
}

/** DELETE /api/articles/platform-recap/:articleId */
async function deleteArticleAsPlatform(req, res) {
  try {
    const [result] = await query(
      'UPDATE mosque_articles SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL',
      [req.params.articleId]
    );
    if (!result.affectedRows) {
      return errorResponse(res, 'Artikel tidak ditemukan.', 404);
    }
    return successResponse(res, null, 'Artikel berhasil dihapus oleh Admin Platform.');
  } catch (err) {
    console.error('[ARTICLES/PLATFORM_DELETE]', err);
    return errorResponse(res, 'Gagal menghapus artikel.', 500);
  }
}

module.exports = {
  getMosqueArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  getPublicArticles,
  getPublicArticleBySlugOrId,
  getPlatformArticlesRecap,
  deleteArticleAsPlatform,
  slugifyTitle,
  validateArticleImageInput,
};

