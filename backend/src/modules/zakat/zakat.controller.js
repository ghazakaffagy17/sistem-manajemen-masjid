const { v4: uuidv4 } = require('uuid');
const { query } = require('../../database/db');
const { successResponse, errorResponse } = require('../../utils/response');

const VALID_KINDS = ['COLLECTION', 'DISTRIBUTION'];
const VALID_TYPES = ['FITRAH', 'MAL', 'FIDYAH', 'INFAQ_ZAKAT'];
const VALID_METHODS = ['BERAS', 'UANG', 'MAKANAN', 'CAMPURAN'];
const VALID_STATUSES = ['DITERIMA', 'SIAP_SALUR', 'TERSALURKAN'];
const VALID_ASNAF = [
  'FAKIR',
  'MISKIN',
  'AMIL',
  'MUALAF',
  'RIQAB',
  'GHARIMIN',
  'FISABILILLAH',
  'IBNU_SABIL',
];

function serializeZakatRow(row) {
  return {
    ...row,
    family_members: parseInt(row.family_members, 10) || 1,
    amount_idr: parseFloat(row.amount_idr) || 0,
    rice_kg: parseFloat(row.rice_kg) || 0,
    gross_asset_idr: parseFloat(row.gross_asset_idr) || 0,
    fidyah_days: parseInt(row.fidyah_days, 10) || 0,
  };
}

function normalizeDate(value) {
  if (!value) return new Date().toISOString().slice(0, 10);
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString().slice(0, 10);
  return parsed.toISOString().slice(0, 10);
}

/** GET /api/mosques/:mosqueId/zakat */
async function getZakatRecords(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { record_kind, zakat_type, period_label, search = '' } = req.query;

    const params = [mosqueId];
    let where = 'WHERE mosque_id = ?';

    if (record_kind && VALID_KINDS.includes(String(record_kind).toUpperCase())) {
      where += ' AND record_kind = ?';
      params.push(String(record_kind).toUpperCase());
    }
    if (zakat_type && VALID_TYPES.includes(String(zakat_type).toUpperCase())) {
      where += ' AND zakat_type = ?';
      params.push(String(zakat_type).toUpperCase());
    }
    if (period_label && String(period_label).trim() && period_label !== 'ALL') {
      where += ' AND period_label = ?';
      params.push(String(period_label).trim());
    }
    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      where += ' AND (person_name LIKE ? OR address LIKE ? OR officer_name LIKE ? OR notes LIKE ? OR mal_subtype LIKE ?)';
      params.push(q, q, q, q, q);
    }

    const [rows] = await query(
      `SELECT * FROM zakat_records ${where} ORDER BY transaction_date DESC, created_at DESC`,
      params
    );

    const [periodRows] = await query(
      `SELECT DISTINCT period_label FROM zakat_records WHERE mosque_id = ? ORDER BY period_label DESC`,
      [mosqueId]
    );

    return successResponse(res, {
      items: rows.map(serializeZakatRow),
      periods: periodRows.map((p) => p.period_label).filter(Boolean),
    });
  } catch (err) {
    console.error('[ZAKAT/GET]', err);
    return errorResponse(res, 'Gagal mengambil data zakat masjid.', 500);
  }
}

function validateAndBuildPayload(body, existing = null, userName = 'Amil Masjid') {
  const recordKind = String(body.record_kind || existing?.record_kind || 'COLLECTION').toUpperCase();
  if (!VALID_KINDS.includes(recordKind)) {
    return { error: 'Jenis catatan harus COLLECTION (Penerimaan) atau DISTRIBUTION (Penyaluran).' };
  }

  const zakatType = String(body.zakat_type || existing?.zakat_type || 'FITRAH').toUpperCase();
  if (!VALID_TYPES.includes(zakatType)) {
    return { error: 'Kategori zakat harus FITRAH, MAL, FIDYAH, atau INFAQ_ZAKAT.' };
  }

  const personName = String(body.person_name ?? existing?.person_name ?? '').trim();
  if (personName.length < 2) {
    return {
      error: recordKind === 'DISTRIBUTION'
        ? 'Nama mustahik penerima wajib diisi minimal 2 karakter.'
        : 'Nama muzakki pemberi wajib diisi minimal 2 karakter.',
    };
  }

  const paymentMethod = String(body.payment_method || existing?.payment_method || 'UANG').toUpperCase();
  if (!VALID_METHODS.includes(paymentMethod)) {
    return { error: 'Metode pembayaran tidak valid.' };
  }

  const amountIdr = Number(body.amount_idr ?? existing?.amount_idr ?? 0);
  const riceKg = Number(body.rice_kg ?? existing?.rice_kg ?? 0);
  if (!Number.isFinite(amountIdr) || amountIdr < 0 || !Number.isFinite(riceKg) || riceKg < 0) {
    return { error: 'Nominal uang dan berat beras tidak boleh bernilai negatif.' };
  }
  if (amountIdr <= 0 && riceKg <= 0 && paymentMethod !== 'MAKANAN') {
    return { error: 'Isi minimal nominal uang (Rp) atau berat beras (kg).' };
  }

  const familyMembers = Math.max(1, parseInt(body.family_members ?? existing?.family_members ?? 1, 10) || 1);
  const fidyahDays = Math.max(0, parseInt(body.fidyah_days ?? existing?.fidyah_days ?? 0, 10) || 0);
  const grossAssetIdr = Math.max(0, Number(body.gross_asset_idr ?? existing?.gross_asset_idr ?? 0) || 0);

  let asnafCategory = body.asnaf_category !== undefined
    ? (body.asnaf_category ? String(body.asnaf_category).toUpperCase() : null)
    : (existing?.asnaf_category || null);

  if (recordKind === 'DISTRIBUTION') {
    if (!asnafCategory || !VALID_ASNAF.includes(asnafCategory)) {
      return { error: 'Golongan 8 Asnaf penerima wajib dipilih pada data penyaluran.' };
    }
  } else {
    asnafCategory = null;
  }

  const defaultStatus = recordKind === 'DISTRIBUTION' ? 'TERSALURKAN' : 'DITERIMA';
  const rawStatus = body.distribution_status || existing?.distribution_status || defaultStatus;
  const distributionStatus = VALID_STATUSES.includes(String(rawStatus).toUpperCase())
    ? String(rawStatus).toUpperCase()
    : defaultStatus;

  return {
    data: {
      record_kind: recordKind,
      zakat_type: zakatType,
      period_label: String(body.period_label ?? existing?.period_label ?? 'Ramadhan 1447 H').trim() || 'Ramadhan 1447 H',
      person_name: personName,
      family_members: familyMembers,
      phone: body.phone !== undefined ? (String(body.phone || '').trim() || null) : (existing?.phone || null),
      address: body.address !== undefined ? (String(body.address || '').trim() || null) : (existing?.address || null),
      asnaf_category: asnafCategory,
      payment_method: paymentMethod,
      amount_idr: amountIdr,
      rice_kg: riceKg,
      mal_subtype: body.mal_subtype !== undefined ? (String(body.mal_subtype || '').trim() || null) : (existing?.mal_subtype || null),
      gross_asset_idr: grossAssetIdr,
      fidyah_days: fidyahDays,
      officer_name: String(body.officer_name ?? existing?.officer_name ?? userName).trim() || userName,
      distribution_status: distributionStatus,
      transaction_date: normalizeDate(body.transaction_date ?? existing?.transaction_date),
      notes: body.notes !== undefined ? (String(body.notes || '').trim() || null) : (existing?.notes || null),
    },
  };
}

/** POST /api/mosques/:mosqueId/zakat */
async function createZakatRecord(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { data, error } = validateAndBuildPayload(req.body, null, req.user?.name || 'Amil Masjid');
    if (error) return errorResponse(res, error, 400);

    const id = uuidv4();
    await query(
      `INSERT INTO zakat_records (
        id, mosque_id, record_kind, zakat_type, period_label, person_name, family_members,
        phone, address, asnaf_category, payment_method, amount_idr, rice_kg,
        mal_subtype, gross_asset_idr, fidyah_days, officer_name, distribution_status,
        transaction_date, notes, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        mosqueId,
        data.record_kind,
        data.zakat_type,
        data.period_label,
        data.person_name,
        data.family_members,
        data.phone,
        data.address,
        data.asnaf_category,
        data.payment_method,
        data.amount_idr,
        data.rice_kg,
        data.mal_subtype,
        data.gross_asset_idr,
        data.fidyah_days,
        data.officer_name,
        data.distribution_status,
        data.transaction_date,
        data.notes,
        req.user?.name || 'Amil Masjid',
      ]
    );

    const [created] = await query('SELECT * FROM zakat_records WHERE id = ?', [id]);
    return successResponse(
      res,
      serializeZakatRow(created[0]),
      data.record_kind === 'DISTRIBUTION'
        ? 'Penyaluran zakat kepada mustahik berhasil dicatat.'
        : 'Penerimaan zakat/fidyah berhasil dicatat.',
      201
    );
  } catch (err) {
    console.error('[ZAKAT/CREATE]', err);
    return errorResponse(res, 'Gagal mencatat transaksi zakat.', 500);
  }
}

/** PUT /api/mosques/:mosqueId/zakat/:recordId */
async function updateZakatRecord(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { recordId } = req.params;

    const [existingRows] = await query(
      'SELECT * FROM zakat_records WHERE id = ? AND mosque_id = ? LIMIT 1',
      [recordId, mosqueId]
    );
    if (!existingRows.length) {
      return errorResponse(res, 'Data transaksi zakat tidak ditemukan.', 404);
    }

    const { data, error } = validateAndBuildPayload(req.body, existingRows[0], req.user?.name || 'Amil Masjid');
    if (error) return errorResponse(res, error, 400);

    await query(
      `UPDATE zakat_records
       SET record_kind = ?, zakat_type = ?, period_label = ?, person_name = ?, family_members = ?,
           phone = ?, address = ?, asnaf_category = ?, payment_method = ?, amount_idr = ?, rice_kg = ?,
           mal_subtype = ?, gross_asset_idr = ?, fidyah_days = ?, officer_name = ?,
           distribution_status = ?, transaction_date = ?, notes = ?
       WHERE id = ? AND mosque_id = ?`,
      [
        data.record_kind,
        data.zakat_type,
        data.period_label,
        data.person_name,
        data.family_members,
        data.phone,
        data.address,
        data.asnaf_category,
        data.payment_method,
        data.amount_idr,
        data.rice_kg,
        data.mal_subtype,
        data.gross_asset_idr,
        data.fidyah_days,
        data.officer_name,
        data.distribution_status,
        data.transaction_date,
        data.notes,
        recordId,
        mosqueId,
      ]
    );

    const [updated] = await query('SELECT * FROM zakat_records WHERE id = ?', [recordId]);
    return successResponse(res, serializeZakatRow(updated[0]), 'Data zakat berhasil diperbarui.');
  } catch (err) {
    console.error('[ZAKAT/UPDATE]', err);
    return errorResponse(res, 'Gagal memperbarui data zakat.', 500);
  }
}

/** DELETE /api/mosques/:mosqueId/zakat/:recordId */
async function deleteZakatRecord(req, res) {
  try {
    const mosqueId = req.verifiedMosqueId || req.params.mosqueId;
    const { recordId } = req.params;
    const [result] = await query(
      'DELETE FROM zakat_records WHERE id = ? AND mosque_id = ?',
      [recordId, mosqueId]
    );
    if (!result.affectedRows) {
      return errorResponse(res, 'Data transaksi zakat tidak ditemukan.', 404);
    }
    return successResponse(res, { id: recordId }, 'Data zakat berhasil dihapus.');
  } catch (err) {
    console.error('[ZAKAT/DELETE]', err);
    return errorResponse(res, 'Gagal menghapus data zakat.', 500);
  }
}

module.exports = {
  getZakatRecords,
  createZakatRecord,
  updateZakatRecord,
  deleteZakatRecord,
};

