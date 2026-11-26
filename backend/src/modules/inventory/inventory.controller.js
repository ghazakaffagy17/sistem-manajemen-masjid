const { v4: uuidv4 } = require('uuid');
const { query } = require('../../database/db');
const { successResponse, errorResponse } = require('../../utils/response');

/**
 * Helper to parse numeric quantity from string like "10 shof", "1 pasang", "5", etc.
 */
function parseNumericQty(qtyStr) {
  if (!qtyStr) return 0;
  const match = String(qtyStr).match(/\d+/);
  return match ? parseInt(match[0], 10) : 1;
}

/** GET /api/mosques/:mosqueId/inventory */
async function getReports(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { search = '', location = '', status = '', startDate = '', endDate = '', condition = '' } = req.query;

    const params = [mosqueId];
    let whereClause = 'WHERE r.mosque_id = ? AND r.deleted_at IS NULL';

    if (location && location !== 'all') {
      whereClause += ' AND r.location = ?';
      params.push(location);
    }
    if (status && status !== 'all') {
      whereClause += ' AND r.status = ?';
      params.push(status);
    }
    if (startDate) {
      whereClause += ' AND r.inspection_date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      whereClause += ' AND r.inspection_date <= ?';
      params.push(endDate);
    }
    if (search) {
      whereClause += ' AND (r.location LIKE ? OR r.inspector_name LIKE ? OR r.notes LIKE ? OR EXISTS (SELECT 1 FROM inventory_items i WHERE i.report_id = r.id AND i.deleted_at IS NULL AND i.item_name LIKE ?))';
      const q = `%${search}%`;
      params.push(q, q, q, q);
    }
    if (condition && condition !== 'all') {
      whereClause += ' AND EXISTS (SELECT 1 FROM inventory_items i WHERE i.report_id = r.id AND i.deleted_at IS NULL AND i.condition_status = ?)';
      params.push(condition);
    }

    const sql = `
      SELECT
        r.id,
        r.mosque_id,
        r.location,
        r.inspection_date,
        r.status,
        r.inspector_name,
        r.notes,
        r.created_at,
        r.updated_at,
        COUNT(i.id) AS item_count,
        COALESCE(SUM(CASE WHEN i.condition_status = 'baik' THEN 1 ELSE 0 END), 0) AS count_baik,
        COALESCE(SUM(CASE WHEN i.condition_status = 'rusak_ringan' THEN 1 ELSE 0 END), 0) AS count_rusak_ringan,
        COALESCE(SUM(CASE WHEN i.condition_status = 'rusak_berat' THEN 1 ELSE 0 END), 0) AS count_rusak_berat
      FROM inventory_reports r
      LEFT JOIN inventory_items i ON i.report_id = r.id AND i.deleted_at IS NULL
      ${whereClause}
      GROUP BY r.id
      ORDER BY r.inspection_date DESC, r.created_at DESC
    `;

    const [reports] = await query(sql, params);

    // Calculate total quantity safely in application layer to handle units like "10 shof"
    const reportIds = reports.map((r) => r.id);
    let itemsByReport = {};

    if (reportIds.length > 0) {
      const placeholders = reportIds.map(() => '?').join(',');
      const [items] = await query(
        `SELECT id, report_id, item_name, quantity, condition_status, notes, sort_order
         FROM inventory_items
         WHERE report_id IN (${placeholders}) AND deleted_at IS NULL
         ORDER BY sort_order ASC, created_at ASC`,
        reportIds
      );
      itemsByReport = items.reduce((acc, item) => {
        if (!acc[item.report_id]) acc[item.report_id] = [];
        acc[item.report_id].push(item);
        return acc;
      }, {});
    }

    const parsedReports = reports.map((rep) => {
      const repItems = itemsByReport[rep.id] || [];
      const totalQuantity = repItems.reduce((sum, it) => sum + parseNumericQty(it.quantity), 0);
      return {
        ...rep,
        item_count: parseInt(rep.item_count, 10) || repItems.length,
        total_quantity: totalQuantity,
        count_baik: parseInt(rep.count_baik, 10) || 0,
        count_rusak_ringan: parseInt(rep.count_rusak_ringan, 10) || 0,
        count_rusak_berat: parseInt(rep.count_rusak_berat, 10) || 0,
        items: repItems,
      };
    });

    return successResponse(res, parsedReports, 'Daftar laporan inventaris berhasil diambil.');
  } catch (err) {
    console.error('[INVENTORY/GET_REPORTS]', err);
    return errorResponse(res, 'Gagal mengambil data laporan inventaris.', 500);
  }
}

/** GET /api/mosques/:mosqueId/inventory/summary */
async function getSummary(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;

    const [locationRows] = await query(
      `SELECT DISTINCT location
       FROM inventory_reports
       WHERE mosque_id = ? AND deleted_at IS NULL
       ORDER BY location ASC`,
      [mosqueId]
    );

    const [itemRows] = await query(
      `SELECT i.item_name, i.quantity, i.condition_status
       FROM inventory_items i
       JOIN inventory_reports r ON r.id = i.report_id
       WHERE r.mosque_id = ? AND r.deleted_at IS NULL AND i.deleted_at IS NULL`,
      [mosqueId]
    );

    let totalQuantity = 0;
    let countBaik = 0;
    let countRusakRingan = 0;
    let countRusakBerat = 0;
    const distinctItemNames = new Set();

    for (const item of itemRows) {
      distinctItemNames.add(item.item_name.trim().toLowerCase());
      totalQuantity += parseNumericQty(item.quantity);
      if (item.condition_status === 'baik') countBaik += 1;
      else if (item.condition_status === 'rusak_ringan') countRusakRingan += 1;
      else if (item.condition_status === 'rusak_berat') countRusakBerat += 1;
    }

    const summary = {
      total_items: distinctItemNames.size,
      total_recorded_rows: itemRows.length,
      total_quantity: totalQuantity,
      count_baik: countBaik,
      count_rusak_ringan: countRusakRingan,
      count_rusak_berat: countRusakBerat,
      locations: locationRows.map((r) => r.location),
    };

    return successResponse(res, summary, 'Ringkasan statistik inventaris berhasil diambil.');
  } catch (err) {
    console.error('[INVENTORY/GET_SUMMARY]', err);
    return errorResponse(res, 'Gagal mengambil ringkasan statistik inventaris.', 500);
  }
}

/** GET /api/mosques/:mosqueId/inventory/:reportId */
async function getReportDetail(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { reportId } = req.params;

    const [reports] = await query(
      `SELECT r.*, m.name AS mosque_name, m.takmir_leader
       FROM inventory_reports r
       JOIN mosques m ON m.id = r.mosque_id
       WHERE r.id = ? AND r.mosque_id = ? AND r.deleted_at IS NULL`,
      [reportId, mosqueId]
    );

    if (reports.length === 0) {
      return errorResponse(res, 'Laporan inventaris tidak ditemukan.', 404);
    }

    const report = reports[0];
    const [items] = await query(
      `SELECT id, report_id, item_name, quantity, condition_status, notes, sort_order
       FROM inventory_items
       WHERE report_id = ? AND deleted_at IS NULL
       ORDER BY sort_order ASC, created_at ASC`,
      [reportId]
    );

    let totalQuantity = 0;
    let countBaik = 0;
    let countRusakRingan = 0;
    let countRusakBerat = 0;

    for (const it of items) {
      totalQuantity += parseNumericQty(it.quantity);
      if (it.condition_status === 'baik') countBaik += 1;
      else if (it.condition_status === 'rusak_ringan') countRusakRingan += 1;
      else if (it.condition_status === 'rusak_berat') countRusakBerat += 1;
    }

    const result = {
      ...report,
      item_count: items.length,
      total_quantity: totalQuantity,
      count_baik: countBaik,
      count_rusak_ringan: countRusakRingan,
      count_rusak_berat: countRusakBerat,
      items,
    };

    return successResponse(res, result, 'Detail laporan inventaris berhasil diambil.');
  } catch (err) {
    console.error('[INVENTORY/GET_DETAIL]', err);
    return errorResponse(res, 'Gagal mengambil detail laporan inventaris.', 500);
  }
}

/** POST /api/mosques/:mosqueId/inventory */
async function createReport(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { location, inspection_date, status = 'FINAL', inspector_name, notes, items = [] } = req.body;

    if (!location || !location.trim()) {
      return errorResponse(res, 'Tempat / lokasi pemeriksaan wajib diisi.', 400);
    }
    if (!inspection_date) {
      return errorResponse(res, 'Tanggal pemeriksaan wajib diisi.', 400);
    }
    if (!Array.isArray(items) || items.length === 0) {
      return errorResponse(res, 'Minimal satu barang harus dimasukkan ke dalam laporan.', 400);
    }

    const reportId = uuidv4();
    const formattedDate = new Date(inspection_date).toISOString().slice(0, 10);
    const finalInspector = inspector_name?.trim() || req.user?.name || 'Petugas Sarpras';
    const finalStatus = status === 'DRAFT' ? 'DRAFT' : 'FINAL';

    await query(
      `INSERT INTO inventory_reports (id, mosque_id, location, inspection_date, status, inspector_name, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [reportId, mosqueId, location.trim(), formattedDate, finalStatus, finalInspector, notes?.trim() || null, req.user?.id || null]
    );

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it.item_name || !it.item_name.trim()) continue;

      const itemId = uuidv4();
      const validCondition = ['baik', 'rusak_ringan', 'rusak_berat'].includes(it.condition_status)
        ? it.condition_status
        : 'baik';

      await query(
        `INSERT INTO inventory_items (id, report_id, item_name, quantity, condition_status, notes, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          itemId,
          reportId,
          it.item_name.trim(),
          String(it.quantity || '1').trim(),
          validCondition,
          it.notes?.trim() || null,
          it.sort_order || i + 1,
        ]
      );
    }

    const [created] = await query('SELECT * FROM inventory_reports WHERE id = ?', [reportId]);
    return successResponse(res, created[0], 'Laporan inventaris berhasil disimpan.', 201);
  } catch (err) {
    console.error('[INVENTORY/CREATE]', err);
    return errorResponse(res, err.message || 'Gagal menyimpan laporan inventaris.', 500);
  }
}

/** PUT /api/mosques/:mosqueId/inventory/:reportId */
async function updateReport(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { reportId } = req.params;
    const { location, inspection_date, status, inspector_name, notes, items = [] } = req.body;

    const [exists] = await query(
      'SELECT id FROM inventory_reports WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [reportId, mosqueId]
    );
    if (exists.length === 0) {
      return errorResponse(res, 'Laporan inventaris tidak ditemukan.', 404);
    }

    const formattedDate = inspection_date ? new Date(inspection_date).toISOString().slice(0, 10) : undefined;

    await query(
      `UPDATE inventory_reports
       SET location = COALESCE(?, location),
           inspection_date = COALESCE(?, inspection_date),
           status = COALESCE(?, status),
           inspector_name = COALESCE(?, inspector_name),
           notes = COALESCE(?, notes),
           updated_at = NOW()
       WHERE id = ? AND mosque_id = ?`,
      [
        location?.trim() || null,
        formattedDate || null,
        status || null,
        inspector_name?.trim() || null,
        notes !== undefined ? (notes?.trim() || null) : null,
        reportId,
        mosqueId,
      ]
    );

    // If items are provided in update, sync them
    if (Array.isArray(items) && items.length > 0) {
      // Soft-delete previous items
      await query('UPDATE inventory_items SET deleted_at = NOW() WHERE report_id = ? AND deleted_at IS NULL', [reportId]);

      // Re-insert updated items
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (!it.item_name || !it.item_name.trim()) continue;

        const itemId = it.id && it.id.length === 36 ? it.id : uuidv4();
        const validCondition = ['baik', 'rusak_ringan', 'rusak_berat'].includes(it.condition_status)
          ? it.condition_status
          : 'baik';

        await query(
          `INSERT INTO inventory_items (id, report_id, item_name, quantity, condition_status, notes, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             item_name = VALUES(item_name),
             quantity = VALUES(quantity),
             condition_status = VALUES(condition_status),
             notes = VALUES(notes),
             sort_order = VALUES(sort_order),
             deleted_at = NULL,
             updated_at = NOW()`,
          [
            itemId,
            reportId,
            it.item_name.trim(),
            String(it.quantity || '1').trim(),
            validCondition,
            it.notes?.trim() || null,
            it.sort_order || i + 1,
          ]
        );
      }
    }

    const [updated] = await query('SELECT * FROM inventory_reports WHERE id = ?', [reportId]);
    return successResponse(res, updated[0], 'Laporan inventaris berhasil diperbarui.');
  } catch (err) {
    console.error('[INVENTORY/UPDATE]', err);
    return errorResponse(res, err.message || 'Gagal memperbarui laporan inventaris.', 500);
  }
}

/** DELETE /api/mosques/:mosqueId/inventory/:reportId */
async function deleteReport(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { reportId } = req.params;

    const [result] = await query(
      'UPDATE inventory_reports SET deleted_at = NOW() WHERE id = ? AND mosque_id = ? AND deleted_at IS NULL',
      [reportId, mosqueId]
    );

    if (!result.affectedRows) {
      return errorResponse(res, 'Laporan inventaris tidak ditemukan.', 404);
    }

    await query('UPDATE inventory_items SET deleted_at = NOW() WHERE report_id = ? AND deleted_at IS NULL', [reportId]);

    return successResponse(res, null, 'Laporan inventaris berhasil dihapus.');
  } catch (err) {
    console.error('[INVENTORY/DELETE]', err);
    return errorResponse(res, 'Gagal menghapus laporan inventaris.', 500);
  }
}

module.exports = {
  getReports,
  getSummary,
  getReportDetail,
  createReport,
  updateReport,
  deleteReport,
};

