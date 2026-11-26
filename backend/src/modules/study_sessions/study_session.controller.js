const { v4: uuidv4 } = require('uuid');
const { query } = require('../../database/db');
const { successResponse, errorResponse, paginatedResponse } = require('../../utils/response');

/** GET /api/mosques/:mosqueId/study-sessions */
async function getStudySessions(req, res) {
  try {
    const { mosqueId } = req.params;
    const { status, is_public, search = '', date_from, date_to, page = 1, limit = 20 } = req.query;
    const params = [mosqueId];
    let where = 'WHERE mosque_id = ? AND deleted_at IS NULL';
    const offset = (parseInt(page) - 1) * parseInt(limit);

    if (status) { where += ' AND status = ?'; params.push(status); }
    if (is_public !== undefined) { where += ' AND is_public = ?'; params.push(is_public === 'true' ? 1 : 0); }
    if (search) { where += ' AND (title LIKE ? OR ustaz_name LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (date_from) { where += ' AND session_date >= ?'; params.push(date_from); }
    if (date_to) { where += ' AND session_date <= ?'; params.push(date_to); }

    const [rows] = await query(
      `SELECT * FROM study_sessions ${where} ORDER BY session_date ASC, time_start ASC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await query(`SELECT COUNT(*) AS total FROM study_sessions ${where}`, params);
    return paginatedResponse(res, rows, total, parseInt(page), parseInt(limit));
  } catch (err) {
    console.error('[STUDY/GET]', err);
    return errorResponse(res, 'Gagal mengambil jadwal kajian.', 500);
  }
}

/** POST /api/mosques/:mosqueId/study-sessions */
async function createStudySession(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { ustaz_name, title, category, session_date, time_start, time_end, location, description, is_public } = req.body;
    const id = uuidv4();

    await query(
      `INSERT INTO study_sessions (id,mosque_id,ustaz_name,title,category,session_date,time_start,time_end,location,description,is_public,created_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [id, mosqueId, ustaz_name, title, category || 'Kajian Umum',
       session_date, time_start, time_end, location || 'Ruang Utama Masjid',
       description || '', is_public !== false ? 1 : 0, req.user.id]
    );

    // Notifikasi follower
    if (is_public !== false) {
      const [followers] = await query('SELECT user_id FROM mosque_follows WHERE mosque_id = ?', [mosqueId]);
      for (const { user_id } of followers) {
        await query(
          'INSERT INTO notifications (user_id,mosque_id,type,title,message,ref_id) VALUES (?,?,"study_session",?,?,?)',
          [user_id, mosqueId, `Kajian Baru: ${title}`,
           `${ustaz_name} akan mengisi kajian "${title}" pada ${session_date} pukul ${time_start}-${time_end} di ${location}.`, id]
        );
      }
    }

    const [created] = await query('SELECT * FROM study_sessions WHERE id = ?', [id]);
    return successResponse(res, created[0], 'Jadwal kajian berhasil ditambahkan.', 201);
  } catch (err) {
    console.error('[STUDY/CREATE]', err);
    return errorResponse(res, 'Gagal menambahkan jadwal kajian.', 500);
  }
}

/** PUT /api/mosques/:mosqueId/study-sessions/:sessionId */
async function updateStudySession(req, res) {
  try {
    const { mosqueId, sessionId } = req.params;
    const verifiedMosqueId = req.verifiedMosqueId || mosqueId;

    const [existing] = await query(
      'SELECT id FROM study_sessions WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [sessionId, verifiedMosqueId]
    );
    if (!existing.length) return errorResponse(res, 'Jadwal kajian tidak ditemukan.', 404);

    const fields = ['ustaz_name','title','category','session_date','time_start','time_end','location','description','is_public','status'];
    const updates = [], values = [];
    for (const f of fields) {
      if (req.body[f] !== undefined) { updates.push(`${f} = ?`); values.push(req.body[f]); }
    }
    if (updates.length) {
      values.push(sessionId, verifiedMosqueId);
      await query(`UPDATE study_sessions SET ${updates.join(', ')} WHERE id = ? AND mosque_id = ?`, values);
    }

    const [updated] = await query('SELECT * FROM study_sessions WHERE id = ?', [sessionId]);
    return successResponse(res, updated[0], 'Jadwal kajian berhasil diperbarui.');
  } catch (err) {
    return errorResponse(res, 'Gagal memperbarui jadwal kajian.', 500);
  }
}

/** DELETE */
async function deleteStudySession(req, res) {
  try {
    const { mosqueId, sessionId } = req.params;
    const verifiedMosqueId = req.verifiedMosqueId || mosqueId;
    const [result] = await query(
      'UPDATE study_sessions SET deleted_at = NOW() WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [sessionId, verifiedMosqueId]
    );
    if (!result.affectedRows) return errorResponse(res, 'Jadwal kajian tidak ditemukan.', 404);
    return successResponse(res, null, 'Jadwal kajian berhasil dihapus.');
  } catch (err) {
    return errorResponse(res, 'Gagal menghapus jadwal kajian.', 500);
  }
}

module.exports = { getStudySessions, createStudySession, updateStudySession, deleteStudySession };

