const { query } = require('../../database/db');
const { successResponse, errorResponse } = require('../../utils/response');

/** GET /api/modules — Semua modul sistem */
async function getAllModules(req, res) {
  try {
    const [rows] = await query('SELECT * FROM system_modules ORDER BY sort_order ASC');
    return successResponse(res, rows);
  } catch (err) {
    console.error('[MODULE/GET_ALL]', err);
    return errorResponse(res, 'Gagal mengambil katalog modul.', 500);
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

module.exports = { getAllModules, getModuleById };

