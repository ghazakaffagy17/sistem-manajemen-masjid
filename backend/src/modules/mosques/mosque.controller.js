const { v4: uuidv4 } = require('uuid');
const { query, transaction } = require('../../database/db');
const { successResponse, errorResponse, paginatedResponse } = require('../../utils/response');
const { resolveIndonesiaTimezone } = require('../../utils/indonesia-locations');

const MOSQUE_ALIASES = {
  'msq_01': 'seed-mosque-alfalah-0001',
  'msq_02': 'seed-mosque-ululalbab-02',
  'msq_03': 'seed-mosque-darulhuda-03',
};

/** GET /api/mosques — Semua masjid (Admin Platform) */
async function getAllMosques(req, res) {
  try {
    const { search = '', is_active, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const params = [];
    let where = 'WHERE m.deleted_at IS NULL AND m.is_verified = 1';

    if (search) { where += ' AND m.name LIKE ?'; params.push(`%${search}%`); }
    if (is_active !== undefined) { where += ' AND m.is_active = ?'; params.push(is_active === 'true' ? 1 : 0); }

    const [rows] = await query(
      `SELECT m.*, 
              COUNT(DISTINCT mf.id) AS follower_count,
              COUNT(DISTINCT CASE WHEN u.role = 'ADMIN_MASJID' AND u.deleted_at IS NULL AND u.is_active = 1 THEN u.id END) AS active_takmir_count
       FROM mosques m
       LEFT JOIN mosque_follows mf ON mf.mosque_id = m.id
       LEFT JOIN users u ON u.mosque_id = m.id
       ${where}
       GROUP BY m.id
       ORDER BY m.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await query(
      `SELECT COUNT(*) AS total FROM mosques m ${where}`,
      params
    );

    return paginatedResponse(res, rows, total, parseInt(page), parseInt(limit));
  } catch (err) {
    console.error('[MOSQUE/GET_ALL]', err);
    return errorResponse(res, 'Gagal mengambil data masjid.', 500);
  }
}

/** GET /api/mosques/:mosqueId */
async function getMosqueById(req, res) {
  try {
    let mosqueId = req.params.mosqueId;
    if (MOSQUE_ALIASES[mosqueId]) mosqueId = MOSQUE_ALIASES[mosqueId];

    const [rows] = await query(
      `SELECT m.*, COUNT(DISTINCT mf.id) AS follower_count
       FROM mosques m
       LEFT JOIN mosque_follows mf ON mf.mosque_id = m.id
       WHERE m.id = ? AND m.deleted_at IS NULL
       GROUP BY m.id`,
      [mosqueId]
    );
    if (!rows.length) return errorResponse(res, 'Masjid tidak ditemukan.', 404);
    return successResponse(res, rows[0]);
  } catch (err) {
    console.error('[MOSQUE/GET_BY_ID]', err);
    return errorResponse(res, 'Gagal mengambil data masjid.', 500);
  }
}

/** POST /api/mosques — Tambah masjid baru (Admin Platform) */
async function createMosque(req, res) {
  try {
    const {
      name, type, address, city, district, province, postal_code, phone, email,
      website, google_maps_url, latitude, longitude, timezone,
      founded_year, takmir_leader, bank_account, bank_name, qris_image, zakat_qris_image, description,
    } = req.body;

    const parsedLat = latitude !== undefined && latitude !== null && latitude !== '' ? Number(latitude) : null;
    const parsedLng = longitude !== undefined && longitude !== null && longitude !== '' ? Number(longitude) : null;
    const hasCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng);
    const resolvedTz = resolveIndonesiaTimezone({
      latitude: hasCoords ? parsedLat : null,
      longitude: hasCoords ? parsedLng : null,
      province,
      explicitTimezone: timezone || null,
    });

    const id = uuidv4();
    await query(
      `INSERT INTO mosques (id,name,type,address,city,district,province,postal_code,phone,email,website,google_maps_url,latitude,longitude,timezone,founded_year,takmir_leader,bank_account,bank_name,qris_image,zakat_qris_image,description,is_active,is_verified)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,1)`,
      [
        id, name, type || 'Masjid Umum', address, city, district || null, province,
        postal_code || '', phone || '', email || '', website || '',
        google_maps_url || null,
        hasCoords ? Number(parsedLat.toFixed(7)) : null,
        hasCoords ? Number(parsedLng.toFixed(7)) : null,
        resolvedTz.iana,
        founded_year || new Date().getFullYear(), takmir_leader || '', bank_account || '', bank_name || 'BSI', qris_image || null, zakat_qris_image || null, description || '',
      ]
    );

    // Aktifkan modul inti secara otomatis
    const [coreModules] = await query('SELECT id FROM system_modules WHERE is_system_core = 1');
    for (const mod of coreModules) {
      await query('INSERT IGNORE INTO mosque_module_configs (mosque_id,module_id,is_enabled,updated_by) VALUES (?,?,1,?)',
        [id, mod.id, req.user.name]);
    }

    const [created] = await query('SELECT * FROM mosques WHERE id = ?', [id]);
    return successResponse(res, created[0], 'Masjid berhasil ditambahkan.', 201);
  } catch (err) {
    console.error('[MOSQUE/CREATE]', err);
    return errorResponse(res, 'Gagal menambahkan masjid.', 500);
  }
}

/** PUT /api/mosques/:mosqueId — Update masjid */
async function updateMosque(req, res) {
  try {
    let mosqueId = req.params.mosqueId;
    if (MOSQUE_ALIASES[mosqueId]) mosqueId = MOSQUE_ALIASES[mosqueId];

    const [existingRows] = await query('SELECT * FROM mosques WHERE id = ? AND deleted_at IS NULL', [mosqueId]);
    if (!existingRows.length) return errorResponse(res, 'Masjid tidak ditemukan.', 404);
    const current = existingRows[0];

    const fields = [
      'name', 'type', 'address', 'city', 'district', 'province', 'postal_code', 'phone', 'email',
      'website', 'google_maps_url', 'latitude', 'longitude', 'timezone',
      'founded_year', 'takmir_leader', 'bank_account', 'bank_name', 'qris_image', 'zakat_qris_image',
      'description', 'is_active', 'is_verified',
    ];
    const updates = [];
    const values = [];

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        let val = req.body[field];
        if (field === 'latitude' || field === 'longitude') {
          if (val === null || val === '') {
            val = null;
          } else {
            const num = Number(val);
            if (!Number.isFinite(num)) {
              return errorResponse(res, `Nilai ${field} tidak valid.`, 400);
            }
            val = Number(num.toFixed(7));
          }
        }
        updates.push(`${field} = ?`);
        values.push(val);
      }
    }

    if (!updates.length) return errorResponse(res, 'Tidak ada data yang diubah.', 400);

    // Sinkronkan zona waktu otomatis jika koordinat atau provinsi berubah dan timezone tidak dipaksa khusus
    const hasGeoChange =
      req.body.latitude !== undefined ||
      req.body.longitude !== undefined ||
      req.body.province !== undefined;
    if (hasGeoChange) {
      const nextLat = req.body.latitude !== undefined ? req.body.latitude : current.latitude;
      const nextLng = req.body.longitude !== undefined ? req.body.longitude : current.longitude;
      const nextProvince = req.body.province !== undefined ? req.body.province : current.province;
      const computedTz = resolveIndonesiaTimezone({
        latitude: nextLat,
        longitude: nextLng,
        province: nextProvince,
        explicitTimezone: req.body.timezone !== undefined ? req.body.timezone : current.timezone,
      });
      const tzIdx = updates.findIndex((u) => u.startsWith('timezone ='));
      if (tzIdx >= 0) {
        values[tzIdx] = computedTz.iana;
      } else {
        updates.push('timezone = ?');
        values.push(computedTz.iana);
      }
    }

    values.push(mosqueId);
    await query(`UPDATE mosques SET ${updates.join(', ')} WHERE id = ? AND deleted_at IS NULL`, values);

    const [updated] = await query('SELECT * FROM mosques WHERE id = ?', [mosqueId]);
    if (!updated.length) return errorResponse(res, 'Masjid tidak ditemukan.', 404);

    return successResponse(res, updated[0], 'Data masjid berhasil diperbarui.');
  } catch (err) {
    console.error('[MOSQUE/UPDATE]', err);
    return errorResponse(res, 'Gagal memperbarui data masjid.', 500);
  }
}

/** DELETE /api/mosques/:mosqueId — Soft delete masjid & cascade nonaktifkan akun terkait */
async function deleteMosque(req, res) {
  try {
    let mosqueId = req.params.mosqueId;
    if (MOSQUE_ALIASES[mosqueId]) mosqueId = MOSQUE_ALIASES[mosqueId];

    const [result] = await query(
      'UPDATE mosques SET deleted_at = NOW(), is_active = 0 WHERE id = ? AND deleted_at IS NULL',
      [mosqueId]
    );
    if (result.affectedRows === 0) return errorResponse(res, 'Masjid tidak ditemukan atau sudah dihapus.', 404);

    // Nonaktifkan dan hapus akun pengelola (Admin Masjid) yang terhubung dengan masjid ini.
    // Tambahkan UUID unik pada email akun yang dihapus agar email asli dapat didaftarkan kembali tanpa bentrok UNIQUE constraint.
    await query(
      `UPDATE users 
       SET deleted_at = NOW(), 
           is_active = 0, 
           email = CONCAT(LEFT(email, 100), '.del.', UUID()) 
       WHERE mosque_id = ? AND deleted_at IS NULL`,
      [mosqueId]
    );

    // Soft delete seluruh data operasional masjid terkait
    await query('UPDATE activities SET deleted_at = NOW() WHERE mosque_id = ? AND deleted_at IS NULL', [mosqueId]);
    await query('UPDATE finances SET deleted_at = NOW() WHERE mosque_id = ? AND deleted_at IS NULL', [mosqueId]);
    await query('UPDATE announcements SET deleted_at = NOW() WHERE mosque_id = ? AND deleted_at IS NULL', [mosqueId]);
    await query('UPDATE prayer_schedules SET deleted_at = NOW() WHERE mosque_id = ? AND deleted_at IS NULL', [mosqueId]);
    await query('UPDATE study_sessions SET deleted_at = NOW() WHERE mosque_id = ? AND deleted_at IS NULL', [mosqueId]);

    return successResponse(res, null, 'Masjid dan seluruh akun pengelola terkait berhasil dihapus.');
  } catch (err) {
    console.error('[MOSQUE/DELETE]', err);
    return errorResponse(res, 'Gagal menghapus data masjid.', 500);
  }
}

/** GET /api/mosques/:mosqueId/modules */
async function getMosqueModules(req, res) {
  try {
    const { mosqueId } = req.params;
    const [rows] = await query(
      `SELECT sm.*, COALESCE(mmc.is_enabled, 0) AS is_enabled, mmc.updated_at, mmc.updated_by
       FROM system_modules sm
       LEFT JOIN mosque_module_configs mmc ON mmc.module_id = sm.id AND mmc.mosque_id = ?
       WHERE sm.id != 'mod_study' AND sm.code != 'STUDY'
       ORDER BY sm.sort_order`,
      [mosqueId]
    );
    return successResponse(res, rows);
  } catch (err) {
    console.error('[MOSQUE/GET_MODULES]', err);
    return errorResponse(res, 'Gagal mengambil konfigurasi modul.', 500);
  }
}

/** PUT /api/mosques/:mosqueId/modules/:moduleId */
async function updateMosqueModule(req, res) {
  try {
    const { mosqueId, moduleId } = req.params;
    const { is_enabled } = req.body;

    await query(
      `INSERT INTO mosque_module_configs (mosque_id,module_id,is_enabled,updated_by) VALUES (?,?,?,?)
       ON DUPLICATE KEY UPDATE is_enabled = ?, updated_by = ?, updated_at = NOW()`,
      [mosqueId, moduleId, is_enabled ? 1 : 0, req.user.name, is_enabled ? 1 : 0, req.user.name]
    );

    return successResponse(res, { mosque_id: mosqueId, module_id: moduleId, is_enabled: Boolean(is_enabled) },
      `Modul berhasil ${is_enabled ? 'diaktifkan' : 'dinonaktifkan'}.`);
  } catch (err) {
    console.error('[MOSQUE/UPDATE_MODULE]', err);
    return errorResponse(res, 'Gagal mengubah konfigurasi modul.', 500);
  }
}

/** GET /api/mosques/registration-requests — Daftar permohonan pendaftaran masjid baru (Admin Platform) */
async function getRegistrationRequests(req, res) {
  try {
    const [rows] = await query(
      `SELECT id, mosque_name, mosque_type, address, city, district, province,
              postal_code, contact_phone, contact_email, google_maps_url,
              latitude, longitude, timezone, admin_name,
              admin_phone, admin_email, status, reviewed_by, reviewed_at,
              reject_reason, created_mosque_id, created_admin_id, created_at
       FROM mosque_registration_requests
       ORDER BY FIELD(status, 'PENDING', 'APPROVED', 'REJECTED'), created_at DESC`
    );
    return successResponse(res, rows);
  } catch (err) {
    console.error('[MOSQUE/REGISTRATION_REQUESTS]', err);
    return errorResponse(res, 'Gagal mengambil daftar permohonan pendaftaran masjid.', 500);
  }
}

/** POST /api/mosques/registration-requests/:requestId/approve — Setujui pendaftaran masjid baru */
async function approveRegistrationRequest(req, res) {
  try {
    const { requestId } = req.params;
    const [rows] = await query(
      'SELECT * FROM mosque_registration_requests WHERE id = ?',
      [requestId]
    );
    if (!rows.length) {
      return errorResponse(res, 'Permohonan pendaftaran masjid tidak ditemukan.', 404);
    }

    const regRow = rows[0];
    if (regRow.status !== 'PENDING') {
      return errorResponse(res, 'Permohonan pendaftaran masjid ini sudah diproses sebelumnya.', 409);
    }

    const cleanEmail = regRow.admin_email.trim().toLowerCase();
    const [dupUsers] = await query(
      'SELECT id FROM users WHERE email = ? AND deleted_at IS NULL',
      [cleanEmail]
    );
    if (dupUsers.length) {
      return errorResponse(res, 'Email admin takmir sudah terdaftar sebagai akun aktif.', 409);
    }

    const mosqueId = uuidv4();
    const adminId = uuidv4();

    await transaction(async (conn) => {
      const resolvedTz = resolveIndonesiaTimezone({
        latitude: regRow.latitude,
        longitude: regRow.longitude,
        province: regRow.province,
        explicitTimezone: regRow.timezone,
      });

      // 1. Buat masjid aktif & terverifikasi
      await conn.execute(
        `INSERT INTO mosques (id, name, type, address, city, district, province, postal_code, phone, email, google_maps_url, latitude, longitude, timezone, takmir_leader, description, is_active, is_verified)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)`,
        [
          mosqueId,
          regRow.mosque_name.trim(),
          regRow.mosque_type || 'Masjid Umum',
          regRow.address.trim(),
          regRow.city.trim(),
          regRow.district || null,
          regRow.province.trim(),
          regRow.postal_code || null,
          regRow.contact_phone || null,
          regRow.contact_email || null,
          regRow.google_maps_url || null,
          regRow.latitude !== null && regRow.latitude !== undefined ? regRow.latitude : null,
          regRow.longitude !== null && regRow.longitude !== undefined ? regRow.longitude : null,
          resolvedTz.iana,
          regRow.admin_name.trim(),
          `Masjid ${regRow.mosque_name} terdaftar melalui formulir pendaftaran dan telah diverifikasi oleh Admin Platform.`
        ]
      );

      // 2. Bersihkan email bentrok jika pernah ada akun ter-soft-delete, lalu buat akun admin masjid aktif
      await conn.execute(
        "UPDATE users SET email = CONCAT(LEFT(email, 100), '.del.', UUID()) WHERE email = ? AND deleted_at IS NOT NULL",
        [cleanEmail]
      );
      await conn.execute(
        `INSERT INTO users (id, name, email, password_hash, role, mosque_id, phone, is_active)
         VALUES (?, ?, ?, ?, 'ADMIN_MASJID', ?, ?, 1)`,
        [
          adminId,
          regRow.admin_name.trim(),
          cleanEmail,
          regRow.admin_password_hash,
          mosqueId,
          regRow.admin_phone ? regRow.admin_phone.trim() : null
        ]
      );

      // 3. Aktifkan modul inti secara default
      const [coreModules] = await conn.execute(
        'SELECT id FROM system_modules WHERE is_system_core = 1'
      );
      for (const mod of coreModules) {
        await conn.execute(
          'INSERT IGNORE INTO mosque_module_configs (mosque_id, module_id, is_enabled, updated_by) VALUES (?, ?, 1, ?)',
          [mosqueId, mod.id, req.user?.name || 'Admin Platform']
        );
      }

      // 4. Update status permohonan pendaftaran menjadi APPROVED
      await conn.execute(
        `UPDATE mosque_registration_requests
         SET status = 'APPROVED', reviewed_by = ?, reviewed_at = NOW(),
             created_mosque_id = ?, created_admin_id = ?
         WHERE id = ?`,
        [req.user?.name || 'Admin Platform', mosqueId, adminId, requestId]
      );
    });

    return successResponse(
      res,
      {
        request_id: requestId,
        mosque_id: mosqueId,
        admin_id: adminId,
        mosque_name: regRow.mosque_name,
        admin_email: cleanEmail,
      },
      `Pendaftaran masjid "${regRow.mosque_name}" berhasil disetujui. Akun Admin Masjid kini aktif dan dapat langsung login.`
    );
  } catch (err) {
    console.error('[MOSQUE/APPROVE_REGISTRATION]', err);
    return errorResponse(res, 'Gagal menyetujui pendaftaran masjid.', 500);
  }
}

/** POST /api/mosques/registration-requests/:requestId/reject — Tolak pendaftaran masjid baru */
async function rejectRegistrationRequest(req, res) {
  try {
    const { requestId } = req.params;
    const reason = req.body && req.body.reason ? String(req.body.reason).trim() : null;

    const [result] = await query(
      "UPDATE mosque_registration_requests SET status = 'REJECTED', reviewed_by = ?, reviewed_at = NOW(), reject_reason = ? WHERE id = ? AND status = 'PENDING'",
      [req.user?.name || 'Admin Platform', reason, requestId]
    );

    if (!result.affectedRows) {
      return errorResponse(res, 'Permohonan pendaftaran tidak ditemukan atau sudah diproses.', 404);
    }

    return successResponse(res, null, 'Permohonan pendaftaran masjid telah ditolak.');
  } catch (err) {
    console.error('[MOSQUE/REJECT_REGISTRATION]', err);
    return errorResponse(res, 'Gagal menolak pendaftaran masjid.', 500);
  }
}

module.exports = {
  getAllMosques,
  getMosqueById,
  createMosque,
  updateMosque,
  deleteMosque,
  getMosqueModules,
  updateMosqueModule,
  getRegistrationRequests,
  approveRegistrationRequest,
  rejectRegistrationRequest,
};

