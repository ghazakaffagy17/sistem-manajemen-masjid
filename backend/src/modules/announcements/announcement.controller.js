const { v4: uuidv4 } = require('uuid');
const { query } = require('../../database/db');
const { successResponse, errorResponse, paginatedResponse } = require('../../utils/response');

/** GET /api/mosques/:mosqueId/announcements */
async function getAnnouncements(req, res) {
  try {
    const { mosqueId } = req.params;
    const { is_public, is_pinned, search = '', page = 1, limit = 20 } = req.query;
    const params = [mosqueId];
    let where = 'WHERE mosque_id = ? AND deleted_at IS NULL';
    const offset = (parseInt(page) - 1) * parseInt(limit);

    if (is_public !== undefined) { where += ' AND is_public = ?'; params.push(is_public === 'true' ? 1 : 0); }
    if (is_pinned !== undefined) { where += ' AND is_pinned = ?'; params.push(is_pinned === 'true' ? 1 : 0); }
    if (search) { where += ' AND title LIKE ?'; params.push(`%${search}%`); }

    const [rows] = await query(
      `SELECT * FROM announcements ${where} ORDER BY is_pinned DESC, created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await query(`SELECT COUNT(*) AS total FROM announcements ${where}`, params);

    return paginatedResponse(res, rows, total, parseInt(page), parseInt(limit));
  } catch (err) {
    console.error('[ANN/GET]', err);
    return errorResponse(res, 'Gagal mengambil pengumuman.', 500);
  }
}

/** POST /api/mosques/:mosqueId/announcements */
async function createAnnouncement(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { title, content, author, category, is_pinned, is_public } = req.body;
    const id = uuidv4();

    await query(
      `INSERT INTO announcements (id,mosque_id,title,content,author,category,is_pinned,is_public)
       VALUES (?,?,?,?,?,?,?,?)`,
      [id, mosqueId, title, content, author || req.user.name,
       category || 'Informasi Umum', is_pinned ? 1 : 0, is_public !== false ? 1 : 0]
    );

    // Notifikasi follower
    if (is_public !== false) {
      const [followers] = await query('SELECT user_id FROM mosque_follows WHERE mosque_id = ?', [mosqueId]);
      for (const { user_id } of followers) {
        await query(
          'INSERT INTO notifications (user_id,mosque_id,type,title,message,ref_id) VALUES (?,?,"announcement",?,?,?)',
          [user_id, mosqueId, `Pengumuman Baru: ${title}`, content.substring(0, 200), id]
        );
      }
    }

    const [created] = await query('SELECT * FROM announcements WHERE id = ?', [id]);
    return successResponse(res, created[0], 'Pengumuman berhasil dipublikasikan.', 201);
  } catch (err) {
    console.error('[ANN/CREATE]', err);
    return errorResponse(res, 'Gagal membuat pengumuman.', 500);
  }
}

/** PUT /api/mosques/:mosqueId/announcements/:announcementId */
async function updateAnnouncement(req, res) {
  try {
    const { mosqueId, announcementId } = req.params;
    const verifiedMosqueId = req.verifiedMosqueId || mosqueId;

    const [existing] = await query(
      'SELECT id FROM announcements WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [announcementId, verifiedMosqueId]
    );
    if (!existing.length) return errorResponse(res, 'Pengumuman tidak ditemukan.', 404);

    const fields = ['title','content','author','category','is_pinned','is_public'];
    const updates = [], values = [];
    for (const f of fields) {
      if (req.body[f] !== undefined) { updates.push(`${f} = ?`); values.push(req.body[f]); }
    }
    if (updates.length) {
      values.push(announcementId, verifiedMosqueId);
      await query(`UPDATE announcements SET ${updates.join(', ')} WHERE id = ? AND mosque_id = ?`, values);
    }

    const [updated] = await query('SELECT * FROM announcements WHERE id = ?', [announcementId]);
    return successResponse(res, updated[0], 'Pengumuman berhasil diperbarui.');
  } catch (err) {
    return errorResponse(res, 'Gagal memperbarui pengumuman.', 500);
  }
}

/** DELETE */
async function deleteAnnouncement(req, res) {
  try {
    const { mosqueId, announcementId } = req.params;
    const verifiedMosqueId = req.verifiedMosqueId || mosqueId;
    const [result] = await query(
      'UPDATE announcements SET deleted_at = NOW() WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [announcementId, verifiedMosqueId]
    );
    if (!result.affectedRows) return errorResponse(res, 'Pengumuman tidak ditemukan.', 404);
    return successResponse(res, null, 'Pengumuman berhasil dihapus.');
  } catch (err) {
    return errorResponse(res, 'Gagal menghapus pengumuman.', 500);
  }
}

module.exports = { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement };

