const { v4: uuidv4 } = require('uuid');
const { query } = require('../../database/db');
const { successResponse, errorResponse } = require('../../utils/response');
const { resolveStatusByTime } = require('../activities/activity.controller');
const {
  resolveIndonesiaTimezone,
  searchIndonesianCities,
  findIndonesianCityByName,
} = require('../../utils/indonesia-locations');
const {
  getPrayerTimesByCoordinates,
  reverseGeocodeCoordinates,
} = require('../../services/prayerTime.service');
const { resolveGoogleMapsUrl } = require('../../services/googleMaps.service');

/** GET /api/public/mosques — Daftar masjid untuk portal publik */
async function getPublicMosques(req, res) {
  try {
    const { search = '', type, city } = req.query;
    const params = [1, 1];
    let where = 'WHERE is_active = ? AND is_verified = ? AND deleted_at IS NULL';

    if (search) { where += ' AND name LIKE ?'; params.push(`%${search}%`); }
    if (type) { where += ' AND type = ?'; params.push(type); }
    if (city) { where += ' AND city LIKE ?'; params.push(`%${city}%`); }

    const [rows] = await query(
      `SELECT id,name,type,address,city,district,province,phone,email,website,google_maps_url,latitude,longitude,timezone,takmir_leader,bank_account,bank_name,qris_image,zakat_qris_image,description,follower_count,created_at
       FROM mosques ${where} ORDER BY name ASC`,
      params
    );
    return successResponse(res, rows);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil daftar masjid.', 500);
  }
}

const MOSQUE_ALIASES = {
  'msq_01': 'seed-mosque-alfalah-0001',
  'msq_02': 'seed-mosque-ululalbab-02',
  'msq_03': 'seed-mosque-darulhuda-03',
};

/** GET /api/public/mosques/:mosqueId */
async function getPublicMosqueProfile(req, res) {
  try {
    let mosqueId = req.params.mosqueId;
    if (MOSQUE_ALIASES[mosqueId]) mosqueId = MOSQUE_ALIASES[mosqueId];

    const [rows] = await query(
      `SELECT id,name,type,address,city,district,province,postal_code,phone,email,website,
              google_maps_url,latitude,longitude,timezone,
              founded_year,takmir_leader,bank_account,bank_name,qris_image,zakat_qris_image,description,follower_count
       FROM mosques WHERE id = ? AND is_active = 1 AND deleted_at IS NULL`,
      [mosqueId]
    );
    if (!rows.length) return errorResponse(res, 'Masjid tidak ditemukan.', 404);
    return successResponse(res, rows[0]);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil profil masjid.', 500);
  }
}

/** GET /api/public/mosques/:mosqueId/activities */
async function getPublicActivities(req, res) {
  try {
    const [rows] = await query(
      `SELECT id,mosque_id,title,category,date,time_start,time_end,time_label,location,speaker,description,target_audience,status,is_public
       FROM activities WHERE mosque_id = ? AND is_public = 1 AND deleted_at IS NULL
       ORDER BY date ASC`,
      [req.params.mosqueId]
    );
    const now = new Date();
    const mapped = rows.map((row) => ({
      ...row,
      status: resolveStatusByTime(
        row.time_label || row.time_start,
        row.status,
        row.time_start,
        row.time_end,
        now,
        row.date
      ),
    }));
    return successResponse(res, mapped);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil kegiatan.', 500);
  }
}

/** GET /api/public/mosques/:mosqueId/announcements */
async function getPublicAnnouncements(req, res) {
  try {
    const [rows] = await query(
      `SELECT id,mosque_id,title,content,author,category,is_pinned,is_public,created_at
       FROM announcements WHERE mosque_id = ? AND is_public = 1 AND deleted_at IS NULL
       ORDER BY is_pinned DESC, created_at DESC LIMIT 20`,
      [req.params.mosqueId]
    );
    return successResponse(res, rows);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil pengumuman.', 500);
  }
}

/** GET /api/public/mosques/:mosqueId/schedules */
async function getPublicSchedules(req, res) {
  try {
    const { date_from, date_to } = req.query;
    const params = [req.params.mosqueId];
    let where = 'WHERE mosque_id = ? AND deleted_at IS NULL';
    if (date_from) { where += ' AND schedule_date >= ?'; params.push(date_from); }
    if (date_to) { where += ' AND schedule_date <= ?'; params.push(date_to); }

    const [rows] = await query(
      `SELECT id,mosque_id,officer_name,officer_type,prayer_time,schedule_date,time_start,notes,status
       FROM prayer_schedules ${where} ORDER BY schedule_date ASC, prayer_time ASC`,
      params
    );
    return successResponse(res, rows);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil jadwal imam/muazin.', 500);
  }
}

/** GET /api/public/mosques/:mosqueId/study-sessions */
async function getPublicStudySessions(req, res) {
  try {
    const [rows] = await query(
      `SELECT id,mosque_id,ustaz_name,title,category,session_date,time_start,time_end,location,description,is_public,status
       FROM study_sessions WHERE mosque_id = ? AND is_public = 1 AND deleted_at IS NULL
       ORDER BY session_date ASC`,
      [req.params.mosqueId]
    );
    return successResponse(res, rows);
  } catch (err) {
    return errorResponse(res, 'Gagal mengambil jadwal kajian.', 500);
  }
}

const ZAKAT_TYPE_FINANCE_LABELS = {
  FITRAH: 'Zakat Fitrah',
  MAL: 'Zakat Maal',
  FIDYAH: 'Fidyah',
  INFAQ_ZAKAT: 'Wakaf & Infaq ZIS',
};

async function notifyMosqueAdminsAutoDonation(mosqueId, title, message, refId) {
  try {
    const [admins] = await query(
      `SELECT id FROM users WHERE mosque_id = ? AND role = 'ADMIN_MASJID' AND is_active = 1 AND deleted_at IS NULL`,
      [mosqueId]
    );
    for (const admin of admins) {
      await query(
        `INSERT INTO notifications (user_id, mosque_id, type, title, message, ref_id)
         VALUES (?, ?, 'general', ?, ?, ?)`,
        [admin.id, mosqueId, title, message, refId]
      );
    }
  } catch (err) {
    console.warn('[PUBLIC/AUTO_DONATION_NOTIF]', err.message);
  }
}

/** POST /api/public/mosques/:mosqueId/auto-donations/infaq — Pencatatan otomatis scan QRIS / transfer Infaq & Sedekah */
async function createPublicAutoInfaq(req, res) {
  try {
    let mosqueId = req.params.mosqueId;
    if (MOSQUE_ALIASES[mosqueId]) mosqueId = MOSQUE_ALIASES[mosqueId];

    const [mosques] = await query(
      'SELECT id, name FROM mosques WHERE id = ? AND is_active = 1 AND deleted_at IS NULL LIMIT 1',
      [mosqueId]
    );
    if (!mosques.length) {
      return errorResponse(res, 'Masjid tidak ditemukan atau tidak aktif.', 404);
    }

    const {
      donor_name,
      category = 'Infaq Kotak Jumat',
      payment_method = 'Scan QRIS Infaq',
      amount,
      description = '',
    } = req.body;

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return errorResponse(res, 'Nominal donasi harus berupa angka lebih dari 0.', 400);
    }

    const cleanCategory = String(category || 'Infaq & Sedekah').trim().slice(0, 100) || 'Infaq & Sedekah';
    const cleanMethod = String(payment_method || 'Scan QRIS').trim().slice(0, 80) || 'Scan QRIS';
    const cleanDonor = String(donor_name || 'Hamba Allah').trim().slice(0, 100) || 'Hamba Allah';
    const cleanNote = String(description || '').trim();

    const formattedDate = new Date().toISOString().slice(0, 10);
    const period = formattedDate.replace(/-/g, '').slice(0, 6);
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const receiptNumber = `AUTO-INF-${period}-${randomSuffix}`;
    const financeId = uuidv4();

    const finalDescription = cleanNote
      ? `[Otomatis via ${cleanMethod}] ${cleanNote} — Donatur: ${cleanDonor}`
      : `[Otomatis via ${cleanMethod}] ${cleanCategory} — Donatur: ${cleanDonor}`;
    const recordedBy = `Otomatis (${cleanMethod})`.slice(0, 150);

    await query(
      `INSERT INTO finances (id, mosque_id, type, category, amount, date, description, recorded_by, receipt_number)
       VALUES (?, ?, 'income', ?, ?, ?, ?, ?, ?)`,
      [financeId, mosqueId, cleanCategory, numericAmount, formattedDate, finalDescription, recordedBy, receiptNumber]
    );

    await notifyMosqueAdminsAutoDonation(
      mosqueId,
      `Pemasukan Otomatis ${cleanCategory}`,
      `${cleanDonor} melakukan pembayaran ${cleanCategory} sebesar Rp ${numericAmount.toLocaleString('id-ID')} via ${cleanMethod}.`,
      financeId
    );

    const [created] = await query('SELECT * FROM finances WHERE id = ?', [financeId]);
    const row = created[0]
      ? { ...created[0], amount: parseFloat(created[0].amount) || 0 }
      : null;

    return successResponse(
      res,
      row,
      'Pembayaran Infaq & Sedekah berhasil dicatat otomatis ke daftar keuangan masjid.',
      201
    );
  } catch (err) {
    console.error('[PUBLIC/AUTO_INFAQ]', err);
    return errorResponse(res, 'Gagal mencatat transaksi infaq otomatis.', 500);
  }
}

/** POST /api/public/mosques/:mosqueId/auto-donations/zakat — Pencatatan otomatis scan QRIS / transfer Zakat & Wakaf */
async function createPublicAutoZakat(req, res) {
  try {
    let mosqueId = req.params.mosqueId;
    if (MOSQUE_ALIASES[mosqueId]) mosqueId = MOSQUE_ALIASES[mosqueId];

    const [mosques] = await query(
      'SELECT id, name FROM mosques WHERE id = ? AND is_active = 1 AND deleted_at IS NULL LIMIT 1',
      [mosqueId]
    );
    if (!mosques.length) {
      return errorResponse(res, 'Masjid tidak ditemukan atau tidak aktif.', 404);
    }

    const {
      person_name,
      zakat_type = 'FITRAH',
      family_members = 1,
      payment_channel = 'Scan QRIS Zakat',
      amount_idr,
      description = '',
      phone = null,
      period_label = 'Ramadhan 1447 H',
    } = req.body;

    const cleanType = String(zakat_type || 'FITRAH').toUpperCase();
    if (!['FITRAH', 'MAL', 'FIDYAH', 'INFAQ_ZAKAT'].includes(cleanType)) {
      return errorResponse(res, 'Jenis zakat harus FITRAH, MAL, FIDYAH, atau INFAQ_ZAKAT.', 400);
    }

    const numericAmount = Number(amount_idr);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return errorResponse(res, 'Nominal zakat harus berupa angka lebih dari 0.', 400);
    }

    const safePersonName = String(person_name || 'Muzakki Hamba Allah').trim().slice(0, 150) || 'Muzakki Hamba Allah';
    const safeSouls = Math.max(1, parseInt(family_members, 10) || 1);
    const cleanChannel = String(payment_channel || 'Scan QRIS Zakat').trim().slice(0, 80) || 'Scan QRIS Zakat';
    const cleanPeriod = String(period_label || 'Ramadhan 1447 H').trim().slice(0, 80) || 'Ramadhan 1447 H';
    const cleanNote = String(description || '').trim();
    const cleanPhone = phone ? String(phone).trim().slice(0, 30) : null;

    const formattedDate = new Date().toISOString().slice(0, 10);
    const period = formattedDate.replace(/-/g, '').slice(0, 6);
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const receiptNumber = `AUTO-ZKT-${period}-${randomSuffix}`;

    const zakatId = uuidv4();
    const financeId = uuidv4();
    const officerLabel = `Otomatis (${cleanChannel})`.slice(0, 150);
    const financeCategory = ZAKAT_TYPE_FINANCE_LABELS[cleanType] || 'Zakat & Wakaf';

    const zakatNotes = cleanNote
      ? `[Otomatis via ${cleanChannel}] ${cleanNote} (Ref: ${receiptNumber})`
      : `[Otomatis via ${cleanChannel}] Pembayaran ${financeCategory} (Ref: ${receiptNumber})`;

    await query(
      `INSERT INTO zakat_records (
        id, mosque_id, record_kind, zakat_type, period_label, person_name, family_members,
        phone, address, asnaf_category, payment_method, amount_idr, rice_kg,
        mal_subtype, gross_asset_idr, fidyah_days, officer_name, distribution_status,
        transaction_date, notes, created_by
      ) VALUES (?, ?, 'COLLECTION', ?, ?, ?, ?, ?, NULL, NULL, 'UANG', ?, 0, NULL, 0, 0, ?, 'DITERIMA', ?, ?, ?)`,
      [
        zakatId,
        mosqueId,
        cleanType,
        cleanPeriod,
        safePersonName,
        safeSouls,
        cleanPhone,
        numericAmount,
        officerLabel,
        formattedDate,
        zakatNotes,
        officerLabel,
      ]
    );

    const financeDescription = cleanNote
      ? `[Otomatis via ${cleanChannel}] ${cleanNote} — Muzakki: ${safePersonName}`
      : `[Otomatis via ${cleanChannel}] ${financeCategory} (${safeSouls} jiwa) — Muzakki: ${safePersonName}`;

    await query(
      `INSERT INTO finances (id, mosque_id, type, category, amount, date, description, recorded_by, receipt_number)
       VALUES (?, ?, 'income', ?, ?, ?, ?, ?, ?)`,
      [financeId, mosqueId, financeCategory, numericAmount, formattedDate, financeDescription, officerLabel, receiptNumber]
    );

    await notifyMosqueAdminsAutoDonation(
      mosqueId,
      `Penerimaan Otomatis ${financeCategory}`,
      `${safePersonName} menunaikan ${financeCategory} (${safeSouls} jiwa) sebesar Rp ${numericAmount.toLocaleString('id-ID')} via ${cleanChannel}.`,
      zakatId
    );

    const [createdZakat] = await query('SELECT * FROM zakat_records WHERE id = ?', [zakatId]);
    const [createdFinance] = await query('SELECT * FROM finances WHERE id = ?', [financeId]);

    return successResponse(
      res,
      {
        zakat_record: createdZakat[0]
          ? {
              ...createdZakat[0],
              family_members: parseInt(createdZakat[0].family_members, 10) || 1,
              amount_idr: parseFloat(createdZakat[0].amount_idr) || 0,
              rice_kg: parseFloat(createdZakat[0].rice_kg) || 0,
            }
          : null,
        finance_record: createdFinance[0]
          ? {
              ...createdFinance[0],
              amount: parseFloat(createdFinance[0].amount) || 0,
            }
          : null,
        receipt_number: receiptNumber,
      },
      'Pembayaran Zakat berhasil dicatat otomatis ke daftar Manajemen Zakat & Keuangan masjid.',
      201
    );
  } catch (err) {
    console.error('[PUBLIC/AUTO_ZAKAT]', err);
    return errorResponse(res, 'Gagal mencatat transaksi zakat otomatis.', 500);
  }
}

/**
 * GET /api/public/prayer-times?lat=...&lng=...&date=...&tz=...&province=...
 * Konteks Pengunjung Publik: jadwal salat Kemenag RI berbasis koordinat pengunjung.
 */
async function getPublicPrayerTimes(req, res) {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return errorResponse(res, 'Parameter koordinat lat dan lng wajib berupa angka geografis yang valid.', 400);
    }

    const data = await getPrayerTimesByCoordinates({
      latitude: lat,
      longitude: lng,
      date: req.query.date ? String(req.query.date) : undefined,
      timezone: req.query.tz ? String(req.query.tz) : undefined,
      province: req.query.province ? String(req.query.province) : undefined,
    });
    return successResponse(res, data);
  } catch (err) {
    console.error('[PUBLIC/PRAYER_TIMES]', err);
    return errorResponse(res, err.message || 'Gagal mengambil jadwal salat berdasarkan koordinat.', err.status || 500);
  }
}

/**
 * GET /api/public/mosques/:mosqueId/prayer-times?date=...
 * Konteks Masjid Terdaftar: jadwal salat murni mengikuti koordinat/lokasi masjid di database.
 */
async function getPublicMosquePrayerTimes(req, res) {
  try {
    let mosqueId = req.params.mosqueId;
    if (MOSQUE_ALIASES[mosqueId]) mosqueId = MOSQUE_ALIASES[mosqueId];

    const [rows] = await query(
      `SELECT id, name, city, district, province, google_maps_url, latitude, longitude, timezone
       FROM mosques
       WHERE id = ? AND is_active = 1 AND deleted_at IS NULL
       LIMIT 1`,
      [mosqueId],
    );
    if (!rows.length) {
      return errorResponse(res, 'Masjid tidak ditemukan atau tidak aktif.', 404);
    }

    const mosque = rows[0];
    const hasSavedCoords =
      mosque.latitude !== null &&
      mosque.latitude !== undefined &&
      mosque.longitude !== null &&
      mosque.longitude !== undefined &&
      Number.isFinite(Number(mosque.latitude)) &&
      Number.isFinite(Number(mosque.longitude));

    let effectiveLat = hasSavedCoords ? Number(mosque.latitude) : null;
    let effectiveLng = hasSavedCoords ? Number(mosque.longitude) : null;
    let coordinateSource = hasSavedCoords ? 'mosque_coordinates' : 'city_fallback';

    if (!hasSavedCoords) {
      const cityMatch = findIndonesianCityByName(mosque.city, mosque.province);
      if (cityMatch) {
        effectiveLat = cityMatch.latitude;
        effectiveLng = cityMatch.longitude;
      } else {
        return errorResponse(
          res,
          'Koordinat dan lokasi kota masjid belum tersedia untuk menghitung jadwal salat.',
          422,
        );
      }
    }

    const tzInfo = resolveIndonesiaTimezone({
      latitude: effectiveLat,
      longitude: effectiveLng,
      province: mosque.province,
      explicitTimezone: mosque.timezone,
    });

    const prayerData = await getPrayerTimesByCoordinates({
      latitude: effectiveLat,
      longitude: effectiveLng,
      date: req.query.date ? String(req.query.date) : undefined,
      timezone: tzInfo.iana,
      province: mosque.province,
    });

    return successResponse(res, {
      ...prayerData,
      mosque: {
        id: mosque.id,
        name: mosque.name,
        city: mosque.city,
        district: mosque.district || null,
        province: mosque.province,
        google_maps_url: mosque.google_maps_url || null,
        latitude: effectiveLat,
        longitude: effectiveLng,
        timezone: tzInfo.iana,
        timezone_code: tzInfo.code,
        coordinate_source: coordinateSource,
      },
    });
  } catch (err) {
    console.error('[PUBLIC/MOSQUE_PRAYER_TIMES]', err);
    return errorResponse(res, err.message || 'Gagal menghitung jadwal salat masjid.', err.status || 500);
  }
}

/**
 * GET /api/public/locations/reverse?lat=...&lng=...
 */
async function reverseGeocodeLocation(req, res) {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return errorResponse(res, 'Parameter koordinat lat dan lng tidak valid.', 400);
    }
    const location = await reverseGeocodeCoordinates(lat, lng);
    return successResponse(res, location);
  } catch (err) {
    console.error('[PUBLIC/REVERSE_GEOCODE]', err);
    return errorResponse(res, err.message || 'Gagal mengidentifikasi nama kota dari koordinat.', err.status || 500);
  }
}

/**
 * GET /api/public/locations/cities?q=...
 */
async function listIndonesianCities(req, res) {
  try {
    const q = req.query.q ? String(req.query.q) : '';
    const limit = req.query.limit ? Number(req.query.limit) : 50;
    const cities = searchIndonesianCities(q, limit);
    return successResponse(res, cities);
  } catch (err) {
    return errorResponse(res, 'Gagal memuat daftar kota Indonesia.', 500);
  }
}

/**
 * POST /api/public/locations/resolve-maps-url
 */
async function resolveMapsUrl(req, res) {
  try {
    const rawUrl = req.body?.url;
    const resolved = await resolveGoogleMapsUrl(rawUrl);
    return successResponse(res, resolved, 'Koordinat lokasi Google Maps berhasil diekstrak.');
  } catch (err) {
    if (err?.isUserError) {
      return errorResponse(res, err.message, 400);
    }
    console.error('[PUBLIC/RESOLVE_MAPS_URL]', err);
    return errorResponse(res, 'Gagal memproses tautan Google Maps.', 500);
  }
}

module.exports = {
  getPublicMosques,
  getPublicMosqueProfile,
  getPublicActivities,
  getPublicAnnouncements,
  getPublicSchedules,
  getPublicStudySessions,
  createPublicAutoInfaq,
  createPublicAutoZakat,
  getPublicPrayerTimes,
  getPublicMosquePrayerTimes,
  reverseGeocodeLocation,
  listIndonesianCities,
  resolveMapsUrl,
};

