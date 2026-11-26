const { query } = require('../../database/db');
const { successResponse, errorResponse } = require('../../utils/response');
const { resolveStatusByTime } = require('../activities/activity.controller');

/** GET /api/public/mosques — Daftar masjid untuk portal publik */
async function getPublicMosques(req, res) {
  try {
    const { search = '', type, city } = req.query;
    const params = [1, 1];
    let where = 'WHERE is_active = ? AND is_verified = ? AND deleted_at IS NULL';

    if (search) { where += ' AND name LIKE ?'; params.push(`%${search}%`); }
    if (type) { where += ' AND type = ?'; params.push(type); }
    if (city) { where += ' AND city LIKE ?'; params.push(`%${city}%`); }

    const [rows] = await query(
      `SELECT id,name,type,address,city,province,phone,email,website,takmir_leader,bank_account,bank_name,qris_image,description,follower_count,created_at
       FROM mosques ${where} ORDER BY name ASC`,
      params
    );
    return successResponse(res, rows);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil daftar masjid.', 500);
  }
}

const MOSQUE_ALIASES = {
  'msq_01': 'seed-mosque-alfalah-0001',
  'msq_02': 'seed-mosque-ululalbab-02',
  'msq_03': 'seed-mosque-darulhuda-03',
};

/** GET /api/public/mosques/:mosqueId */
async function getPublicMosqueProfile(req, res) {
  try {
    let mosqueId = req.params.mosqueId;
    if (MOSQUE_ALIASES[mosqueId]) mosqueId = MOSQUE_ALIASES[mosqueId];

    const [rows] = await query(
      `SELECT id,name,type,address,city,province,postal_code,phone,email,website,
              founded_year,takmir_leader,bank_account,bank_name,qris_image,description,follower_count
       FROM mosques WHERE id = ? AND is_active = 1 AND deleted_at IS NULL`,
      [mosqueId]
    );
    if (!rows.length) return errorResponse(res, 'Masjid tidak ditemukan.', 404);
    return successResponse(res, rows[0]);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil profil masjid.', 500);
  }
}

/** GET /api/public/mosques/:mosqueId/activities */
async function getPublicActivities(req, res) {
  try {
    const [rows] = await query(
      `SELECT id,mosque_id,title,category,date,time_start,time_end,time_label,location,speaker,description,target_audience,status,is_public
       FROM activities WHERE mosque_id = ? AND is_public = 1 AND deleted_at IS NULL
       ORDER BY date ASC`,
      [req.params.mosqueId]
    );
    const now = new Date();
    const mapped = rows.map((row) => ({
      ...row,
      status: resolveStatusByTime(
        row.time_label || row.time_start,
        row.status,
        row.time_start,
        row.time_end,
        now,
        row.date
      ),
    }));
    return successResponse(res, mapped);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil kegiatan.', 500);
  }
}

/** GET /api/public/mosques/:mosqueId/announcements */
async function getPublicAnnouncements(req, res) {
  try {
    const [rows] = await query(
      `SELECT id,mosque_id,title,content,author,category,is_pinned,is_public,created_at
       FROM announcements WHERE mosque_id = ? AND is_public = 1 AND deleted_at IS NULL
       ORDER BY is_pinned DESC, created_at DESC LIMIT 20`,
      [req.params.mosqueId]
    );
    return successResponse(res, rows);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil pengumuman.', 500);
  }
}

/** GET /api/public/mosques/:mosqueId/schedules */
async function getPublicSchedules(req, res) {
  try {
    const { date_from, date_to } = req.query;
    const params = [req.params.mosqueId];
    let where = 'WHERE mosque_id = ? AND deleted_at IS NULL';
    if (date_from) { where += ' AND schedule_date >= ?'; params.push(date_from); }
    if (date_to) { where += ' AND schedule_date <= ?'; params.push(date_to); }

    const [rows] = await query(
      `SELECT id,mosque_id,officer_name,officer_type,prayer_time,schedule_date,time_start,notes,status
       FROM prayer_schedules ${where} ORDER BY schedule_date ASC, prayer_time ASC`,
      params
    );
    return successResponse(res, rows);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil jadwal imam/muazin.', 500);
  }
}

/** GET /api/public/mosques/:mosqueId/study-sessions */
async function getPublicStudySessions(req, res) {
  try {
    const [rows] = await query(
      `SELECT id,mosque_id,ustaz_name,title,category,session_date,time_start,time_end,location,description,is_public,status
       FROM study_sessions WHERE mosque_id = ? AND is_public = 1 AND deleted_at IS NULL
       ORDER BY session_date ASC`,
      [req.params.mosqueId]
    );
    return successResponse(res, rows);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil jadwal kajian.', 500);
  }
}

module.exports = { getPublicMosques, getPublicMosqueProfile, getPublicActivities, getPublicAnnouncements, getPublicSchedules, getPublicStudySessions };

