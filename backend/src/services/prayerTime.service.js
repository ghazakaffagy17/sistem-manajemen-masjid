const {
  resolveIndonesiaTimezone,
  findNearestIndonesianCity,
} = require('../utils/indonesia-locations');

const PRAYER_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 jam
const REVERSE_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam
const MAX_CACHE_ENTRIES = 500;

const prayerCache = new Map();
const reverseGeocodeCache = new Map();

const HIJRI_MONTH_NAMES_ID = [
  'Muharam',
  'Safar',
  'Rabiulawal',
  'Rabiulakhir',
  'Jumadilawal',
  'Jumadilakhir',
  'Rajab',
  'Syakban',
  'Ramadan',
  'Syawal',
  'Zulkaidah',
  'Zulhijah',
];

function setBoundedCache(cache, key, value, ttlMs) {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) cache.delete(oldestKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

function getValidCache(cache, key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function getDateYmdInTimeZone(dateObj, timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(dateObj);
  const year = parts.find((p) => p.type === 'year')?.value || '2026';
  const month = parts.find((p) => p.type === 'month')?.value || '01';
  const day = parts.find((p) => p.type === 'day')?.value || '01';
  return `${year}-${month}-${day}`;
}

function formatGregorianDateID(dateYmd, timeZone) {
  const [year, month, day] = dateYmd.split('-').map(Number);
  const noonUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat('id-ID', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(noonUtc);
}

function formatHijriFallback(dateYmd, timeZone) {
  try {
    const [year, month, day] = dateYmd.split('-').map(Number);
    const noonUtc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    const supportedCalendars =
      typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('calendar') : [];
    const calendarId = supportedCalendars.includes('islamic-umalqura')
      ? 'islamic-umalqura'
      : supportedCalendars.includes('islamic-civil')
        ? 'islamic-civil'
        : 'islamic';

    const parts = new Intl.DateTimeFormat(`id-ID-u-ca-${calendarId}`, {
      timeZone,
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(noonUtc);

    const hDay = parseInt(parts.find((p) => p.type === 'day')?.value || '1', 10);
    const hMonthNum = parseInt(parts.find((p) => p.type === 'month')?.value || '1', 10);
    const hYear = parseInt(parts.find((p) => p.type === 'year')?.value || '1448', 10);
    const monthName = HIJRI_MONTH_NAMES_ID[(hMonthNum - 1 + 12) % 12] || 'Muharam';
    return {
      day: hDay,
      month_number: hMonthNum,
      month_name: monthName,
      year: hYear,
      formatted: `${hDay} ${monthName} ${hYear} H`,
    };
  } catch {
    return {
      day: 1,
      month_number: 1,
      month_name: 'Muharam',
      year: 1448,
      formatted: '1448 H',
    };
  }
}

function stripTimezoneSuffix(timeStr) {
  const match = /(\d{1,2}:\d{2})/.exec(String(timeStr || ''));
  if (!match) return '00:00';
  const [h, m] = match[1].split(':');
  return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
}

/**
 * Perhitungan astronomis deterministik berstandar Kemenag RI
 * (Subuh -20°, Isya -18°, Ashar Syafi'i +2 menit ihtiyati) sebagai fallback luring.
 */
function calculateKemenagAstronomicalPrayerTimes(year, month, day, lat, lng, tzOffsetHours) {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const JD =
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    B -
    1524.5 +
    (12 - tzOffsetHours) / 24;

  const d = JD - 2451545.0;
  const g = ((357.529 + 0.98560028 * d) % 360 + 360) % 360;
  const q = ((280.459 + 0.98564736 * d) % 360 + 360) % 360;
  const L = ((q + 1.915 * Math.sin(g * rad) + 0.02 * Math.sin(2 * g * rad)) % 360 + 360) % 360;
  const e = 23.439 - 0.00000036 * d;
  const RA = (Math.atan2(Math.cos(e * rad) * Math.sin(L * rad), Math.cos(L * rad)) * deg) / 15;
  const decl = Math.asin(Math.sin(e * rad) * Math.sin(L * rad)) * deg;

  let eqt = q / 15 - ((RA % 24 + 24) % 24);
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;

  const dhuhr = 12 + tzOffsetHours - lng / 15 - eqt;
  const hourAngle = (alpha) => {
    const cosVal =
      (Math.sin(alpha * rad) - Math.sin(lat * rad) * Math.sin(decl * rad)) /
      (Math.cos(lat * rad) * Math.cos(decl * rad));
    const clamped = Math.max(-1, Math.min(1, cosVal));
    return (Math.acos(clamped) * deg) / 15;
  };
  const asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(lat - decl) * rad))) * deg;

  const fmt = (hours, ihtiyatMin = 2) => {
    const totalMinutes = Math.round(hours * 60 + ihtiyatMin);
    const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
    const hh = Math.floor(wrapped / 60);
    const mm = wrapped % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  };

  const subuh = fmt(dhuhr - hourAngle(-20), 2);
  const subuhParts = subuh.split(':').map(Number);
  const imsakMin = ((subuhParts[0] * 60 + subuhParts[1] - 10) % 1440 + 1440) % 1440;
  const imsak = `${String(Math.floor(imsakMin / 60)).padStart(2, '0')}:${String(imsakMin % 60).padStart(2, '0')}`;

  return {
    imsak,
    subuh,
    terbit: fmt(dhuhr - hourAngle(-0.833), -2),
    zuhur: fmt(dhuhr, 2),
    asar: fmt(dhuhr + hourAngle(asrAlt), 2),
    magrib: fmt(dhuhr + hourAngle(-0.833), 2),
    isya: fmt(dhuhr + hourAngle(-18), 2),
  };
}

function normalizeProvinceName(rawProvince) {
  const clean = String(rawProvince || '').trim();
  if (!clean) return '';
  const lower = clean.toLowerCase();
  if (lower === 'jakarta' || lower === 'daerah khusus ibukota jakarta') return 'DKI Jakarta';
  if (lower === 'yogyakarta' || lower === 'daerah istimewa yogyakarta') return 'DI Yogyakarta';
  return clean;
}

function normalizeCityName(rawCity, rawProvince) {
  const clean = String(rawCity || '').trim();
  if (!clean) return '';
  if (rawProvince === 'DKI Jakarta' && !/^jakarta/i.test(clean)) {
    return `Jakarta ${clean}`;
  }
  return clean;
}

/**
 * Reverse geocode koordinat pengunjung ke Kabupaten/Kota & Provinsi di Indonesia.
 * Menggunakan BigDataCloud (<1s) dengan fallback Haversine ke katalog kota Indonesia.
 */
async function reverseGeocodeCoordinates(latitude, longitude, fetchImpl = fetch) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    const err = new Error('Koordinat latitude dan longitude tidak valid.');
    err.status = 400;
    throw err;
  }

  const cacheKey = `${lat.toFixed(2)}:${lng.toFixed(2)}`;
  const cached = getValidCache(reverseGeocodeCache, cacheKey);
  if (cached) return cached;

  const nearest = findNearestIndonesianCity(lat, lng);
  let resolved = null;

  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(3)}&longitude=${lng.toFixed(3)}&localityLanguage=id`;
    const response = await fetchImpl(url, {
      signal: AbortSignal.timeout(3500),
      headers: { Accept: 'application/json' },
    });

    if (response.ok) {
      const json = await response.json();
      const admins = Array.isArray(json?.localityInfo?.administrative)
        ? json.localityInfo.administrative
        : [];
      const provEntry = admins.find((a) => Number(a?.adminLevel) === 4);
      const regencyEntry = admins.find((a) => Number(a?.adminLevel) === 5);

      const province = normalizeProvinceName(
        provEntry?.name || json?.principalSubdivision || nearest?.province || '',
      );
      let city = normalizeCityName(
        regencyEntry?.name || json?.city || json?.locality || nearest?.city || '',
        province,
      );

      // Pastikan format Kota/Kabupaten rapi jika tersedia di katalog
      if (nearest && nearest.distanceKm <= 25 && city.toLowerCase() === nearest.city.replace(/^(Kota|Kabupaten)\s+/i, '').toLowerCase()) {
        city = nearest.city;
      }

      const district = String(json?.locality || '').trim() || null;
      const tz = resolveIndonesiaTimezone({ latitude: lat, longitude: lng, province });

      resolved = {
        city: city || nearest?.city || 'Lokasi Koordinat',
        province: province || nearest?.province || 'Indonesia',
        district,
        country_code: String(json?.countryCode || 'ID'),
        latitude: Number(lat.toFixed(4)),
        longitude: Number(lng.toFixed(4)),
        timezone: tz.iana,
        timezone_code: tz.code,
        utc_offset: tz.utcOffset,
        provider: 'bigdatacloud',
      };
    }
  } catch {
    // Fallback ke nearest Indonesian city di bawah
  }

  if (!resolved) {
    const tz = resolveIndonesiaTimezone({
      latitude: lat,
      longitude: lng,
      province: nearest?.province,
    });
    resolved = {
      city: nearest?.city || 'Lokasi Koordinat',
      province: nearest?.province || 'Indonesia',
      district: null,
      country_code: 'ID',
      latitude: Number(lat.toFixed(4)),
      longitude: Number(lng.toFixed(4)),
      timezone: tz.iana,
      timezone_code: tz.code,
      utc_offset: tz.utcOffset,
      provider: 'indonesia_catalog_fallback',
    };
  }

  setBoundedCache(reverseGeocodeCache, cacheKey, resolved, REVERSE_CACHE_TTL_MS);
  return resolved;
}

/**
 * Mengambil jadwal salat 5 waktu berbasis koordinat geografis menggunakan metode Kemenag RI.
 */
async function getPrayerTimesByCoordinates(
  { latitude, longitude, date, timezone, province },
  fetchImpl = fetch,
) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    const err = new Error('Koordinat latitude dan longitude tidak valid.');
    err.status = 400;
    throw err;
  }

  const tzInfo = resolveIndonesiaTimezone({
    latitude: lat,
    longitude: lng,
    province,
    explicitTimezone: timezone,
  });

  const dateYmd =
    typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date.trim())
      ? date.trim()
      : getDateYmdInTimeZone(new Date(), tzInfo.iana);

  const cacheKey = `${lat.toFixed(3)}:${lng.toFixed(3)}:${dateYmd}:${tzInfo.iana}`;
  const cached = getValidCache(prayerCache, cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  const [yearStr, monthStr, dayStr] = dateYmd.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  let timings = null;
  let hijri = null;
  let source = 'kemenag_aladhan_api';
  let methodName = 'Kementerian Agama Republik Indonesia';

  try {
    const aladhanDate = `${dayStr}-${monthStr}-${yearStr}`;
    const url = `https://api.aladhan.com/v1/timings/${aladhanDate}?latitude=${lat.toFixed(5)}&longitude=${lng.toFixed(5)}&method=20&tune=0,2,0,2,2,2,0,2,0&timezonestring=${encodeURIComponent(tzInfo.iana)}`;
    const response = await fetchImpl(url, {
      signal: AbortSignal.timeout(4500),
      headers: { Accept: 'application/json' },
    });

    if (response.ok) {
      const json = await response.json();
      const t = json?.data?.timings;
      if (t?.Fajr && t?.Dhuhr && t?.Asr && t?.Maghrib && t?.Isha) {
        timings = {
          imsak: stripTimezoneSuffix(t.Imsak),
          subuh: stripTimezoneSuffix(t.Fajr),
          terbit: stripTimezoneSuffix(t.Sunrise),
          zuhur: stripTimezoneSuffix(t.Dhuhr),
          asar: stripTimezoneSuffix(t.Asr),
          magrib: stripTimezoneSuffix(t.Maghrib),
          isya: stripTimezoneSuffix(t.Isha),
        };
        methodName = json?.data?.meta?.method?.name || methodName;

        const h = json?.data?.date?.hijri;
        if (h?.day && h?.month?.number && h?.year) {
          const hDay = parseInt(h.day, 10);
          const hMonthNum = parseInt(h.month.number, 10);
          const hYear = parseInt(h.year, 10);
          const monthName = HIJRI_MONTH_NAMES_ID[(hMonthNum - 1 + 12) % 12] || h.month.en;
          hijri = {
            day: hDay,
            month_number: hMonthNum,
            month_name: monthName,
            year: hYear,
            formatted: `${hDay} ${monthName} ${hYear} H`,
          };
        }
      }
    }
  } catch {
    // Gunakan kalkulasi astronomis Kemenag RI di bawah
  }

  if (!timings) {
    source = 'kemenag_astronomical_fallback';
    methodName = 'Kementerian Agama RI (Kalkulasi Astronomis Luring)';
    timings = calculateKemenagAstronomicalPrayerTimes(
      year,
      month,
      day,
      lat,
      lng,
      tzInfo.utcOffsetHours,
    );
  }

  if (!hijri) {
    hijri = formatHijriFallback(dateYmd, tzInfo.iana);
  }

  const result = {
    date: dateYmd,
    gregorian_formatted: formatGregorianDateID(dateYmd, tzInfo.iana),
    hijri,
    latitude: Number(lat.toFixed(6)),
    longitude: Number(lng.toFixed(6)),
    timezone: tzInfo.iana,
    timezone_code: tzInfo.code,
    utc_offset: tzInfo.utcOffset,
    method: methodName,
    source,
    cached: false,
    timings,
  };

  setBoundedCache(prayerCache, cacheKey, result, PRAYER_CACHE_TTL_MS);
  return result;
}

module.exports = {
  getPrayerTimesByCoordinates,
  reverseGeocodeCoordinates,
  calculateKemenagAstronomicalPrayerTimes,
};

