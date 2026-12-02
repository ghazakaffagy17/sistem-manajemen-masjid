const config = require('../../config');
const { query } = require('../../database/db');
const {
  calculateSystemHealthScore,
  getRuntimeResourceSnapshot,
  getTelemetrySnapshot,
  measureEventLoopLagMs,
} = require('../../services/telemetry.service');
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

/** GET /api/dashboard/platform/performance — Pemantauan performa server, database & trafik API riil */
async function getPlatformPerformance(req, res) {
  try {
    let dbConnected = false;
    let dbPingMs = 0;

    const pingStartNs = process.hrtime.bigint();
    try {
      const [pingRows] = await query('SELECT 1 AS ok');
      dbPingMs = Number((Number(process.hrtime.bigint() - pingStartNs) / 1e6).toFixed(2));
      dbConnected = Boolean(pingRows?.[0]?.ok === 1);
    } catch {
      dbPingMs = Number((Number(process.hrtime.bigint() - pingStartNs) / 1e6).toFixed(2));
      dbConnected = false;
    }

    const [[dbMeta = { table_count: 0, db_size_mb: 0, approx_rows: 0 }]] = await query(
      `SELECT
         COUNT(*) AS table_count,
         COALESCE(ROUND(SUM(data_length + index_length) / 1024 / 1024, 2), 0) AS db_size_mb,
         COALESCE(SUM(table_rows), 0) AS approx_rows
       FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = DATABASE()`
    );

    let threadsConnected = 1;
    try {
      const [statusRows] = await query("SHOW STATUS LIKE 'Threads_connected'");
      if (statusRows?.length) {
        threadsConnected = parseInt(statusRows[0].Value, 10) || 1;
      }
    } catch {
      threadsConnected = 1;
    }

    const [[mosqueCounts = { total_mosques: 0, active_mosques: 0 }]] = await query(
      `SELECT
         COUNT(*) AS total_mosques,
         COALESCE(SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END), 0) AS active_mosques
       FROM mosques
       WHERE deleted_at IS NULL`
    );

    const [[regCounts = { total_requests: 0, pending_requests: 0, approved_requests: 0, rejected_requests: 0 }]] = await query(
      `SELECT
         COUNT(*) AS total_requests,
         COALESCE(SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END), 0) AS pending_requests,
         COALESCE(SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END), 0) AS approved_requests,
         COALESCE(SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END), 0) AS rejected_requests
       FROM mosque_registration_requests`
    );

    const [[userCounts = { total_users: 0, admin_masjid_count: 0, jamaah_count: 0, admin_platform_count: 0 }]] = await query(
      `SELECT
         COUNT(*) AS total_users,
         COALESCE(SUM(CASE WHEN UPPER(role) = 'ADMIN_MASJID' THEN 1 ELSE 0 END), 0) AS admin_masjid_count,
         COALESCE(SUM(CASE WHEN UPPER(role) IN ('JEMAAH', 'JAMAAH') THEN 1 ELSE 0 END), 0) AS jamaah_count,
         COALESCE(SUM(CASE WHEN UPPER(role) = 'ADMIN_PLATFORM' THEN 1 ELSE 0 END), 0) AS admin_platform_count
       FROM users
       WHERE deleted_at IS NULL`
    );

    const [[loginCounts = { total_logins: 0, logins_24h: 0, admin_masjid_logins: 0, jamaah_logins: 0, admin_platform_logins: 0 }]] = await query(
      `SELECT
         COUNT(*) AS total_logins,
         COALESCE(SUM(CASE WHEN lh.created_at >= NOW() - INTERVAL 24 HOUR THEN 1 ELSE 0 END), 0) AS logins_24h,
         COALESCE(SUM(CASE WHEN UPPER(u.role) = 'ADMIN_MASJID' THEN 1 ELSE 0 END), 0) AS admin_masjid_logins,
         COALESCE(SUM(CASE WHEN UPPER(u.role) IN ('JEMAAH', 'JAMAAH') THEN 1 ELSE 0 END), 0) AS jamaah_logins,
         COALESCE(SUM(CASE WHEN UPPER(u.role) = 'ADMIN_PLATFORM' THEN 1 ELSE 0 END), 0) AS admin_platform_logins
       FROM login_histories lh
       JOIN users u ON u.id = lh.user_id`
    );

    const [[recordCounts = { activities: 0, announcements: 0, articles: 0, finances: 0, zakat_records: 0 }]] = await query(
      `SELECT
         (SELECT COUNT(*) FROM activities WHERE deleted_at IS NULL) AS activities,
         (SELECT COUNT(*) FROM announcements WHERE deleted_at IS NULL) AS announcements,
         (SELECT COUNT(*) FROM mosque_articles WHERE deleted_at IS NULL) AS articles,
         (SELECT COUNT(*) FROM finances WHERE deleted_at IS NULL) AS finances,
         (SELECT COUNT(*) FROM zakat_records) AS zakat_records`
    );

    const eventLoopLagMs = await measureEventLoopLagMs();
    const telemetry = getTelemetrySnapshot();
    const runtime = getRuntimeResourceSnapshot(eventLoopLagMs);
    const healthScore = calculateSystemHealthScore({
      dbConnected,
      dbPingMs,
      telemetry,
      runtime,
    });

    return successResponse(res, {
      checked_at: new Date().toISOString(),
      environment: config.env,
      health_score: healthScore,
      database: {
        connected: dbConnected,
        name: config.db.database,
        ping_ms: dbPingMs,
        table_count: Number(dbMeta.table_count || 0),
        size_mb: Number(dbMeta.db_size_mb || 0),
        approx_rows: Number(dbMeta.approx_rows || 0),
        threads_connected: threadsConnected,
      },
      runtime,
      telemetry,
      database_entities: {
        mosques: {
          total: Number(mosqueCounts.total_mosques || 0),
          active: Number(mosqueCounts.active_mosques || 0),
          inactive: Math.max(0, Number(mosqueCounts.total_mosques || 0) - Number(mosqueCounts.active_mosques || 0)),
        },
        mosque_registrations: {
          total: Number(regCounts.total_requests || 0),
          pending: Number(regCounts.pending_requests || 0),
          approved: Number(regCounts.approved_requests || 0),
          rejected: Number(regCounts.rejected_requests || 0),
        },
        users: {
          total: Number(userCounts.total_users || 0),
          admin_masjid: Number(userCounts.admin_masjid_count || 0),
          jamaah: Number(userCounts.jamaah_count || 0),
          admin_platform: Number(userCounts.admin_platform_count || 0),
        },
        logins: {
          total: Number(loginCounts.total_logins || 0),
          last_24h: Number(loginCounts.logins_24h || 0),
          by_role: [
            { role: 'Admin Masjid', count: Number(loginCounts.admin_masjid_logins || 0) },
            { role: 'Portal Jamaah', count: Number(loginCounts.jamaah_logins || 0) },
            { role: 'Admin Platform', count: Number(loginCounts.admin_platform_logins || 0) },
          ],
        },
        records: {
          activities: Number(recordCounts.activities || 0),
          announcements: Number(recordCounts.announcements || 0),
          articles: Number(recordCounts.articles || 0),
          finances: Number(recordCounts.finances || 0),
          zakat_records: Number(recordCounts.zakat_records || 0),
        },
      },
    });
  } catch (err) {
    console.error('[DASHBOARD/PLATFORM/PERFORMANCE]', err);
    return errorResponse(res, 'Gagal mengambil metrik performa sistem.', 500);
  }
}

module.exports = { getPlatformDashboard, getMosqueDashboard, getPlatformPerformance };

