const { query } = require('../../database/db');
const { successResponse, errorResponse } = require('../../utils/response');

/** GET /api/notifications — Notifikasi pengguna yang login */
async function getNotifications(req, res) {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, is_read } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [userId];
    let where = 'WHERE n.user_id = ?';

    if (is_read !== undefined) { where += ' AND n.is_read = ?'; params.push(is_read === 'true' ? 1 : 0); }

    const [rows] = await query(
      `SELECT n.*, m.name AS mosque_name
       FROM notifications n
       JOIN mosques m ON m.id = n.mosque_id
       ${where}
       ORDER BY n.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await query(`SELECT COUNT(*) AS total FROM notifications n ${where}`, params);
    const [[{ unread }]] = await query('SELECT COUNT(*) AS unread FROM notifications WHERE user_id = ? AND is_read = 0', [userId]);

    return successResponse(res, {
      notifications: rows,
      total,
      unread: parseInt(unread),
      unread_count: parseInt(unread),
    });
  } catch (err) {
    console.error('[NOTIF/GET]', err);
    return errorResponse(res, 'Gagal mengambil notifikasi.', 500);
  }
}

/** PUT /api/notifications/:id/read — Tandai satu notifikasi dibaca */
async function markAsRead(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    await query(
      'UPDATE notifications SET is_read = 1, read_at = NOW() WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return successResponse(res, null, 'Notifikasi ditandai sudah dibaca.');
  } catch (err) {
    return errorResponse(res, 'Gagal memperbarui notifikasi.', 500);
  }
}

/** PUT /api/notifications/read-all — Tandai semua dibaca */
async function markAllAsRead(req, res) {
  try {
    const userId = req.user.id;
    await query(
      'UPDATE notifications SET is_read = 1, read_at = NOW() WHERE user_id = ? AND is_read = 0',
      [userId]
    );
    return successResponse(res, null, 'Semua notifikasi ditandai sudah dibaca.');
  } catch (err) {
    return errorResponse(res, 'Gagal memperbarui notifikasi.', 500);
  }
}

/** GET /api/notifications/unread-count */
async function getUnreadCount(req, res) {
  try {
    const userId = req.user.id;
    const [[{ count }]] = await query(
      'SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0',
      [userId]
    );
    return successResponse(res, { unread_count: parseInt(count) });
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil jumlah notifikasi.', 500);
  }
}

module.exports = { getNotifications, markAsRead, markAllAsRead, getUnreadCount };

