const { v4: uuidv4 } = require('uuid');
const { query } = require('../../database/db');
const { successResponse, errorResponse, paginatedResponse } = require('../../utils/response');

function formatMinutesToHHmm(totalMinutes) {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function extractTimeTokens(input) {
  if (!input) return [];
  const tokens = [];
  const regex = /(\d{1,2})[:.](\d{2})/g;
  let match;
  while ((match = regex.exec(String(input))) !== null) {
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      tokens.push(h * 60 + m);
    }
  }
  return tokens;
}

function inferPrayerMinutes(input) {
  const lower = String(input || '').toLowerCase();
  if (lower.includes('subuh')) return 4 * 60 + 30;
  if (lower.includes('zuhur') || lower.includes('dzuhur')) return 12 * 60;
  if (lower.includes('asar') || lower.includes('ashar')) return 15 * 60 + 15;
  if (lower.includes('magrib') || lower.includes('maghrib')) return 18 * 60;
  if (lower.includes('isya')) return 19 * 60 + 30;
  return null;
}

function parseTimeFields(timeInput, timeStart, timeEnd) {
  const trimmed = String(timeInput || '').trim();
  const labelTokens = extractTimeTokens(trimmed);
  const fallbackStartTokens = extractTimeTokens(timeStart);
  const fallbackEndTokens = extractTimeTokens(timeEnd);

  let startMinutes;
  if (labelTokens.length > 0) {
    startMinutes = labelTokens[0];
  } else if (fallbackStartTokens.length > 0) {
    startMinutes = fallbackStartTokens[0];
  } else {
    startMinutes = (trimmed ? inferPrayerMinutes(trimmed) : null) ?? (18 * 60 + 30);
  }

  let hasExplicitEnd = false;
  let endMinutes;
  if (labelTokens.length > 1) {
    endMinutes = labelTokens[1];
    hasExplicitEnd = true;
  } else if (fallbackEndTokens.length > 0) {
    endMinutes = fallbackEndTokens[0];
    hasExplicitEnd = true;
  } else {
    endMinutes = Math.min(startMinutes + 90, 23 * 60 + 59);
  }

  const formattedStart = formatMinutesToHHmm(startMinutes);
  const formattedEnd = hasExplicitEnd ? formatMinutesToHHmm(endMinutes) : null;

  let timeLabel;
  if (trimmed) {
    const hasNumericTime = labelTokens.length > 0;
    const hasZone = /\b(WIB|WITA|WIT)\b/i.test(trimmed);
    timeLabel = hasNumericTime && !hasZone ? `${trimmed} WIB` : trimmed;
  } else {
    timeLabel = formattedEnd ? `${formattedStart} - ${formattedEnd} WIB` : `${formattedStart} WIB`;
  }

  return {
    startMinutes,
    endMinutes,
    timeStart: formattedStart,
    timeEnd: formattedEnd,
    timeLabel,
  };
}

function formatLocalYmd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function normalizeDateInput(dateVal) {
  if (!dateVal) return formatLocalYmd(new Date());
  if (dateVal instanceof Date) {
    return Number.isNaN(dateVal.getTime()) ? formatLocalYmd(new Date()) : formatLocalYmd(dateVal);
  }
  const str = String(dateVal).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return str;
  }
  const d = new Date(str);
  if (!Number.isNaN(d.getTime())) {
    return formatLocalYmd(d);
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  return formatLocalYmd(new Date());
}

function resolveStatusByTime(
  timeLabel,
  currentStatus,
  timeStart,
  timeEnd,
  now = new Date(),
  activityDate = null
) {
  if (String(currentStatus || '').toLowerCase() === 'dibatalkan') {
    return 'dibatalkan';
  }

  const { startMinutes, endMinutes } = parseTimeFields(timeLabel, timeStart, timeEnd);

  if (activityDate) {
    const dateYmd = normalizeDateInput(activityDate);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateYmd);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]) - 1;
      const day = Number(match[3]);
      const startDateTime = new Date(
        year,
        month,
        day,
        Math.floor(startMinutes / 60),
        startMinutes % 60,
        0,
        0
      );
      const endDateTime = new Date(
        year,
        month,
        day,
        Math.floor(endMinutes / 60),
        endMinutes % 60,
        59,
        999
      );
      if (endMinutes <= startMinutes) {
        endDateTime.setDate(endDateTime.getDate() + 1);
      }

      const nowTime = now.getTime();
      if (nowTime < startDateTime.getTime()) return 'terencana';
      if (nowTime >= startDateTime.getTime() && nowTime <= endDateTime.getTime()) {
        return 'berlangsung';
      }
      return 'selesai';
    }
  }

  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  if (endMinutes > startMinutes) {
    if (nowMinutes < startMinutes) return 'terencana';
    if (nowMinutes >= startMinutes && nowMinutes <= endMinutes) return 'berlangsung';
    return 'selesai';
  }

  if (nowMinutes >= startMinutes || nowMinutes <= endMinutes) return 'berlangsung';
  if (nowMinutes > endMinutes && nowMinutes <= endMinutes + 360) return 'selesai';
  return 'terencana';
}

async function syncActivityAnnouncement(activity, autoAnnounce = true) {
  try {
    if (!activity || !activity.id) return;
    const [existingAnn] = await query(
      'SELECT id FROM announcements WHERE ref_activity_id = ? AND deleted_at IS NULL',
      [activity.id]
    );

    const isCancelled = String(activity.status || '').toLowerCase() === 'dibatalkan';
    const isPublic = activity.is_public === 1 || activity.is_public === true;

    // Jika fitur otomatisasi dinonaktifkan atau kegiatan tidak publik:
    if (!autoAnnounce || !isPublic) {
      if (existingAnn.length > 0) {
        await query('UPDATE announcements SET deleted_at = NOW() WHERE id = ?', [existingAnn[0].id]);
      }
      return;
    }

    // Jika kegiatan dibatalkan:
    if (isCancelled) {
      if (existingAnn.length > 0) {
        await query(
          'UPDATE announcements SET title = ?, is_pinned = 0, updated_at = NOW() WHERE id = ?',
          [`[DIBATALKAN] Kajian: ${activity.title}`, existingAnn[0].id]
        );
      }
      return;
    }

    const formattedDate = normalizeDateInput(activity.date);
    const annTitle = `[Pengingat Kajian] ${activity.title}`;
    const annContent = [
      `Assalamu'alaikum Warahmatullahi Wabarakatuh.`,
      `Diberitahukan kepada seluruh jamaah dan tamu masjid, insya Allah kajian rutin akan dilaksanakan:`,
      ``,
      `• Judul / Tema : ${activity.title}`,
      `• Pemateri     : ${activity.speaker || 'Asatidz / Pemateri Tamu'}`,
      `• Waktu Mulai  : ${activity.time_label || activity.time_start || 'Tepat Waktu'}`,
      `• Tanggal      : ${formattedDate}`,
      `• Tempat       : ${activity.location || 'Ruang Utama Masjid'}`,
      `• Sasaran      : ${activity.target_audience || 'Umum'}`,
      activity.description ? `\nKeterangan: ${activity.description}` : '',
      ``,
      `Kajian dimulai tepat waktu sesuai jam mulai di atas. Terbuka untuk umum, mari ajak keluarga dan sanak saudara untuk memakmurkan majelis ilmu di masjid tercinta.`,
      `Wassalamu'alaikum Warahmatullahi Wabarakatuh.`
    ].filter(Boolean).join('\n');

    if (existingAnn.length > 0) {
      await query(
        `UPDATE announcements SET title = ?, content = ?, category = 'Kajian Rutin', is_pinned = 1, is_public = 1, updated_at = NOW() WHERE id = ?`,
        [annTitle, annContent, existingAnn[0].id]
      );
    } else {
      const annId = uuidv4();
      await query(
        `INSERT INTO announcements (id, mosque_id, title, content, author, category, is_pinned, is_public, ref_activity_id)
         VALUES (?, ?, ?, ?, 'Takmir (Pengumuman Otomatis)', 'Kajian Rutin', 1, 1, ?)`,
        [annId, activity.mosque_id, annTitle, annContent, activity.id]
      );
    }
  } catch (err) {
    console.error('[SYNC_ACTIVITY_ANNOUNCEMENT_ERROR]', err);
  }
}

/** GET /api/mosques/:mosqueId/activities */
async function getActivities(req, res) {
  try {
    const { mosqueId } = req.params;
    const { status, is_public, search = '', page = 1, limit = 20 } = req.query;
    const parsedPage = parseInt(page);
    const parsedLimit = parseInt(limit);
    const offset = (parsedPage - 1) * parsedLimit;
    const params = [mosqueId];
    let where = 'WHERE mosque_id = ? AND deleted_at IS NULL';

    if (is_public !== undefined) { where += ' AND is_public = ?'; params.push(is_public === 'true' ? 1 : 0); }
    if (search) { where += ' AND title LIKE ?'; params.push(`%${search}%`); }

    const [allRows] = await query(
      `SELECT * FROM activities ${where} ORDER BY date DESC, created_at DESC`,
      params
    );

    const now = new Date();
    for (const row of allRows) {
      const resolved = resolveStatusByTime(
        row.time_label || row.time_start,
        row.status,
        row.time_start,
        row.time_end,
        now,
        row.date
      );
      if (resolved !== row.status) {
        await query('UPDATE activities SET status = ? WHERE id = ?', [resolved, row.id]);
        row.status = resolved;
      }
    }

    const filteredRows = status ? allRows.filter((row) => row.status === status) : allRows;
    const pagedRows = filteredRows.slice(offset, offset + parsedLimit);

    return paginatedResponse(res, pagedRows, filteredRows.length, parsedPage, parsedLimit);
  } catch (err) {
    console.error('[ACTIVITY/GET]', err);
    return errorResponse(res, 'Gagal mengambil data kegiatan.', 500);
  }
}

/** GET /api/mosques/:mosqueId/activities/:activityId */
async function getActivityById(req, res) {
  try {
    const [rows] = await query(
      'SELECT * FROM activities WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [req.params.activityId, req.params.mosqueId]
    );
    if (!rows.length) return errorResponse(res, 'Kegiatan tidak ditemukan.', 404);
    const row = rows[0];
    const resolved = resolveStatusByTime(
      row.time_label || row.time_start,
      row.status,
      row.time_start,
      row.time_end,
      new Date(),
      row.date
    );
    if (resolved !== row.status) {
      await query('UPDATE activities SET status = ? WHERE id = ?', [resolved, row.id]);
      row.status = resolved;
    }
    return successResponse(res, row);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil kegiatan.', 500);
  }
}

/** POST /api/mosques/:mosqueId/activities */
async function createActivity(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { title, category, date, time, time_start, time_end, time_label, location,
      speaker, description, target_audience, is_public, auto_announce, status, max_participants } = req.body;

    const id = uuidv4();
    const formattedDate = normalizeDateInput(date);
    const parsedTime = parseTimeFields(time_label || time, time_start, time_end);
    const resolvedStatus = resolveStatusByTime(
      parsedTime.timeLabel,
      status || 'terencana',
      parsedTime.timeStart,
      parsedTime.timeEnd,
      new Date(),
      formattedDate
    );

    const autoAnnounceVal = auto_announce !== false && auto_announce !== 0 && auto_announce !== '0';

    await query(
      `INSERT INTO activities (id,mosque_id,title,category,date,time_start,time_end,time_label,location,speaker,description,target_audience,is_public,auto_announce,status,max_participants,created_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [id, mosqueId, title, category || 'Kajian Rutin', formattedDate,
        parsedTime.timeStart, parsedTime.timeEnd, parsedTime.timeLabel,
        location || 'Ruang Utama Masjid', speaker || '-', description || '',
        target_audience || 'Umum', is_public !== false ? 1 : 0,
        autoAnnounceVal ? 1 : 0,
        resolvedStatus, max_participants || null, req.user.id]
    );

    // Buat notifikasi untuk jamaah yang follow masjid ini jika kegiatan publik
    if (is_public !== false) {
      await _notifyFollowers(mosqueId, 'activity', id, `Kegiatan Baru: ${title}`,
        `${title} akan diadakan pada ${formattedDate} di ${location || 'Ruang Utama Masjid'}.`);
    }

    const [created] = await query('SELECT * FROM activities WHERE id = ?', [id]);

    // Buat pengumuman otomatis jika otomatisasi aktif
    await syncActivityAnnouncement(created[0], autoAnnounceVal);

    return successResponse(res, created[0], 'Kegiatan berhasil ditambahkan.', 201);
  } catch (err) {
    console.error('[ACTIVITY/CREATE]', err);
    return errorResponse(res, 'Gagal menambahkan kegiatan.', 500);
  }
}

/** PUT /api/mosques/:mosqueId/activities/:activityId */
async function updateActivity(req, res) {
  try {
    const { mosqueId, activityId } = req.params;
    const verifiedMosqueId = req.verifiedMosqueId || mosqueId;

    // Pastikan kegiatan milik masjid ini
    const [existingRows] = await query(
      'SELECT id, title, date, time_label, time_start, time_end, location, status, auto_announce, is_public FROM activities WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [activityId, verifiedMosqueId]
    );
    if (!existingRows.length) return errorResponse(res, 'Kegiatan tidak ditemukan.', 404);
    const current = existingRows[0];

    const body = { ...req.body };

    if (
      body.time !== undefined ||
      body.time_label !== undefined ||
      body.time_start !== undefined ||
      body.time_end !== undefined
    ) {
      const parsedTime = parseTimeFields(
        body.time_label ?? body.time ?? current.time_label,
        body.time_start,
        body.time_end
      );
      body.time_label = parsedTime.timeLabel;
      body.time_start = parsedTime.timeStart;
      body.time_end = parsedTime.timeEnd;
    }

    if (body.date !== undefined) {
      body.date = normalizeDateInput(body.date);
    }

    if (body.is_public !== undefined) {
      body.is_public =
        body.is_public === true ||
        body.is_public === 1 ||
        body.is_public === 'true' ||
        body.is_public === '1'
          ? 1
          : 0;
    }

    if (body.auto_announce !== undefined) {
      body.auto_announce =
        body.auto_announce === true ||
        body.auto_announce === 1 ||
        body.auto_announce === 'true' ||
        body.auto_announce === '1'
          ? 1
          : 0;
    }

    const effectiveDate = body.date !== undefined ? body.date : current.date;
    const effectiveTimeLabel = body.time_label !== undefined ? body.time_label : current.time_label;
    const effectiveTimeStart = body.time_start !== undefined ? body.time_start : current.time_start;
    const effectiveTimeEnd = body.time_end !== undefined ? body.time_end : current.time_end;
    const requestedStatus = body.status !== undefined ? body.status : current.status;

    if (String(requestedStatus || '').toLowerCase() === 'dibatalkan') {
      body.status = 'dibatalkan';
    } else {
      body.status = resolveStatusByTime(
        effectiveTimeLabel,
        requestedStatus,
        effectiveTimeStart,
        effectiveTimeEnd,
        new Date(),
        effectiveDate
      );
    }

    const fields = ['title', 'category', 'date', 'time_start', 'time_end', 'time_label', 'location',
      'speaker', 'description', 'target_audience', 'is_public', 'auto_announce', 'status', 'max_participants'];
    const updates = [], values = [];
    for (const f of fields) {
      if (body[f] !== undefined) { updates.push(`${f} = ?`); values.push(body[f]); }
    }

    if (updates.length) {
      values.push(activityId, verifiedMosqueId);
      await query(`UPDATE activities SET ${updates.join(', ')} WHERE id = ? AND mosque_id = ?`, values);
    }

    const [updated] = await query('SELECT * FROM activities WHERE id = ?', [activityId]);
    const updatedRow = updated[0];

    // Sinkronkan pengumuman otomatis
    const effectiveAutoAnnounce = updatedRow.auto_announce !== 0 && updatedRow.auto_announce !== false;
    await syncActivityAnnouncement(updatedRow, effectiveAutoAnnounce);

    if (updatedRow && updatedRow.is_public) {
      const updatedDateStr = normalizeDateInput(updatedRow.date);
      const currentDateStr = normalizeDateInput(current.date);
      const hasScheduleOrTitleChange =
        updatedRow.title !== current.title ||
        updatedDateStr !== currentDateStr ||
        (updatedRow.time_label || '') !== (current.time_label || '') ||
        (updatedRow.location || '') !== (current.location || '');

      if (updatedRow.status === 'dibatalkan' && current.status !== 'dibatalkan') {
        await _notifyFollowers(
          verifiedMosqueId,
          'activity',
          activityId,
          `Kegiatan Dibatalkan: ${updatedRow.title}`,
          `${updatedRow.title} (${updatedDateStr}, ${updatedRow.time_label || updatedRow.time_start || '-'}) di ${updatedRow.location || 'Masjid'} telah dibatalkan.`
        );
      } else if (hasScheduleOrTitleChange) {
        await _notifyFollowers(
          verifiedMosqueId,
          'activity',
          activityId,
          `Pembaruan Kegiatan: ${updatedRow.title}`,
          `Jadwal terbaru: ${updatedDateStr} pukul ${updatedRow.time_label || updatedRow.time_start || '-'} di ${updatedRow.location || 'Masjid'}.`
        );
      }
    }

    return successResponse(res, updatedRow, 'Kegiatan berhasil diperbarui.');
  } catch (err) {
    console.error('[ACTIVITY/UPDATE]', err);
    return errorResponse(res, 'Gagal memperbarui kegiatan.', 500);
  }
}

/** DELETE /api/mosques/:mosqueId/activities/:activityId */
async function deleteActivity(req, res) {
  try {
    const { mosqueId, activityId } = req.params;
    const verifiedMosqueId = req.verifiedMosqueId || mosqueId;
    const [result] = await query(
      'UPDATE activities SET deleted_at = NOW() WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [activityId, verifiedMosqueId]
    );
    if (!result.affectedRows) return errorResponse(res, 'Kegiatan tidak ditemukan.', 404);

    // Hapus juga pengumuman otomatis terkait jika ada
    await query(
      'UPDATE announcements SET deleted_at = NOW() WHERE ref_activity_id = ? AND deleted_at IS NULL',
      [activityId]
    );

    return successResponse(res, null, 'Kegiatan berhasil dihapus.');
  } catch (err) {
    return errorResponse(res, 'Gagal menghapus kegiatan.', 500);
  }
}

/** POST /api/mosques/:mosqueId/activities/:activityId/register */
async function registerForActivity(req, res) {
  try {
    const { mosqueId, activityId } = req.params;
    const userId = req.user.id;

    // Periksa apakah kegiatan ada dan aktif (terencana / berlangsung)
    const [acts] = await query(
      'SELECT * FROM activities WHERE id = ? AND mosque_id = ? AND status IN ("terencana", "berlangsung") AND deleted_at IS NULL',
      [activityId, mosqueId]
    );
    if (!acts.length) return errorResponse(res, 'Kegiatan tidak tersedia untuk pendaftaran.', 404);

    const act = acts[0];
    if (act.max_participants && act.registered_count >= act.max_participants) {
      return errorResponse(res, 'Kuota pendaftaran kegiatan ini sudah penuh.', 409);
    }

    // Cek apakah sudah terdaftar
    const [reg] = await query(
      'SELECT id FROM activity_registrations WHERE activity_id = ? AND user_id = ?',
      [activityId, userId]
    );
    if (reg.length) return errorResponse(res, 'Anda sudah terdaftar pada kegiatan ini.', 409);

    await query(
      'INSERT INTO activity_registrations (activity_id, user_id, mosque_id) VALUES (?,?,?)',
      [activityId, userId, mosqueId]
    );
    await query('UPDATE activities SET registered_count = registered_count + 1 WHERE id = ?', [activityId]);

    return successResponse(res, null, 'Pendaftaran kegiatan berhasil.', 201);
  } catch (err) {
    console.error('[ACTIVITY/REGISTER]', err);
    return errorResponse(res, 'Gagal mendaftar kegiatan.', 500);
  }
}

/** DELETE /api/mosques/:mosqueId/activities/:activityId/register */
async function cancelRegistration(req, res) {
  try {
    const { activityId } = req.params;
    const userId = req.user.id;
    const [result] = await query(
      'DELETE FROM activity_registrations WHERE activity_id = ? AND user_id = ?',
      [activityId, userId]
    );
    if (!result.affectedRows) return errorResponse(res, 'Anda belum terdaftar pada kegiatan ini.', 404);
    await query('UPDATE activities SET registered_count = GREATEST(registered_count - 1, 0) WHERE id = ?', [activityId]);
    return successResponse(res, null, 'Pendaftaran berhasil dibatalkan.');
  } catch (err) {
    return errorResponse(res, 'Gagal membatalkan pendaftaran.', 500);
  }
}

/** Helper: buat notifikasi untuk semua follower masjid */
async function _notifyFollowers(mosqueId, type, refId, title, message) {
  try {
    const [followers] = await query(
      'SELECT user_id FROM mosque_follows WHERE mosque_id = ?',
      [mosqueId]
    );
    for (const { user_id } of followers) {
      await query(
        'INSERT INTO notifications (user_id,mosque_id,type,title,message,ref_id) VALUES (?,?,?,?,?,?)',
        [user_id, mosqueId, type, title, message, refId]
      );
    }
  } catch (_) { /* notifikasi non-critical */ }
}

module.exports = {
  getActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
  registerForActivity,
  cancelRegistration,
  resolveStatusByTime,
  parseTimeFields,
};

