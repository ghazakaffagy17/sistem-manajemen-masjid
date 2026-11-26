const { query } = require('../../database/db');
const { successResponse, errorResponse } = require('../../utils/response');

/** GET /api/dashboard/platform — Statistik platform untuk Admin Platform */
async function getPlatformDashboard(req, res) {
  try {
    const [[{ total_mosques }]] = await query('SELECT COUNT(*) AS total_mosques FROM mosques WHERE deleted_at IS NULL');
    const [[{ active_mosques }]] = await query('SELECT COUNT(*) AS active_mosques FROM mosques WHERE is_active = 1 AND deleted_at IS NULL');
    const [[{ pending_mosques }]] = await query("SELECT COUNT(*) AS pending_mosques FROM mosque_registration_requests WHERE status = 'PENDING'");
    const [[{ total_users }]] = await query('SELECT COUNT(*) AS total_users FROM users WHERE deleted_at IS NULL');
    const [[{ total_jamaah }]] = await query("SELECT COUNT(*) AS total_jamaah FROM users WHERE role = 'JEMAAH' AND deleted_at IS NULL");
    const [[{ total_activities }]] = await query('SELECT COUNT(*) AS total_activities FROM activities WHERE deleted_at IS NULL');
    const [[{ total_announcements }]] = await query('SELECT COUNT(*) AS total_announcements FROM announcements WHERE deleted_at IS NULL');

    // Masjid terbaru
    const [recent_mosques] = await query(
      'SELECT id, name, city, is_active, is_verified, created_at FROM mosques WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 5'
    );

    // Login terbaru
    const [recent_logins] = await query(
      `SELECT lh.created_at, u.name, u.email, u.role, lh.ip_address
       FROM login_histories lh
       JOIN users u ON u.id = lh.user_id
       ORDER BY lh.created_at DESC LIMIT 10`
    );

    return successResponse(res, {
      stats: {
        total_mosques: parseInt(total_mosques),
        active_mosques: parseInt(active_mosques),
        pending_mosques: parseInt(pending_mosques),
        total_users: parseInt(total_users),
        total_jamaah: parseInt(total_jamaah),
        total_activities: parseInt(total_activities),
        total_announcements: parseInt(total_announcements),
      },
      recent_mosques,
      recent_logins,
    });
  } catch (err) {
    console.error('[DASHBOARD/PLATFORM]', err);
    return errorResponse(res, 'Gagal mengambil data dashboard platform.', 500);
  }
}

/** GET /api/dashboard/mosque/:mosqueId — Dashboard masjid untuk Admin Masjid */
async function getMosqueDashboard(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;

    const [[{ total_activities }]] = await query(
      'SELECT COUNT(*) AS total_activities FROM activities WHERE mosque_id = ? AND deleted_at IS NULL', [mosqueId]
    );
    const [[{ upcoming_activities }]] = await query(
      "SELECT COUNT(*) AS upcoming_activities FROM activities WHERE mosque_id = ? AND date >= CURDATE() AND status = 'terencana' AND deleted_at IS NULL",
      [mosqueId]
    );
    const [[{ total_announcements }]] = await query(
      'SELECT COUNT(*) AS total_announcements FROM announcements WHERE mosque_id = ? AND deleted_at IS NULL', [mosqueId]
    );
    const [[finance]] = await query(
      `SELECT
         COALESCE(SUM(CASE WHEN type='income' THEN amount ELSE 0 END),0) AS total_income,
         COALESCE(SUM(CASE WHEN type='expense' THEN amount ELSE 0 END),0) AS total_expense
       FROM finances WHERE mosque_id = ? AND deleted_at IS NULL`,
      [mosqueId]
    );
    const [mosqueRows] = await query(
      'SELECT follower_count FROM mosques WHERE id = ?', [mosqueId]
    );
    const follower_count = mosqueRows.length > 0 ? (mosqueRows[0].follower_count || 0) : 0;
    const [[{ total_schedules_today }]] = await query(
      'SELECT COUNT(*) AS total_schedules_today FROM prayer_schedules WHERE mosque_id = ? AND schedule_date = CURDATE() AND deleted_at IS NULL',
      [mosqueId]
    );
    const [[{ total_study_sessions }]] = await query(
      'SELECT COUNT(*) AS total_study_sessions FROM study_sessions WHERE mosque_id = ? AND session_date >= CURDATE() AND deleted_at IS NULL',
      [mosqueId]
    );

    // Kegiatan mendatang (5 terdekat)
    const [upcoming] = await query(
      "SELECT id,title,date,time_start,location,speaker FROM activities WHERE mosque_id = ? AND date >= CURDATE() AND status='terencana' AND deleted_at IS NULL ORDER BY date ASC LIMIT 5",
      [mosqueId]
    );

    // Pengumuman terbaru
    const [recent_announcements] = await query(
      'SELECT id,title,category,is_pinned,created_at FROM announcements WHERE mosque_id = ? AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 5',
      [mosqueId]
    );

    // Jadwal imam/muazin hari ini
    const [today_schedules] = await query(
      "SELECT officer_name,officer_type,prayer_time,time_start FROM prayer_schedules WHERE mosque_id = ? AND schedule_date = CURDATE() AND deleted_at IS NULL ORDER BY FIELD(prayer_time,'subuh','zuhur','asar','magrib','isya')",
      [mosqueId]
    );

    return successResponse(res, {
      stats: {
        total_activities: parseInt(total_activities),
        upcoming_activities: parseInt(upcoming_activities),
        total_announcements: parseInt(total_announcements),
        total_income: parseFloat(finance.total_income),
        total_expense: parseFloat(finance.total_expense),
        balance: parseFloat(finance.total_income) - parseFloat(finance.total_expense),
        follower_count: parseInt(follower_count),
        total_schedules_today: parseInt(total_schedules_today),
        total_study_sessions: parseInt(total_study_sessions),
      },
      upcoming_activities: upcoming,
      recent_announcements,
      today_schedules,
    });
  } catch (err) {
    console.error('[DASHBOARD/MOSQUE]', err);
    return errorResponse(res, 'Gagal mengambil data dashboard masjid.', 500);
  }
}

module.exports = { getPlatformDashboard, getMosqueDashboard };

