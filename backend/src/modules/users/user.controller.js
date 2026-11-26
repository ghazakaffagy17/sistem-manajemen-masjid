const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { query, transaction } = require('../../database/db');
const { successResponse, errorResponse, paginatedResponse } = require('../../utils/response');
const config = require('../../config');

/** GET /api/users */
async function getAllUsers(req, res) {
  try {
    const { role, search = '', page = 1, limit = 20 } = req.query;
    const params = [];
    let where = 'WHERE u.deleted_at IS NULL';
    const offset = (parseInt(page) - 1) * parseInt(limit);

    if (role) { where += ' AND u.role = ?'; params.push(role); }
    if (search) { where += ' AND (u.name LIKE ? OR u.email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

    const [rows] = await query(
      `SELECT u.id, u.name, u.email, u.role, u.mosque_id, u.phone, u.membership_number,
              u.is_active, u.last_login, u.created_at, m.name AS mosque_name
       FROM users u
       LEFT JOIN mosques m ON m.id = u.mosque_id
       ${where} ORDER BY u.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const [[{ total }]] = await query(`SELECT COUNT(*) AS total FROM users u ${where}`, params);
    return paginatedResponse(res, rows, total, parseInt(page), parseInt(limit));
  } catch (err) {
    console.error('[USER/GET_ALL]', err);
    return errorResponse(res, 'Gagal mengambil data pengguna.', 500);
  }
}

/** GET /api/users/:userId */
async function getUserById(req, res) {
  try {
    const [rows] = await query(
      `SELECT u.id, u.name, u.email, u.role, u.mosque_id, u.phone, u.membership_number, u.is_active, u.last_login,
              m.name AS mosque_name
       FROM users u LEFT JOIN mosques m ON m.id = u.mosque_id
       WHERE u.id = ? AND u.deleted_at IS NULL`,
      [req.params.userId]
    );
    if (!rows.length) return errorResponse(res, 'Pengguna tidak ditemukan.', 404);
    return successResponse(res, rows[0]);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil data pengguna.', 500);
  }
}

/** POST /api/users */
async function createUser(req, res) {
  try {
    const { name, email, password, role, mosque_id, phone } = req.body;
    const cleanEmail = email.trim().toLowerCase();
    const normalizedRole = role === 'JAMAAH' ? 'JEMAAH' : role;

    const [existing] = await query('SELECT id FROM users WHERE email = ? AND deleted_at IS NULL', [cleanEmail]);
    if (existing.length) return errorResponse(res, 'Email sudah terdaftar.', 409);

    const passwordHash = await bcrypt.hash(password || 'Demo@12345', config.bcrypt.rounds);
    const id = uuidv4();
    const memberNumber = normalizedRole === 'JEMAAH'
      ? `JM-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`
      : null;

    await query(
      `INSERT INTO users (id,name,email,password_hash,role,mosque_id,phone,membership_number,is_active)
       VALUES (?,?,?,?,?,?,?,?,1)`,
      [id, name.trim(), cleanEmail, passwordHash, normalizedRole, mosque_id || null, phone || '', memberNumber]
    );

    return successResponse(res, {
      id,
      name: name.trim(),
      email: cleanEmail,
      role: normalizedRole,
      mosque_id: mosque_id || null,
      membership_number: memberNumber,
    }, 'Pengguna berhasil ditambahkan.', 201);
  } catch (err) {
    console.error('[USER/CREATE]', err);
    return errorResponse(res, 'Gagal menambahkan pengguna.', 500);
  }
}

/** PUT /api/users/:userId */
async function updateUser(req, res) {
  try {
    const { userId } = req.params;
    const { name, phone, is_active, mosque_id, password } = req.body;
    const updates = [], values = [];

    if (name !== undefined) { updates.push('name = ?'); values.push(name.trim()); }
    if (phone !== undefined) { updates.push('phone = ?'); values.push(phone); }
    if (is_active !== undefined) { updates.push('is_active = ?'); values.push(is_active ? 1 : 0); }
    if (mosque_id !== undefined) { updates.push('mosque_id = ?'); values.push(mosque_id || null); }
    if (password) {
      const hash = await bcrypt.hash(password, config.bcrypt.rounds);
      updates.push('password_hash = ?'); values.push(hash);
    }

    if (!updates.length) return errorResponse(res, 'Tidak ada data yang diubah.', 400);
    values.push(userId);
    await query(`UPDATE users SET ${updates.join(', ')} WHERE id = ? AND deleted_at IS NULL`, values);

    return successResponse(res, null, 'Data pengguna berhasil diperbarui.');
  } catch (err) {
    return errorResponse(res, 'Gagal memperbarui pengguna.', 500);
  }
}

/** DELETE /api/users/:userId — Soft delete pengguna (TIDAK menghapus data masjid) */
async function deleteUser(req, res) {
  try {
    const { userId } = req.params;

    // Ambil info pengguna terlebih dahulu
    const [existing] = await query(
      'SELECT id, role, mosque_id FROM users WHERE id = ? AND deleted_at IS NULL',
      [userId]
    );

    if (!existing.length) {
      return errorResponse(res, 'Pengguna tidak ditemukan atau sudah dihapus.', 404);
    }

    // Nonaktifkan akun pengguna dan append UUID ke email agar email lama bisa didaftarkan ulang
    // CATATAN PENTING: Operasi ini HANYA mengubah tabel users.
    // Data masjid di tabel mosques TETAP UTUH dan TIDAK IKUT TERHAPUS.
    const [result] = await query(
      `UPDATE users 
       SET deleted_at = NOW(), 
           is_active = 0, 
           email = CONCAT(LEFT(email, 100), '.del.', UUID()) 
       WHERE id = ? AND deleted_at IS NULL`,
      [userId]
    );

    if (!result.affectedRows) return errorResponse(res, 'Pengguna tidak ditemukan.', 404);
    return successResponse(res, null, 'Pengguna berhasil dihapus. Data masjid tetap tersimpan.');
  } catch (err) {
    console.error('[USER/DELETE]', err);
    return errorResponse(res, 'Gagal menghapus pengguna.', 500);
  }
}

/** GET /api/users/login-history — Riwayat login (Admin Platform) */
async function getLoginHistory(req, res) {
  try {
    const { page = 1, limit = 50 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [rows] = await query(
      `SELECT lh.*, u.name, u.email, u.role
       FROM login_histories lh
       JOIN users u ON u.id = lh.user_id
       ORDER BY lh.created_at DESC
       LIMIT ? OFFSET ?`,
      [parseInt(limit), offset]
    );
    const [[{ total }]] = await query('SELECT COUNT(*) AS total FROM login_histories');
    return paginatedResponse(res, rows, total, parseInt(page), parseInt(limit));
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil riwayat login.', 500);
  }
}

/** GET /api/users/access-requests — Daftar permohonan akses pengurus masjid */
async function getAccessRequests(req, res) {
  try {
    const [rows] = await query(
      `SELECT r.id, r.mosque_id, m.name AS mosque_name, m.city AS mosque_city,
              r.applicant_name, r.applicant_email, r.applicant_phone,
              r.position, r.notes, r.status, r.reviewed_by, r.reviewed_at,
              r.reject_reason, r.created_at
       FROM mosque_access_requests r
       JOIN mosques m ON m.id = r.mosque_id
       WHERE m.deleted_at IS NULL
       ORDER BY FIELD(r.status, 'PENDING', 'APPROVED', 'REJECTED'), r.created_at DESC`
    );
    return successResponse(res, rows);
  } catch (err) {
    console.error('[USER/ACCESS_REQUESTS]', err);
    return errorResponse(res, 'Gagal mengambil daftar permohonan akses.', 500);
  }
}

/** POST /api/users/access-requests/:requestId/approve — Setujui permohonan akses menjadi Admin Masjid */
async function approveAccessRequest(req, res) {
  try {
    const { requestId } = req.params;
    const [rows] = await query(
      `SELECT r.*, m.name AS mosque_name, m.is_active AS mosque_active, m.deleted_at AS mosque_deleted
       FROM mosque_access_requests r
       JOIN mosques m ON m.id = r.mosque_id
       WHERE r.id = ?`,
      [requestId]
    );
    if (!rows.length) {
      return errorResponse(res, 'Permohonan akses tidak ditemukan.', 404);
    }

    const reqRow = rows[0];
    if (reqRow.status !== 'PENDING') {
      return errorResponse(res, 'Permohonan akses ini sudah diproses sebelumnya.', 409);
    }
    if (reqRow.mosque_deleted !== null || reqRow.mosque_active === 0) {
      return errorResponse(res, 'Masjid tujuan sudah tidak aktif atau dihapus.', 400);
    }

    const [dupUsers] = await query(
      'SELECT id FROM users WHERE email = ? AND deleted_at IS NULL',
      [reqRow.applicant_email]
    );
    if (dupUsers.length) {
      return errorResponse(res, 'Email pemohon sudah terdaftar sebagai akun aktif.', 409);
    }

    const newUserId = uuidv4();
    await transaction(async (conn) => {
      await conn.execute(
        `INSERT INTO users (id, name, email, password_hash, role, mosque_id, phone, is_active)
         VALUES (?, ?, ?, ?, 'ADMIN_MASJID', ?, ?, 1)`,
        [
          newUserId,
          reqRow.applicant_name,
          reqRow.applicant_email,
          reqRow.password_hash,
          reqRow.mosque_id,
          reqRow.applicant_phone,
        ]
      );

      await conn.execute(
        "UPDATE mosque_access_requests SET status = 'APPROVED', reviewed_by = ?, reviewed_at = NOW() WHERE id = ?",
        [req.user?.name || 'Admin Platform', requestId]
      );
    });

    return successResponse(
      res,
      {
        request_id: requestId,
        user_id: newUserId,
        email: reqRow.applicant_email,
        mosque_id: reqRow.mosque_id,
        mosque_name: reqRow.mosque_name,
      },
      'Permohonan akses disetujui. Pemohon kini dapat langsung masuk sebagai Admin Masjid.'
    );
  } catch (err) {
    console.error('[USER/APPROVE_ACCESS]', err);
    return errorResponse(res, 'Gagal menyetujui permohonan akses.', 500);
  }
}

/** POST /api/users/access-requests/:requestId/reject — Tolak permohonan akses pengurus masjid */
async function rejectAccessRequest(req, res) {
  try {
    const { requestId } = req.params;
    const reason = req.body && req.body.reason ? String(req.body.reason).trim() : null;

    const [result] = await query(
      "UPDATE mosque_access_requests SET status = 'REJECTED', reviewed_by = ?, reviewed_at = NOW(), reject_reason = ? WHERE id = ? AND status = 'PENDING'",
      [req.user?.name || 'Admin Platform', reason, requestId]
    );

    if (!result.affectedRows) {
      return errorResponse(res, 'Permohonan akses tidak ditemukan atau sudah diproses.', 404);
    }

    return successResponse(res, null, 'Permohonan akses telah ditolak.');
  } catch (err) {
    console.error('[USER/REJECT_ACCESS]', err);
    return errorResponse(res, 'Gagal menolak permohonan akses.', 500);
  }
}

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getLoginHistory,
  getAccessRequests,
  approveAccessRequest,
  rejectAccessRequest,
};

