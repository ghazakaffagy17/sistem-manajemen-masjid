const { query } = require('../../database/db');
const { successResponse, errorResponse } = require('../../utils/response');

/** POST /api/follows/:mosqueId — Follow masjid */
async function followMosque(req, res) {
  try {
    const userId = req.user.id;
    const { mosqueId } = req.params;

    // Periksa apakah masjid ada dan aktif
    const [mosques] = await query('SELECT id, name FROM mosques WHERE id = ? AND is_active = 1 AND deleted_at IS NULL', [mosqueId]);
    if (!mosques.length) return errorResponse(res, 'Masjid tidak ditemukan.', 404);

    // Cek follow ganda
    const [existing] = await query(
      'SELECT id FROM mosque_follows WHERE user_id = ? AND mosque_id = ?',
      [userId, mosqueId]
    );
    if (existing.length) return errorResponse(res, 'Anda sudah mengikuti masjid ini.', 409);

    await query('INSERT INTO mosque_follows (user_id, mosque_id) VALUES (?,?)', [userId, mosqueId]);

    // Update follower count (denormalized untuk performa)
    await query('UPDATE mosques SET follower_count = follower_count + 1 WHERE id = ?', [mosqueId]);

    // Kirim notifikasi awal konfirmasi follow untuk jamaah
    try {
      await query(
        'INSERT INTO notifications (user_id, mosque_id, type, title, message, ref_id) VALUES (?, ?, "general", ?, ?, ?)',
        [
          userId,
          mosqueId,
          `Berhasil Mengikuti ${mosques[0].name}`,
          `Anda kini mengikuti ${mosques[0].name}. Pembaruan kegiatan, kajian, pengumuman, dan jadwal imam/muazin dari masjid ini akan dikirimkan otomatis ke notifikasi Anda.`,
          mosqueId,
        ]
      );
    } catch (_) { /* notifikasi non-critical */ }

    return successResponse(res, { mosque_id: mosqueId, is_following: true }, `Berhasil mengikuti ${mosques[0].name}.`, 201);
  } catch (err) {
    console.error('[FOLLOW/CREATE]', err);
    return errorResponse(res, 'Gagal mengikuti masjid.', 500);
  }
}

/** DELETE /api/follows/:mosqueId — Unfollow masjid */
async function unfollowMosque(req, res) {
  try {
    const userId = req.user.id;
    const { mosqueId } = req.params;

    const [result] = await query(
      'DELETE FROM mosque_follows WHERE user_id = ? AND mosque_id = ?',
      [userId, mosqueId]
    );
    if (!result.affectedRows) return errorResponse(res, 'Anda belum mengikuti masjid ini.', 404);

    await query('UPDATE mosques SET follower_count = GREATEST(follower_count - 1, 0) WHERE id = ?', [mosqueId]);

    return successResponse(res, { mosque_id: mosqueId, is_following: false }, 'Berhenti mengikuti masjid.');
  } catch (err) {
    console.error('[FOLLOW/DELETE]', err);
    return errorResponse(res, 'Gagal berhenti mengikuti masjid.', 500);
  }
}

/** GET /api/follows/my-mosques — Daftar masjid yang diikuti */
async function getMyMosques(req, res) {
  try {
    const userId = req.user.id;
    const [rows] = await query(
      `SELECT m.*, mf.created_at AS followed_at
       FROM mosque_follows mf
       JOIN mosques m ON m.id = mf.mosque_id
       WHERE mf.user_id = ? AND m.deleted_at IS NULL
       ORDER BY mf.created_at DESC`,
      [userId]
    );
    return successResponse(res, rows);
  } catch (err) {
    console.error('[FOLLOW/MY_MOSQUES]', err);
    return errorResponse(res, 'Gagal mengambil daftar masjid.', 500);
  }
}

/** GET /api/follows/check/:mosqueId — Cek status follow */
async function checkFollow(req, res) {
  try {
    const userId = req.user.id;
    const { mosqueId } = req.params;
    const [rows] = await query(
      'SELECT id, created_at FROM mosque_follows WHERE user_id = ? AND mosque_id = ?',
      [userId, mosqueId]
    );
    return successResponse(res, { mosque_id: mosqueId, is_following: rows.length > 0 });
  } catch (err) {
    return errorResponse(res, 'Gagal memeriksa status follow.', 500);
  }
}

/** GET /api/follows/feed — Feed informasi dari masjid yang diikuti */
async function getFeed(req, res) {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 30 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Ambil semua masjid yang diikuti
    const [follows] = await query(
      'SELECT mosque_id FROM mosque_follows WHERE user_id = ?',
      [userId]
    );
    if (!follows.length) {
      return successResponse(res, [], 'Belum mengikuti masjid apapun.');
    }

    const mosqueIds = follows.map((f) => f.mosque_id);
    const placeholders = mosqueIds.map(() => '?').join(',');

    // Gabungkan feed dari: announcements, activities, study_sessions
    const [announcements] = await query(
      `SELECT 'announcement' AS type, a.id, a.title, a.content AS description,
              a.created_at, a.mosque_id, m.name AS mosque_name, m.city AS mosque_city
       FROM announcements a
       JOIN mosques m ON m.id = a.mosque_id
       WHERE a.mosque_id IN (${placeholders}) AND a.is_public = 1 AND a.deleted_at IS NULL`,
      mosqueIds
    );

    const [activities] = await query(
      `SELECT 'activity' AS type, act.id, act.title,
              CONCAT(act.category, ' — ', act.location) AS description,
              act.created_at, act.mosque_id, m.name AS mosque_name, m.city AS mosque_city
       FROM activities act
       JOIN mosques m ON m.id = act.mosque_id
       WHERE act.mosque_id IN (${placeholders}) AND act.is_public = 1 AND act.deleted_at IS NULL
       AND act.date >= CURDATE()`,
      mosqueIds
    );

    const [studySessions] = await query(
      `SELECT 'study_session' AS type, ss.id, ss.title,
              CONCAT(ss.ustaz_name, ' — ', ss.location) AS description,
              ss.created_at, ss.mosque_id, m.name AS mosque_name, m.city AS mosque_city
       FROM study_sessions ss
       JOIN mosques m ON m.id = ss.mosque_id
       WHERE ss.mosque_id IN (${placeholders}) AND ss.is_public = 1 AND ss.deleted_at IS NULL
       AND ss.session_date >= CURDATE()`,
      mosqueIds
    );

    // Gabungkan dan urutkan berdasarkan tanggal terbaru
    const feed = [...announcements, ...activities, ...studySessions]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(offset, offset + parseInt(limit));

    return successResponse(res, feed);
  } catch (err) {
    console.error('[FOLLOW/FEED]', err);
    return errorResponse(res, 'Gagal mengambil feed informasi.', 500);
  }
}

module.exports = { followMosque, unfollowMosque, getMyMosques, checkFollow, getFeed };

