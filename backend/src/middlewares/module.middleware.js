const { query } = require('../database/db');

/**
 * Middleware: Pastikan modul operasional aktif untuk masjid terkait.
 * Admin Platform tetap diperbolehkan mengakses untuk keperluan supervisi.
 * Jika belum ada baris konfigurasi khusus untuk masjid tersebut, akses tetap diizinkan secara default.
 * @param {string} moduleCode
 */
function requireModule(moduleCode) {
  return async (req, res, next) => {
    try {
      if (req.user && req.user.role === 'ADMIN_PLATFORM') {
        return next();
      }

      const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
      if (!mosqueId) {
        return next();
      }

      const [rows] = await query(
        `SELECT mmc.is_enabled, sm.name
         FROM system_modules sm
         JOIN mosque_module_configs mmc ON mmc.module_id = sm.id AND mmc.mosque_id = ?
         WHERE sm.code = ?
         LIMIT 1`,
        [mosqueId, moduleCode]
      );

      if (rows.length > 0 && Number(rows[0].is_enabled) === 0) {
        return res.status(403).json({
          success: false,
          message: `Modul "${rows[0].name}" sedang dinonaktifkan untuk masjid ini. Aktifkan kembali pada menu Konfigurasi Modul.`,
        });
      }

      return next();
    } catch (err) {
      console.error('[MODULE_MIDDLEWARE]', err);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat memverifikasi status modul masjid.',
      });
    }
  };
}

module.exports = { requireModule };

