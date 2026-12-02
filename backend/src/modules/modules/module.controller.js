const { v4: uuidv4 } = require('uuid');
const { query } = require('../../database/db');
const { successResponse, errorResponse } = require('../../utils/response');

function normalizeModuleCode(raw) {
  const cleaned = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 38);
  return cleaned || `MOD_${Date.now().toString(36).toUpperCase()}`;
}

async function generateUniqueModuleIdentity(rawCodeOrName) {
  const baseCode = normalizeModuleCode(rawCodeOrName);
  let candidateCode = baseCode;
  let counter = 2;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const candidateId = `mod_${candidateCode.toLowerCase().slice(0, 44)}`;
    const [existing] = await query(
      'SELECT id FROM system_modules WHERE code = ? OR id = ? LIMIT 1',
      [candidateCode, candidateId]
    );
    if (!existing.length) {
      return { id: candidateId, code: candidateCode };
    }
    candidateCode = `${baseCode.slice(0, 32)}_${counter}`;
    counter += 1;
  }
}

/** GET /api/modules — Semua modul sistem (kecuali mod_study yang sudah dilebur ke ACTIVITIES) */
async function getAllModules(req, res) {
  try {
    const [rows] = await query(
      `SELECT * FROM system_modules
       WHERE id != 'mod_study' AND code != 'STUDY'
       ORDER BY sort_order ASC, created_at ASC`
    );
    return successResponse(res, rows);
  } catch (err) {
    console.error('[MODULE/GET_ALL]', err);
    return errorResponse(res, 'Gagal mengambil katalog modul.', 500);
  }
}

/** POST /api/modules — Admin Platform menambahkan modul baru ke katalog sistem */
async function createSystemModule(req, res) {
  try {
    const { name, code, category, description, icon_name, is_system_core } = req.body;
    if (!name || String(name).trim().length < 3) {
      return errorResponse(res, 'Nama modul wajib diisi minimal 3 karakter.', 400);
    }

    const requestedCode = code ? normalizeModuleCode(code) : null;
    if (requestedCode) {
      const [dup] = await query('SELECT id FROM system_modules WHERE code = ? LIMIT 1', [requestedCode]);
      if (dup.length) {
        return errorResponse(res, `Kode modul "${requestedCode}" sudah terdaftar.`, 409);
      }
    }

    const identity = requestedCode
      ? { id: `mod_${requestedCode.toLowerCase().slice(0, 44)}`, code: requestedCode }
      : await generateUniqueModuleIdentity(name);

    const [[orderRow]] = await query('SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM system_modules');
    const nextOrder = (Number(orderRow?.max_order) || 0) + 1;

    await query(
      `INSERT INTO system_modules (id, code, name, description, category, icon_name, is_system_core, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        identity.id,
        identity.code,
        String(name).trim(),
        description ? String(description).trim() : `Modul ${String(name).trim()} untuk operasional masjid.`,
        category ? String(category).trim() : 'Operasional Masjid',
        icon_name ? String(icon_name).trim() : 'extension_outlined',
        is_system_core ? 1 : 0,
        nextOrder,
      ]
    );

    const [created] = await query('SELECT * FROM system_modules WHERE id = ?', [identity.id]);
    return successResponse(res, created[0], 'Modul baru berhasil ditambahkan ke katalog sistem.', 201);
  } catch (err) {
    console.error('[MODULE/CREATE]', err);
    return errorResponse(res, 'Gagal menambahkan modul baru.', 500);
  }
}

/** GET /api/modules/requests — Daftar permohonan tambahan modul */
async function getModuleRequests(req, res) {
  try {
    const { status } = req.query;
    const params = [];
    let where = 'WHERE 1=1';

    const userMosqueId = req.user.mosque_id || req.user.mosqueId;

    if (req.user.role === 'ADMIN_MASJID') {
      where += ' AND r.mosque_id = ?';
      params.push(userMosqueId);
    }
    if (status && ['PENDING', 'APPROVED', 'REJECTED'].includes(String(status).toUpperCase())) {
      where += ' AND r.status = ?';
      params.push(String(status).toUpperCase());
    }

    const [rows] = await query(
      `SELECT r.*, m.name AS mosque_name, m.city AS mosque_city
       FROM mosque_module_requests r
       JOIN mosques m ON m.id = r.mosque_id
       ${where}
       ORDER BY CASE WHEN r.status = 'PENDING' THEN 0 ELSE 1 END, r.created_at DESC`,
      params
    );

    const pendingCount = rows.filter((r) => r.status === 'PENDING').length;
    return successResponse(res, { items: rows, pending_count: pendingCount });
  } catch (err) {
    console.error('[MODULE/GET_REQUESTS]', err);
    return errorResponse(res, 'Gagal mengambil daftar permintaan modul.', 500);
  }
}

/** POST /api/modules/requests — Admin Masjid mengajukan permintaan tambahan modul tertulis */
async function createModuleRequest(req, res) {
  try {
    const { module_name, category, description, mosque_id } = req.body;
    const userMosqueId = req.user.mosque_id || req.user.mosqueId;
    const targetMosqueId = req.user.role === 'ADMIN_MASJID' ? userMosqueId : (mosque_id || userMosqueId);

    if (!targetMosqueId) {
      return errorResponse(res, 'Identitas masjid pengaju tidak valid.', 400);
    }
    if (!module_name || String(module_name).trim().length < 3) {
      return errorResponse(res, 'Nama usulan modul wajib diisi minimal 3 karakter.', 400);
    }
    if (!description || String(description).trim().length < 10) {
      return errorResponse(res, 'Penjelasan kebutuhan modul wajib diisi minimal 10 karakter.', 400);
    }

    const id = uuidv4();
    const trimmedName = String(module_name).trim();
    const trimmedCategory = category ? String(category).trim() : 'Operasional Masjid';
    const trimmedDescription = String(description).trim();

    await query(
      `INSERT INTO mosque_module_requests
       (id, mosque_id, requested_by, requested_by_name, module_name, category, description, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
      [
        id,
        targetMosqueId,
        req.user.id,
        req.user.name || 'Admin Masjid',
        trimmedName,
        trimmedCategory,
        trimmedDescription,
      ]
    );

    // Kirim notifikasi in-app ke semua Admin Platform aktif
    try {
      const [mosqueRows] = await query('SELECT name FROM mosques WHERE id = ? LIMIT 1', [targetMosqueId]);
      const mosqueName = mosqueRows[0]?.name || 'Masjid Terdaftar';
      const [platformAdmins] = await query(
        `SELECT id FROM users WHERE role = 'ADMIN_PLATFORM' AND is_active = 1 AND deleted_at IS NULL`
      );
      for (const admin of platformAdmins) {
        await query(
          `INSERT INTO notifications (user_id, mosque_id, type, title, message, ref_id)
           VALUES (?, ?, 'general', ?, ?, ?)`,
          [
            admin.id,
            targetMosqueId,
            `Permintaan Tambahan Modul: ${trimmedName}`,
            `${mosqueName} mengajukan kebutuhan modul "${trimmedName}" (${trimmedCategory}): ${trimmedDescription}`,
            id,
          ]
        );
      }
    } catch (notifErr) {
      console.warn('[MODULE/REQ_NOTIF_WARN]', notifErr.message);
    }

    const [createdRows] = await query(
      `SELECT r.*, m.name AS mosque_name, m.city AS mosque_city
       FROM mosque_module_requests r
       JOIN mosques m ON m.id = r.mosque_id
       WHERE r.id = ?`,
      [id]
    );

    return successResponse(
      res,
      createdRows[0],
      'Permohonan tambahan modul berhasil dikirim ke Admin Platform.',
      201
    );
  } catch (err) {
    console.error('[MODULE/CREATE_REQUEST]', err);
    return errorResponse(res, 'Gagal mengirim permohonan tambahan modul.', 500);
  }
}

/** POST /api/modules/requests/:requestId/review — Admin Platform meninjau permintaan modul */
async function reviewModuleRequest(req, res) {
  try {
    const { requestId } = req.params;
    const rawDecision = req.body.action || req.body.status;
    const { module_name, module_code, category, description, admin_note } = req.body;

    const normalizedDecision = String(rawDecision || '').toUpperCase();
    const isApprove = normalizedDecision === 'APPROVE' || normalizedDecision === 'APPROVED';
    const isReject = normalizedDecision === 'REJECT' || normalizedDecision === 'REJECTED';

    if (!isApprove && !isReject) {
      return errorResponse(res, 'Keputusan peninjauan harus berupa APPROVE atau REJECT.', 400);
    }

    const [rows] = await query(
      `SELECT r.*, m.name AS mosque_name
       FROM mosque_module_requests r
       JOIN mosques m ON m.id = r.mosque_id
       WHERE r.id = ? LIMIT 1`,
      [requestId]
    );
    if (!rows.length) {
      return errorResponse(res, 'Permohonan modul tidak ditemukan.', 404);
    }

    const requestRow = rows[0];
    if (requestRow.status !== 'PENDING') {
      return errorResponse(res, 'Permohonan modul ini sudah ditinjau sebelumnya.', 400);
    }

    let createdModule = null;
    if (isApprove) {
      const finalName = (module_name && String(module_name).trim()) || requestRow.module_name;
      const finalCategory = (category && String(category).trim()) || requestRow.category || 'Operasional Masjid';
      const finalDescription = (description && String(description).trim()) || requestRow.description;
      const identity = await generateUniqueModuleIdentity(module_code || finalName);
      const [[orderRow]] = await query('SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM system_modules');
      const nextOrder = (Number(orderRow?.max_order) || 0) + 1;

      await query(
        `INSERT INTO system_modules (id, code, name, description, category, icon_name, is_system_core, sort_order)
         VALUES (?, ?, ?, ?, ?, 'extension_outlined', 0, ?)`,
        [identity.id, identity.code, finalName, finalDescription, finalCategory, nextOrder]
      );

      await query(
        `INSERT INTO mosque_module_configs (mosque_id, module_id, is_enabled, updated_by)
         VALUES (?, ?, 1, ?)
         ON DUPLICATE KEY UPDATE is_enabled = 1, updated_by = VALUES(updated_by)`,
        [requestRow.mosque_id, identity.id, req.user.name || 'Admin Platform']
      );

      await query(
        `UPDATE mosque_module_requests
         SET status = 'APPROVED',
             created_module_id = ?,
             admin_note = ?,
             reviewed_by = ?,
             reviewed_at = NOW()
         WHERE id = ?`,
        [identity.id, admin_note ? String(admin_note).trim() : null, req.user.name || 'Admin Platform', requestId]
      );

      const [modRows] = await query('SELECT * FROM system_modules WHERE id = ?', [identity.id]);
      createdModule = modRows[0] || null;
    } else {
      await query(
        `UPDATE mosque_module_requests
         SET status = 'REJECTED',
             admin_note = ?,
             reviewed_by = ?,
             reviewed_at = NOW()
         WHERE id = ?`,
        [
          admin_note ? String(admin_note).trim() : 'Permohonan belum dapat disetujui saat ini.',
          req.user.name || 'Admin Platform',
          requestId,
        ]
      );
    }

    // Kirim notifikasi hasil review ke Admin Masjid terkait
    try {
      const [mosqueAdmins] = await query(
        `SELECT id FROM users WHERE mosque_id = ? AND role = 'ADMIN_MASJID' AND is_active = 1 AND deleted_at IS NULL`,
        [requestRow.mosque_id]
      );
      const title = isApprove
        ? `Permohonan Modul Disetujui: ${requestRow.module_name}`
        : `Permohonan Modul Ditolak: ${requestRow.module_name}`;
      const message = isApprove
        ? `Admin Platform telah menyetujui dan membuatkan modul "${requestRow.module_name}". Modul kini tersedia pada Konfigurasi Modul masjid Anda.`
        : `Permohonan modul "${requestRow.module_name}" belum disetujui. Catatan: ${admin_note || '-'}`;

      for (const admin of mosqueAdmins) {
        await query(
          `INSERT INTO notifications (user_id, mosque_id, type, title, message, ref_id)
           VALUES (?, ?, 'general', ?, ?, ?)`,
          [admin.id, requestRow.mosque_id, title, message, requestId]
        );
      }
    } catch (notifErr) {
      console.warn('[MODULE/REVIEW_NOTIF_WARN]', notifErr.message);
    }

    const [updatedRows] = await query(
      `SELECT r.*, m.name AS mosque_name, m.city AS mosque_city
       FROM mosque_module_requests r
       JOIN mosques m ON m.id = r.mosque_id
       WHERE r.id = ?`,
      [requestId]
    );

    return successResponse(
      res,
      { request: updatedRows[0], created_module: createdModule },
      isApprove
        ? 'Permohonan disetujui, modul baru berhasil dibuat dan diaktifkan untuk masjid pemohon.'
        : 'Permohonan modul berhasil ditolak.'
    );
  } catch (err) {
    console.error('[MODULE/REVIEW_REQUEST]', err);
    return errorResponse(res, 'Gagal memproses peninjauan permohonan modul.', 500);
  }
}

/** GET /api/modules/:moduleId */
async function getModuleById(req, res) {
  try {
    const [rows] = await query('SELECT * FROM system_modules WHERE id = ?', [req.params.moduleId]);
    if (!rows.length) return errorResponse(res, 'Modul tidak ditemukan.', 404);
    return successResponse(res, rows[0]);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil modul.', 500);
  }
}

module.exports = {
  getAllModules,
  createSystemModule,
  getModuleRequests,
  createModuleRequest,
  reviewModuleRequest,
  getModuleById,
};
