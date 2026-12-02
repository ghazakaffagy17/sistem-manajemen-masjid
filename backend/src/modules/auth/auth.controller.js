const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const config = require('../../config');

const { query } = require('../../database/db');
const { successResponse, errorResponse } = require('../../utils/response');
const { sendOtpEmail } = require('../../services/email.service');
const { resolveIndonesiaTimezone } = require('../../utils/indonesia-locations');

const MOSQUE_ALIASES = {
  'msq_01': 'seed-mosque-alfalah-0001',
  'msq_02': 'seed-mosque-ululalbab-02',
  'msq_03': 'seed-mosque-darulhuda-03',
};

/**
 * POST /api/auth/login
 * Login untuk semua role (Admin Platform, Admin Masjid, Jamaah)
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    // Ambil user berdasarkan email (parameterized — aman dari SQL injection)
    const [users] = await query(
      `SELECT u.*, m.name AS mosque_name, m.deleted_at AS mosque_deleted_at, m.is_active AS mosque_is_active, m.is_verified AS mosque_is_verified 
       FROM users u
       LEFT JOIN mosques m ON m.id = u.mosque_id
       WHERE u.email = ? AND u.deleted_at IS NULL`,
      [email.trim().toLowerCase()]
    );

    if (users.length === 0) {
      const cleanEmail = email.trim().toLowerCase();

      // Cek apakah email sedang dalam antrean pendaftaran masjid baru
      const [pendingMosqueReg] = await query(
        'SELECT mosque_name, status, reject_reason FROM mosque_registration_requests WHERE admin_email = ? ORDER BY created_at DESC LIMIT 1',
        [cleanEmail]
      );
      if (pendingMosqueReg.length > 0) {
        const reg = pendingMosqueReg[0];
        if (reg.status === 'PENDING') {
          return errorResponse(
            res,
            `Pendaftaran masjid "${reg.mosque_name}" sedang menunggu persetujuan Admin Platform. Anda baru dapat login setelah pendaftaran disetujui.`,
            403
          );
        }
        if (reg.status === 'REJECTED') {
          return errorResponse(
            res,
            `Pendaftaran masjid "${reg.mosque_name}" telah ditolak oleh Admin Platform.${reg.reject_reason ? ' Alasan: ' + reg.reject_reason : ''}`,
            403
          );
        }
      }

      // Cek apakah email sedang dalam antrean permohonan akses pengurus
      const [pendingAccessReq] = await query(
        'SELECT r.status, r.reject_reason, m.name AS mosque_name FROM mosque_access_requests r LEFT JOIN mosques m ON m.id = r.mosque_id WHERE r.applicant_email = ? ORDER BY r.created_at DESC LIMIT 1',
        [cleanEmail]
      );
      if (pendingAccessReq.length > 0) {
        const acc = pendingAccessReq[0];
        if (acc.status === 'PENDING') {
          return errorResponse(
            res,
            `Permohonan akses ke masjid "${acc.mosque_name || 'terdaftar'}" sedang menunggu persetujuan Admin Platform.`,
            403
          );
        }
        if (acc.status === 'REJECTED') {
          return errorResponse(
            res,
            `Permohonan akses ke masjid "${acc.mosque_name || 'terdaftar'}" telah ditolak oleh Admin Platform.${acc.reject_reason ? ' Alasan: ' + acc.reject_reason : ''}`,
            403
          );
        }
      }

      return errorResponse(res, 'Email tidak terdaftar dalam sistem.', 401);
    }

    const user = users[0];

    if (!user.is_active) {
      return errorResponse(res, 'Akun Anda telah dinonaktifkan atau data masjid terkait telah dihapus.', 403);
    }

    // Jika Admin Masjid: validasi apakah masjid masih aktif dan belum dihapus
    if (user.role === 'ADMIN_MASJID') {
      if (!user.mosque_id || user.mosque_deleted_at !== null || user.mosque_is_active === 0) {
        return errorResponse(
          res,
          'Data masjid terkait telah dihapus dari sistem. Akun pengelola sudah tidak aktif.',
          403
        );
      }
      if (user.mosque_is_verified === 0) {
        return errorResponse(
          res,
          'Pendaftaran masjid Anda sedang menunggu verifikasi dan persetujuan Admin Platform.',
          403
        );
      }
    }

    // Verifikasi password dengan bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return errorResponse(res, 'Kata sandi tidak valid.', 401);
    }

    // Generate JWT — mosque_id disimpan di token (server-trusted, tidak bisa dimanipulasi client)
    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      mosque_id: user.mosque_id || null,
    };

    const token = jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });

    // Perbarui last_login
    await query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);

    // Catat login history
    try {
      await query(
        'INSERT INTO login_histories (user_id, ip_address, user_agent, success) VALUES (?, ?, ?, 1)',
        [user.id, req.ip, req.headers['user-agent'] || '']
      );
    } catch (_) { /* non-critical */ }

    return successResponse(res, {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        mosque_id: user.mosque_id,
        mosque_name: user.mosque_name,
        phone: user.phone,
        membership_number: user.membership_number,
        is_active: Boolean(user.is_active),
        last_login: user.last_login,
      },
    }, 'Login berhasil.');

  } catch (err) {
    console.error('[AUTH/LOGIN]', err);
    return errorResponse(res, 'Terjadi kesalahan pada server.', 500);
  }
}

/**
 * GET /api/auth/me
 * Mendapatkan data pengguna yang sedang login (validasi token)
 */
async function getMe(req, res) {
  try {
    const [users] = await query(
      `SELECT u.id, u.name, u.email, u.role, u.mosque_id, u.phone, u.membership_number, u.is_active, u.last_login,
              m.name AS mosque_name, m.deleted_at AS mosque_deleted_at, m.is_active AS mosque_is_active
       FROM users u
       LEFT JOIN mosques m ON m.id = u.mosque_id
       WHERE u.id = ? AND u.deleted_at IS NULL`,
      [req.user.id]
    );

    if (users.length === 0) {
      return errorResponse(res, 'Pengguna tidak ditemukan.', 404);
    }

    const user = users[0];

    if (!user.is_active) {
      return errorResponse(res, 'Akun Anda telah dinonaktifkan.', 403);
    }

    if (user.role === 'ADMIN_MASJID') {
      if (!user.mosque_id || user.mosque_deleted_at !== null || user.mosque_is_active === 0) {
        return errorResponse(res, 'Data masjid terkait telah dihapus dari sistem.', 403);
      }
    }
    return successResponse(res, {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      mosque_id: user.mosque_id,
      mosque_name: user.mosque_name,
      phone: user.phone,
      membership_number: user.membership_number,
      is_active: Boolean(user.is_active),
      last_login: user.last_login,
    });

  } catch (err) {
    console.error('[AUTH/ME]', err);
    return errorResponse(res, 'Terjadi kesalahan pada server.', 500);
  }
}

/**
 * POST /api/auth/register
 * Registrasi jamaah baru
 */
async function register(req, res) {
  try {
    const { name, email, password, phone, mosque_id } = req.body;
    const cleanEmail = email.trim().toLowerCase();

    // Periksa apakah email sudah terdaftar (hanya yang aktif/belum dihapus)
    const [existing] = await query('SELECT id FROM users WHERE email = ? AND deleted_at IS NULL', [cleanEmail]);
    if (existing.length > 0) {
      return errorResponse(res, 'Email sudah terdaftar. Silakan login atau gunakan email lain.', 409);
    }

    // Resolusi alias ID masjid
    let targetMosqueId = MOSQUE_ALIASES[mosque_id] || mosque_id;

    // Validasi keberadaan masjid aktif
    let [mosques] = await query('SELECT id, name FROM mosques WHERE id = ? AND deleted_at IS NULL AND is_active = 1', [targetMosqueId]);
    if (mosques.length === 0) {
      // Fallback toleran jika id alias tidak cocok (misal msq_01 dihapus): gunakan masjid aktif yang tersedia
      const [fallbackMosques] = await query(
        'SELECT id, name FROM mosques WHERE deleted_at IS NULL AND is_active = 1 ORDER BY created_at DESC LIMIT 1'
      );
      if (fallbackMosques.length > 0) {
        targetMosqueId = fallbackMosques[0].id;
        mosques = fallbackMosques;
      } else {
        return errorResponse(res, 'Masjid tidak ditemukan atau tidak aktif.', 404);
      }
    }

    const passwordHash = await bcrypt.hash(password, config.bcrypt.rounds);
    const userId = uuidv4();
    const memberNumber = `JM-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    await query(
      `INSERT INTO users (id, name, email, password_hash, role, mosque_id, phone, membership_number, is_active)
       VALUES (?, ?, ?, ?, 'JEMAAH', ?, ?, ?, 1)`,
      [userId, name.trim(), cleanEmail, passwordHash, targetMosqueId, phone.trim(), memberNumber]
    );

    const payload = { id: userId, name: name.trim(), email: cleanEmail, role: 'JEMAAH', mosque_id: targetMosqueId };
    const token = jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });

    return successResponse(res, {
      token,
      user: {
        id: userId,
        name: name.trim(),
        email: cleanEmail,
        role: 'JEMAAH',
        mosque_id: targetMosqueId,
        mosque_name: mosques[0].name,
        phone: phone.trim(),
        membership_number: memberNumber,
      },
      mosque: mosques[0],
    }, `Registrasi berhasil. Nomor KTA Anda: ${memberNumber}.`, 201);

  } catch (err) {
    console.error('[AUTH/REGISTER]', err);
    return errorResponse(res, 'Terjadi kesalahan pada server.', 500);
  }
}

/**
 * POST /api/auth/register-mosque
 * Registrasi permohonan masjid baru + akun calon admin takmir (Menunggu Persetujuan Admin Platform)
 */
async function registerMosque(req, res) {
  try {
    const {
      mosque_name, mosque_type, address, city, district, province,
      postal_code, contact_phone, contact_email,
      google_maps_url, latitude, longitude, timezone,
      admin_name, admin_email, admin_password, admin_phone,
    } = req.body;

    const cleanAdminEmail = admin_email.trim().toLowerCase();

    // Periksa duplikasi email admin di tabel users aktif
    const [existingUser] = await query('SELECT id FROM users WHERE email = ? AND deleted_at IS NULL', [cleanAdminEmail]);
    if (existingUser.length > 0) {
      return errorResponse(res, 'Email pengelola sudah terdaftar sebagai pengguna aktif.', 409);
    }

    // Periksa apakah sudah ada pendaftaran masjid yang masih PENDING dengan email ini
    const [pendingReg] = await query(
      "SELECT id FROM mosque_registration_requests WHERE admin_email = ? AND status = 'PENDING'",
      [cleanAdminEmail]
    );
    if (pendingReg.length > 0) {
      return errorResponse(res, 'Email pengelola ini sudah memiliki pendaftaran masjid yang sedang menunggu persetujuan Admin Platform.', 409);
    }

    const requestId = uuidv4();
    const passwordHash = await bcrypt.hash(admin_password, config.bcrypt.rounds);

    const parsedLat =
      latitude !== undefined && latitude !== null && latitude !== '' ? Number(latitude) : null;
    const parsedLng =
      longitude !== undefined && longitude !== null && longitude !== '' ? Number(longitude) : null;
    const hasCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng);
    const resolvedTz = resolveIndonesiaTimezone({
      latitude: hasCoords ? parsedLat : null,
      longitude: hasCoords ? parsedLng : null,
      province: province.trim(),
      explicitTimezone: timezone || null,
    });

    await query(
      `INSERT INTO mosque_registration_requests
       (id, mosque_name, mosque_type, address, city, district, province, postal_code, contact_phone, contact_email,
        google_maps_url, latitude, longitude, timezone,
        admin_name, admin_phone, admin_email, admin_password_hash, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
      [
        requestId,
        mosque_name.trim(),
        mosque_type || 'Masjid Umum',
        address.trim(),
        city.trim(),
        district ? district.trim() : null,
        province.trim(),
        postal_code ? postal_code.trim() : null,
        contact_phone ? contact_phone.trim() : null,
        contact_email ? contact_email.trim().toLowerCase() : null,
        google_maps_url ? google_maps_url.trim() : null,
        hasCoords ? Number(parsedLat.toFixed(7)) : null,
        hasCoords ? Number(parsedLng.toFixed(7)) : null,
        resolvedTz.iana,
        admin_name.trim(),
        admin_phone ? admin_phone.trim() : null,
        cleanAdminEmail,
        passwordHash,
      ]
    );

    return successResponse(res, {
      request_id: requestId,
      mosque_name: mosque_name.trim(),
      admin_name: admin_name.trim(),
      admin_email: cleanAdminEmail,
      latitude: hasCoords ? Number(parsedLat.toFixed(7)) : null,
      longitude: hasCoords ? Number(parsedLng.toFixed(7)) : null,
      timezone: resolvedTz.iana,
      timezone_code: resolvedTz.code,
      status: 'PENDING',
    }, `Pendaftaran masjid "${mosque_name}" berhasil diajukan dan sedang menunggu persetujuan Admin Platform. Setelah disetujui, akun Admin Masjid dapat langsung login.`, 201);

  } catch (err) {
    console.error('[AUTH/REGISTER-MOSQUE]', err);
    return errorResponse(res, 'Terjadi kesalahan pada server saat mendaftarkan masjid.', 500);
  }
}

/**
 * POST /api/auth/change-password
 * Mengubah kata sandi pengguna yang sedang login
 */
async function changePassword(req, res) {
  try {
    const { current_password, new_password } = req.body;
    const userId = req.user.id;

    const [users] = await query(
      'SELECT id, password_hash FROM users WHERE id = ? AND deleted_at IS NULL',
      [userId]
    );

    if (users.length === 0) {
      return errorResponse(res, 'Pengguna tidak ditemukan.', 404);
    }

    const user = users[0];

    // Verifikasi kata sandi saat ini
    const isCurrentValid = await bcrypt.compare(current_password, user.password_hash);
    if (!isCurrentValid) {
      return errorResponse(res, 'Kata sandi saat ini tidak cocok.', 400);
    }

    // Pastikan kata sandi baru berbeda dari yang lama
    const isSamePassword = await bcrypt.compare(new_password, user.password_hash);
    if (isSamePassword) {
      return errorResponse(res, 'Kata sandi baru tidak boleh sama dengan kata sandi saat ini.', 400);
    }

    // Hash kata sandi baru menggunakan bcrypt
    const newPasswordHash = await bcrypt.hash(new_password, config.bcrypt.rounds);

    // Simpan ke database MySQL
    await query('UPDATE users SET password_hash = ? WHERE id = ?', [newPasswordHash, userId]);

    return successResponse(res, null, 'Kata sandi berhasil diperbarui.');
  } catch (err) {
    console.error('[AUTH/CHANGE-PASSWORD]', err);
    return errorResponse(res, 'Terjadi kesalahan pada server saat memperbarui kata sandi.', 500);
  }
}

/**
 * PUT /api/auth/profile
 * Memperbarui profil pengguna yang sedang login (nama, no. HP, email)
 */
async function updateProfile(req, res) {
  try {
    const userId = req.user.id;
    const { name, phone, email } = req.body;

    if (!name || !name.trim()) {
      return errorResponse(res, 'Nama lengkap wajib diisi.', 400);
    }

    const [users] = await query(
      'SELECT id, role, mosque_id, email FROM users WHERE id = ? AND deleted_at IS NULL',
      [userId]
    );

    if (users.length === 0) {
      return errorResponse(res, 'Pengguna tidak ditemukan.', 404);
    }

    const currentUser = users[0];
    const newName = name.trim();
    const newPhone = phone ? phone.trim() : null;
    let newEmail = currentUser.email;

    if (email && email.trim().toLowerCase() !== currentUser.email.toLowerCase()) {
      const cleanEmail = email.trim().toLowerCase();
      // Periksa apakah email baru sudah digunakan akun lain
      const [duplicate] = await query(
        'SELECT id FROM users WHERE email = ? AND id != ? AND deleted_at IS NULL',
        [cleanEmail, userId]
      );
      if (duplicate.length > 0) {
        return errorResponse(res, 'Email sudah digunakan oleh akun lain.', 409);
      }
      newEmail = cleanEmail;
    }

    // Update tabel users di MySQL
    await query(
      'UPDATE users SET name = ?, phone = ?, email = ? WHERE id = ?',
      [newName, newPhone, newEmail, userId]
    );

    // Jika Admin Masjid, sinkronkan juga takmir_leader di tabel mosques
    if (currentUser.role === 'ADMIN_MASJID' && currentUser.mosque_id) {
      await query(
        'UPDATE mosques SET takmir_leader = ? WHERE id = ?',
        [newName, currentUser.mosque_id]
      );
    }

    // Ambil data terbaru
    const [updatedUsers] = await query(
      `SELECT u.id, u.name, u.email, u.role, u.mosque_id, u.phone, u.membership_number, u.is_active, u.last_login,
              m.name AS mosque_name
       FROM users u
       LEFT JOIN mosques m ON m.id = u.mosque_id
       WHERE u.id = ?`,
      [userId]
    );

    return successResponse(res, updatedUsers[0], 'Profil berhasil diperbarui.');
  } catch (err) {
    console.error('[AUTH/UPDATE-PROFILE]', err);
    return errorResponse(res, 'Terjadi kesalahan pada server saat memperbarui profil.', 500);
  }
}

function maskEmailAddress(email) {
  const [local = '', domain = ''] = String(email).split('@');
  if (!domain) return email;
  if (local.length <= 2) {
    return `${local.slice(0, 1)}***@${domain}`;
  }
  return `${local.slice(0, 2)}***@${domain}`;
}

/**
 * POST /api/auth/forgot-password
 * Memverifikasi email terdaftar (Admin Platform / Admin Masjid / Jamaah) dan menerbitkan kode verifikasi 6 digit
 */
async function forgotPassword(req, res) {
  try {
    const { email, role } = req.body;
    const cleanEmail = email.trim().toLowerCase();
    const targetRole =
      role === 'ADMIN_PLATFORM'
        ? 'ADMIN_PLATFORM'
        : role === 'ADMIN_MASJID'
          ? 'ADMIN_MASJID'
          : role === 'JEMAAH' || role === 'JAMAAH'
            ? 'JEMAAH'
            : null;

    const [users] = await query(
      'SELECT id, name, email, role, is_active FROM users WHERE email = ? AND deleted_at IS NULL',
      [cleanEmail]
    );

    const roleLabel =
      targetRole === 'ADMIN_PLATFORM'
        ? 'Admin Platform'
        : targetRole === 'ADMIN_MASJID'
          ? 'Admin Masjid'
          : targetRole === 'JEMAAH'
            ? 'Jamaah/Publik'
            : 'pengguna terdaftar';

    if (users.length === 0 || (targetRole && users[0].role !== targetRole)) {
      return errorResponse(
        res,
        `Email tersebut belum terdaftar sebagai akun ${roleLabel} aktif.`,
        404
      );
    }

    const user = users[0];
    if (!user.is_active) {
      return errorResponse(res, 'Akun dengan email tersebut sedang dinonaktifkan.', 403);
    }

    const verificationCode = String(Math.floor(100000 + Math.random() * 900000));
    const otpHash = await bcrypt.hash(verificationCode, 8);
    const resetToken = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        otpHash,
        purpose: 'PASSWORD_RESET',
      },
      config.jwt.secret,
      { expiresIn: '15m' }
    );

    // Kirim email notifikasi OTP secara asynchronous/non-blocking
    const emailResult = await sendOtpEmail({
      to: user.email,
      userName: user.name,
      role: user.role,
      otpCode: verificationCode,
      purpose: 'PASSWORD_RESET',
      expiresInMinutes: 15,
    });

    return successResponse(
      res,
      {
        email: user.email,
        masked_email: maskEmailAddress(user.email),
        user_name: user.name,
        role: user.role,
        reset_token: resetToken,
        expires_in_minutes: 15,
        verification_code_preview: verificationCode,
        email_sent: Boolean(emailResult?.sent),
      },
      'Kode verifikasi 6 digit telah dikirim ke email terdaftar.'
    );
  } catch (err) {
    console.error('[AUTH/FORGOT-PASSWORD]', err);
    return errorResponse(res, 'Gagal memproses permintaan verifikasi lupa password.', 500);
  }
}

/**
 * POST /api/auth/reset-password
 * Memvalidasi kode verifikasi email dan menyimpan kata sandi baru
 */
async function resetPassword(req, res) {
  try {
    const { email, reset_token, verification_code, new_password } = req.body;
    const cleanEmail = email.trim().toLowerCase();

    let decoded;
    try {
      decoded = jwt.verify(reset_token, config.jwt.secret);
    } catch (_) {
      return errorResponse(
        res,
        'Sesi verifikasi reset kata sandi telah kedaluwarsa atau tidak valid. Silakan minta kode baru.',
        400
      );
    }

    if (
      !decoded ||
      decoded.purpose !== 'PASSWORD_RESET' ||
      String(decoded.email || '').toLowerCase() !== cleanEmail
    ) {
      return errorResponse(res, 'Token verifikasi tidak sesuai dengan email yang diminta.', 400);
    }

    const isCodeValid = await bcrypt.compare(
      String(verification_code || '').trim(),
      String(decoded.otpHash || '')
    );
    if (!isCodeValid) {
      return errorResponse(res, 'Kode verifikasi email tidak valid atau salah.', 400);
    }

    const [users] = await query(
      "SELECT id, is_active FROM users WHERE id = ? AND deleted_at IS NULL AND role IN ('ADMIN_PLATFORM', 'ADMIN_MASJID', 'JEMAAH')",
      [decoded.id]
    );

    if (users.length === 0) {
      return errorResponse(res, 'Akun pengguna tidak ditemukan.', 404);
    }
    if (!users[0].is_active) {
      return errorResponse(res, 'Akun pengguna sedang dinonaktifkan.', 403);
    }

    const newPasswordHash = await bcrypt.hash(new_password, config.bcrypt.rounds);
    await query('UPDATE users SET password_hash = ? WHERE id = ?', [newPasswordHash, users[0].id]);

    return successResponse(
      res,
      null,
      'Kata sandi berhasil direset. Silakan masuk dengan kata sandi baru Anda.'
    );
  } catch (err) {
    console.error('[AUTH/RESET-PASSWORD]', err);
    return errorResponse(res, 'Terjadi kesalahan saat mereset kata sandi.', 500);
  }
}

/**
 * POST /api/auth/request-mosque-access
 * Mengajukan permohonan akses Admin Masjid ke masjid terdaftar untuk diverifikasi Admin Platform
 */
async function requestMosqueAccess(req, res) {
  try {
    const { mosque_id, applicant_name, applicant_email, applicant_phone, password, position, notes } =
      req.body;
    const cleanEmail = applicant_email.trim().toLowerCase();

    const [mosques] = await query(
      'SELECT id, name, city FROM mosques WHERE id = ? AND is_active = 1 AND deleted_at IS NULL',
      [mosque_id]
    );
    if (!mosques.length) {
      return errorResponse(res, 'Masjid tujuan tidak ditemukan atau tidak aktif.', 404);
    }

    const [existingUsers] = await query(
      'SELECT id FROM users WHERE email = ? AND deleted_at IS NULL',
      [cleanEmail]
    );
    if (existingUsers.length) {
      return errorResponse(res, 'Email ini sudah terdaftar sebagai akun aktif.', 409);
    }

    const [existingPending] = await query(
      "SELECT id FROM mosque_access_requests WHERE applicant_email = ? AND status = 'PENDING'",
      [cleanEmail]
    );
    if (existingPending.length) {
      return errorResponse(
        res,
        'Permohonan akses untuk email ini sudah tercatat dan sedang menunggu verifikasi Admin Platform.',
        409
      );
    }

    const id = uuidv4();
    const passwordHash = await bcrypt.hash(password, config.bcrypt.rounds);
    const resolvedPosition = (position || 'Pengurus Takmir').trim();

    await query(
      `INSERT INTO mosque_access_requests
         (id, mosque_id, applicant_name, applicant_email, applicant_phone, password_hash, position, notes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
      [
        id,
        mosques[0].id,
        applicant_name.trim(),
        cleanEmail,
        applicant_phone.trim(),
        passwordHash,
        resolvedPosition,
        notes ? notes.trim() : '',
      ]
    );

    const [created] = await query(
      `SELECT r.id, r.mosque_id, m.name AS mosque_name, m.city AS mosque_city,
              r.applicant_name, r.applicant_email, r.applicant_phone,
              r.position, r.notes, r.status, r.created_at
       FROM mosque_access_requests r
       JOIN mosques m ON m.id = r.mosque_id
       WHERE r.id = ?`,
      [id]
    );

    return successResponse(
      res,
      created[0],
      'Permohonan akses berhasil dikirim dan menunggu persetujuan Admin Platform.',
      201
    );
  } catch (err) {
    console.error('[AUTH/REQUEST-ACCESS]', err);
    return errorResponse(res, 'Gagal mengirim permohonan akses masjid.', 500);
  }
}

module.exports = {
  login,
  getMe,
  register,
  registerMosque,
  changePassword,
  updateProfile,
  forgotPassword,
  resetPassword,
  requestMosqueAccess,
};

