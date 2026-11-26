const { v4: uuidv4 } = require('uuid');
const { query } = require('../../database/db');
const { successResponse, errorResponse, paginatedResponse } = require('../../utils/response');

/** GET /api/mosques/:mosqueId/schedules — Jadwal imam & muazin */
async function getSchedules(req, res) {
  try {
    const { mosqueId } = req.params;
    const { prayer_time, officer_type, date_from, date_to, page = 1, limit = 50 } = req.query;
    const params = [mosqueId];
    let where = 'WHERE mosque_id = ? AND deleted_at IS NULL';
    const offset = (parseInt(page) - 1) * parseInt(limit);

    if (prayer_time) { where += ' AND prayer_time = ?'; params.push(prayer_time); }
    if (officer_type) { where += ' AND officer_type = ?'; params.push(officer_type); }
    if (date_from) { where += ' AND schedule_date >= ?'; params.push(date_from); }
    if (date_to) { where += ' AND schedule_date <= ?'; params.push(date_to); }

    const [rows] = await query(
      `SELECT * FROM prayer_schedules ${where} ORDER BY schedule_date ASC, prayer_time ASC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await query(`SELECT COUNT(*) AS total FROM prayer_schedules ${where}`, params);
    return paginatedResponse(res, rows, total, parseInt(page), parseInt(limit));
  } catch (err) {
    console.error('[SCHEDULE/GET]', err);
    return errorResponse(res, 'Gagal mengambil jadwal.', 500);
  }
}

/** POST /api/mosques/:mosqueId/schedules */
async function createSchedule(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { officer_name, officer_type, prayer_time, schedule_date, time_start, notes } = req.body;

    // Validasi konflik jadwal: petugas yang sama, waktu shalat yang sama, tanggal yang sama
    const [conflict] = await query(
      `SELECT id FROM prayer_schedules
       WHERE mosque_id = ? AND officer_name = ? AND officer_type = ? AND prayer_time = ? AND schedule_date = ?
       AND deleted_at IS NULL`,
      [mosqueId, officer_name, officer_type, prayer_time, schedule_date]
    );
    if (conflict.length) {
      return errorResponse(res, `Jadwal konflik: ${officer_name} sudah terdaftar sebagai ${officer_type} ${prayer_time} pada tanggal ${schedule_date}.`, 409);
    }

    const id = uuidv4();
    await query(
      `INSERT INTO prayer_schedules (id,mosque_id,officer_name,officer_type,prayer_time,schedule_date,time_start,notes,created_by)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [id, mosqueId, officer_name, officer_type, prayer_time, schedule_date, time_start || null, notes || null, req.user.id]
    );

    // Notifikasi follower
    const [followers] = await query('SELECT user_id FROM mosque_follows WHERE mosque_id = ?', [mosqueId]);
    for (const { user_id } of followers) {
      await query(
        'INSERT INTO notifications (user_id,mosque_id,type,title,message,ref_id) VALUES (?,?,"prayer_schedule",?,?,?)',
        [user_id, mosqueId, `Jadwal ${officer_type} ${prayer_time} Diperbarui`,
         `${officer_name} dijadwalkan sebagai ${officer_type} shalat ${prayer_time} pada ${schedule_date}.`, id]
      );
    }

    const [created] = await query('SELECT * FROM prayer_schedules WHERE id = ?', [id]);
    return successResponse(res, created[0], 'Jadwal berhasil ditambahkan.', 201);
  } catch (err) {
    console.error('[SCHEDULE/CREATE]', err);
    return errorResponse(res, 'Gagal menambahkan jadwal.', 500);
  }
}

/** PUT /api/mosques/:mosqueId/schedules/:scheduleId */
async function updateSchedule(req, res) {
  try {
    const { mosqueId, scheduleId } = req.params;
    const verifiedMosqueId = req.verifiedMosqueId || mosqueId;

    const [existing] = await query(
      'SELECT * FROM prayer_schedules WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [scheduleId, verifiedMosqueId]
    );
    if (!existing.length) return errorResponse(res, 'Jadwal tidak ditemukan.', 404);

    const fields = ['officer_name','officer_type','prayer_time','schedule_date','time_start','notes','status'];
    const updates = [], values = [];
    for (const f of fields) {
      if (req.body[f] !== undefined) { updates.push(`${f} = ?`); values.push(req.body[f]); }
    }
    if (updates.length) {
      values.push(scheduleId, verifiedMosqueId);
      await query(`UPDATE prayer_schedules SET ${updates.join(', ')} WHERE id = ? AND mosque_id = ?`, values);
    }

    const [updated] = await query('SELECT * FROM prayer_schedules WHERE id = ?', [scheduleId]);
    return successResponse(res, updated[0], 'Jadwal berhasil diperbarui.');
  } catch (err) {
    return errorResponse(res, 'Gagal memperbarui jadwal.', 500);
  }
}

/** DELETE */
async function deleteSchedule(req, res) {
  try {
    const { mosqueId, scheduleId } = req.params;
    const verifiedMosqueId = req.verifiedMosqueId || mosqueId;
    const [result] = await query(
      'UPDATE prayer_schedules SET deleted_at = NOW() WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [scheduleId, verifiedMosqueId]
    );
    if (!result.affectedRows) return errorResponse(res, 'Jadwal tidak ditemukan.', 404);
    return successResponse(res, null, 'Jadwal berhasil dihapus.');
  } catch (err) {
    return errorResponse(res, 'Gagal menghapus jadwal.', 500);
  }
}

module.exports = { getSchedules, createSchedule, updateSchedule, deleteSchedule };

