const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Middleware: Verifikasi JWT Token
 * Mengambil token dari Authorization header (Bearer token)
 * Menyimpan payload ke req.user dan memvalidasi keaktifan akun di database
 */
async function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Token autentikasi tidak ditemukan.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, config.jwt.secret);

    // Validasi apakah akun pengguna masih ada dan aktif di database
    const { query } = require('../database/db');
    const [rows] = await query(
      'SELECT id, role, mosque_id, is_active, deleted_at FROM users WHERE id = ?',
      [payload.id]
    );

    if (!rows.length || rows[0].deleted_at !== null || rows[0].is_active === 0) {
      return res.status(401).json({
        success: false,
        message: 'Sesi login tidak valid atau akun telah dinonaktifkan/dihapus.',
      });
    }

    req.user = {
      ...payload,
      role: rows[0].role,
      mosque_id: rows[0].mosque_id,
    };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Sesi login telah kedaluwarsa. Silakan login kembali.' });
    }
    return res.status(401).json({ success: false, message: 'Token tidak valid.' });
  }
}

function normalizeRole(role) {
  const upper = String(role || '').trim().toUpperCase();
  return upper === 'JAMAAH' ? 'JEMAAH' : upper;
}

/**
 * Middleware RBAC: Batasi akses berdasarkan role pengguna
 * @param {...string} roles - Role yang diizinkan
 */
function authorize(...roles) {
  const allowedNormalized = roles.map(normalizeRole);
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Belum terautentikasi.' });
    }
    if (!allowedNormalized.includes(normalizeRole(req.user.role))) {
      return res.status(403).json({
        success: false,
        message: `Akses ditolak. Fitur ini hanya untuk: ${roles.join(', ')}.`,
      });
    }
    next();
  };
}

/**
 * Middleware Isolasi Tenant (Multi-Masjid)
 * 
 * Memastikan Admin Masjid hanya dapat mengakses data masjid miliknya sendiri.
 * mosque_id diambil dari JWT (server-trusted), BUKAN dari request body/params.
 * 
 * Untuk endpoint yang menggunakan /:mosqueId — validasi bahwa mosqueId di URL
 * sesuai dengan mosque_id di token pengguna.
 */
async function tenantIsolation(req, res, next) {
  try {
    const { role, mosque_id: tokenMosqueId } = req.user;

    // Admin Platform boleh mengakses semua masjid
    if (role === 'ADMIN_PLATFORM') {
      return next();
    }

    // Admin Masjid: validasi mosque_id dari URL param
    if (role === 'ADMIN_MASJID') {
      let requestedMosqueId = req.params.mosqueId;
      const ALIASES = {
        'msq_01': 'seed-mosque-alfalah-0001',
        'msq_02': 'seed-mosque-ululalbab-02',
        'msq_03': 'seed-mosque-darulhuda-03',
      };
      if (requestedMosqueId && ALIASES[requestedMosqueId]) {
        requestedMosqueId = ALIASES[requestedMosqueId];
        req.params.mosqueId = requestedMosqueId;
      }

      if (requestedMosqueId && requestedMosqueId !== tokenMosqueId) {
        return res.status(403).json({
          success: false,
          message: 'Akses ditolak: Anda tidak memiliki wewenang untuk mengelola masjid ini.',
        });
      }

      // Pastikan masjid terkait masih aktif dan belum dihapus di database
      const { query } = require('../database/db');
      const [m] = await query('SELECT id, deleted_at, is_active FROM mosques WHERE id = ?', [tokenMosqueId]);
      if (!m.length || m[0].deleted_at !== null || m[0].is_active === 0) {
        return res.status(403).json({
          success: false,
          message: 'Akses ditolak: Data masjid terkait telah dihapus dari sistem.',
        });
      }

      // Inject mosque_id yang terverifikasi ke request
      req.verifiedMosqueId = tokenMosqueId;
      return next();
    }

    // Jamaah: dapat mengakses info publik berdasarkan mosque_id follow mereka
    req.verifiedMosqueId = tokenMosqueId;
    next();
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada validasi tenant.' });
  }
}

module.exports = { authenticate, authorize, tenantIsolation };

