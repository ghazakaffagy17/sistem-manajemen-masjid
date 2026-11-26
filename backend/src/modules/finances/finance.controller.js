const { v4: uuidv4 } = require('uuid');
const { query } = require('../../database/db');
const { successResponse, errorResponse, paginatedResponse } = require('../../utils/response');

/** GET /api/mosques/:mosqueId/finances */
async function getFinances(req, res) {
  try {
    const { mosqueId } = req.params;
    const { type, search = '', page = 1, limit = 20 } = req.query;
    const params = [mosqueId];
    let where = 'WHERE mosque_id = ? AND deleted_at IS NULL';
    const offset = (parseInt(page) - 1) * parseInt(limit);

    if (type) { where += ' AND type = ?'; params.push(type); }
    if (search) { where += ' AND (category LIKE ? OR description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

    const [rows] = await query(
      `SELECT * FROM finances ${where} ORDER BY date DESC, created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );
    const parsedRows = rows.map((r) => ({
      ...r,
      amount: parseFloat(r.amount) || 0,
    }));
    const [[{ total }]] = await query(`SELECT COUNT(*) AS total FROM finances ${where}`, params);
    return paginatedResponse(res, parsedRows, total, parseInt(page), parseInt(limit));
  } catch (err) {
    console.error('[FIN/GET]', err);
    return errorResponse(res, 'Gagal mengambil data keuangan.', 500);
  }
}

/** GET /api/mosques/:mosqueId/finances/summary */
async function getFinanceSummary(req, res) {
  try {
    const { mosqueId } = req.params;
    const [rows] = await query(
      `SELECT
         COALESCE(SUM(CASE WHEN type='income' THEN amount ELSE 0 END),0) AS total_income,
         COALESCE(SUM(CASE WHEN type='expense' THEN amount ELSE 0 END),0) AS total_expense
       FROM finances WHERE mosque_id = ? AND deleted_at IS NULL`,
      [mosqueId]
    );
    const { total_income, total_expense } = rows[0];
    return successResponse(res, {
      total_income: parseFloat(total_income),
      total_expense: parseFloat(total_expense),
      balance: parseFloat(total_income) - parseFloat(total_expense),
    });
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil ringkasan keuangan.', 500);
  }
}

/** POST /api/mosques/:mosqueId/finances */
async function createFinance(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { type, category, amount, date, description, recorded_by, receipt_number } = req.body;

    if (!type || !['income', 'expense'].includes(type)) {
      return errorResponse(res, 'Jenis transaksi harus berupa income (pemasukan) atau expense (pengeluaran).', 400);
    }
    if (!category) {
      return errorResponse(res, 'Kategori transaksi wajib diisi.', 400);
    }
    const numericAmount = parseFloat(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return errorResponse(res, 'Nominal transaksi harus berupa angka valid lebih dari 0.', 400);
    }

    const id = uuidv4();
    let formattedDate = new Date().toISOString().slice(0, 10);
    if (date) {
      const parsedDate = new Date(date);
      if (!isNaN(parsedDate.getTime())) {
        formattedDate = parsedDate.toISOString().slice(0, 10);
      }
    }

    const period = formattedDate.replace(/-/g, '').slice(0, 6);
    const prefix = type === 'expense' ? 'OUT' : 'IN';
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const finalReceiptNumber = receipt_number && receipt_number.trim()
      ? receipt_number.trim()
      : `${prefix}-${period}-${randomSuffix}`;

    const finalRecordedBy = (recorded_by && recorded_by.trim())
      ? recorded_by.trim()
      : (req.user && req.user.name ? req.user.name : 'Bendahara');

    const finalDescription = (description && description.trim())
      ? description.trim()
      : `${category} - ${finalReceiptNumber}`;

    await query(
      `INSERT INTO finances (id,mosque_id,type,category,amount,date,description,recorded_by,receipt_number)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [id, mosqueId, type, category, numericAmount, formattedDate, finalDescription, finalRecordedBy, finalReceiptNumber]
    );

    const [created] = await query('SELECT * FROM finances WHERE id = ?', [id]);
    return successResponse(res, {
      ...created[0],
      amount: parseFloat(created[0].amount) || 0,
    }, 'Transaksi berhasil dicatat.', 201);
  } catch (err) {
    console.error('[FIN/CREATE]', err);
    return errorResponse(res, err.message || 'Gagal mencatat transaksi.', 500);
  }
}

/** DELETE /api/mosques/:mosqueId/finances/:financeId */
async function deleteFinance(req, res) {
  try {
    const { mosqueId, financeId } = req.params;
    const verifiedMosqueId = req.verifiedMosqueId || mosqueId;
    const [result] = await query(
      'UPDATE finances SET deleted_at = NOW() WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [financeId, verifiedMosqueId]
    );
    if (!result.affectedRows) return errorResponse(res, 'Transaksi tidak ditemukan.', 404);
    return successResponse(res, null, 'Transaksi berhasil dihapus.');
  } catch (err) {
    return errorResponse(res, 'Gagal menghapus transaksi.', 500);
  }
}

module.exports = { getFinances, getFinanceSummary, createFinance, deleteFinance };

