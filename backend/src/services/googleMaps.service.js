const {
  resolveIndonesiaTimezone,
  findNearestIndonesianCity,
} = require('../utils/indonesia-locations');

const ALLOWED_MAPS_HOSTS = new Set([
  'google.com',
  'www.google.com',
  'maps.google.com',
  'google.co.id',
  'www.google.co.id',
  'maps.google.co.id',
  'maps.app.goo.gl',
  'goo.gl',
]);

const SHORT_MAPS_HOSTS = new Set(['maps.app.goo.gl', 'goo.gl']);

function createMapsError(message) {
  const err = new Error(message);
  err.isUserError = true;
  err.status = 400;
  return err;
}

function isValidCoordinates(lat, lng) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180 &&
    !(Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001)
  );
}

/**
 * Validasi ketat URL Google Maps dengan allowlist host (anti-SSRF).
 */
function validateGoogleMapsUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    throw createMapsError('Link Google Maps tidak boleh kosong.');
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw createMapsError('Format URL Google Maps tidak valid. Pastikan diawali dengan https://');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw createMapsError('URL Google Maps harus menggunakan protokol http atau https.');
  }

  if (parsed.username || parsed.password) {
    throw createMapsError('URL tidak diperbolehkan mengandung kredensial pengguna.');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!ALLOWED_MAPS_HOSTS.has(hostname)) {
    throw createMapsError(
      'Host URL tidak didukung. Gunakan tautan resmi Google Maps (google.com/maps, maps.google.com, atau maps.app.goo.gl).',
    );
  }

  if (hostname === 'goo.gl' && !parsed.pathname.startsWith('/maps')) {
    throw createMapsError('Tautan goo.gl harus berupa tautan lokasi Google Maps (/maps/...).');
  }

  return parsed;
}

function parseDmsCoordinate(deg, min, sec, hemisphere) {
  const d = Number(deg);
  const m = Number(min);
  const s = Number(sec);
  if (!Number.isFinite(d) || !Number.isFinite(m) || !Number.isFinite(s)) return NaN;
  const decimal = d + m / 60 + s / 3600;
  const hemi = String(hemisphere).toUpperCase();
  return hemi === 'S' || hemi === 'W' ? -decimal : decimal;
}

/**
 * Ekstrak latitude & longitude dari berbagai variasi URL Google Maps.
 */
function parseCoordinatesFromMapsUrl(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!input) return null;

  let decoded = input;
  try {
    decoded = decodeURIComponent(input);
  } catch {
    decoded = input;
  }

  // Prioritas 1: Pin tempat (!3dLAT!4dLNG)
  const pinMatch = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(decoded);
  if (pinMatch) {
    const lat = Number(pinMatch[1]);
    const lng = Number(pinMatch[2]);
    if (isValidCoordinates(lat, lng)) {
      return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: 'pin_3d4d' };
    }
  }

  // Prioritas 2: Viewport @LAT,LNG
  const atMatch = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(decoded);
  if (atMatch) {
    const lat = Number(atMatch[1]);
    const lng = Number(atMatch[2]);
    if (isValidCoordinates(lat, lng)) {
      return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: 'at_viewport' };
    }
  }

  // Prioritas 3: Query params (?q=lat,lng, ?ll=lat,lng, ?query=lat,lng, ?center=lat,lng, ?destination=lat,lng)
  try {
    const urlObj = new URL(input);
    for (const key of ['q', 'query', 'll', 'center', 'destination', 'daddr', 'saddr']) {
      const val = urlObj.searchParams.get(key);
      if (!val) continue;
      const qMatch = /(?:loc:)?\s*(-?\d+(?:\.\d+)?)\s*[,+\s]\s*(-?\d+(?:\.\d+)?)/.exec(val);
      if (qMatch) {
        const lat = Number(qMatch[1]);
        const lng = Number(qMatch[2]);
        if (isValidCoordinates(lat, lng)) {
          return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: `query_${key}` };
        }
      }
    }
  } catch {
    // lanjut ke pola path
  }

  // Prioritas 4: Path /maps/search/lat,lng atau /maps/place/lat,lng
  const pathMatch = /\/maps\/(?:search|place)\/(-?\d+(?:\.\d+)?)\s*[,+\s]\s*(-?\d+(?:\.\d+)?)/.exec(decoded);
  if (pathMatch) {
    const lat = Number(pathMatch[1]);
    const lng = Number(pathMatch[2]);
    if (isValidCoordinates(lat, lng)) {
      return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: 'path_coords' };
    }
  }

  // Prioritas 5: Format DMS (7°57'09.2"S 112°36'50.7"E)
  const dmsRegex = /(\d{1,3})[°]\s*(\d{1,2})['′]\s*(\d{1,2}(?:\.\d+)?)["″]\s*([NS])\s*[,\s+]*(\d{1,3})[°]\s*(\d{1,2})['′]\s*(\d{1,2}(?:\.\d+)?)["″]\s*([EW])/i;
  const dmsMatch = dmsRegex.exec(decoded);
  if (dmsMatch) {
    const lat = parseDmsCoordinate(dmsMatch[1], dmsMatch[2], dmsMatch[3], dmsMatch[4]);
    const lng = parseDmsCoordinate(dmsMatch[5], dmsMatch[6], dmsMatch[7], dmsMatch[8]);
    if (isValidCoordinates(lat, lng)) {
      return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: 'dms' };
    }
  }

  return null;
}

function extractPlaceNameFromUrl(urlStr) {
  try {
    const m = /\/maps\/place\/([^/?#]+)/i.exec(String(urlStr || ''));
    if (!m) return null;
    const raw = m[1].replace(/\+/g, ' ');
    const decoded = decodeURIComponent(raw).trim();
    return decoded || null;
  } catch {
    return null;
  }
}

function parseCoordinatesFromHtmlBody(htmlText) {
  if (!htmlText || typeof htmlText !== 'string') return null;

  const pinMatch = /(?:!|\\u0021|\\!)3d(-?\d+\.\d+)(?:!|\\u0021|\\!)4d(-?\d+\.\d+)/i.exec(htmlText);
  if (pinMatch) {
    const lat = Number(pinMatch[1]);
    const lng = Number(pinMatch[2]);
    if (isValidCoordinates(lat, lng)) {
      return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: 'html_pin' };
    }
  }

  const jsonCoordsMatch = /\[\s*null\s*,\s*null\s*,\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*\]/.exec(htmlText);
  if (jsonCoordsMatch) {
    const lat = Number(jsonCoordsMatch[1]);
    const lng = Number(jsonCoordsMatch[2]);
    if (isValidCoordinates(lat, lng)) {
      return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: 'html_array' };
    }
  }

  // Format APP_INITIALIZATION_STATE: [[[scale, longitude, latitude], ...]]
  const initStateMatch = /\[\[\[\d+(?:\.\d+)?,\s*(-?\d+\.\d+),\s*(-?\d+\.\d+)\]/.exec(htmlText);
  if (initStateMatch) {
    const lng = Number(initStateMatch[1]);
    const lat = Number(initStateMatch[2]);
    if (isValidCoordinates(lat, lng)) {
      return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: 'html_init_state' };
    }
  }

  const metaCenterMatch = /center=(-?\d+\.\d+)(?:%2C|,)\s*(-?\d+\.\d+)/i.exec(htmlText);
  if (metaCenterMatch) {
    const lat = Number(metaCenterMatch[1]);
    const lng = Number(metaCenterMatch[2]);
    if (isValidCoordinates(lat, lng)) {
      return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: 'html_meta' };
    }
  }

  return parseCoordinatesFromMapsUrl(htmlText);
}

/**
 * Resolve tautan Google Maps (termasuk short link maps.app.goo.gl / goo.gl)
 * dengan proteksi SSRF (allowlist redirect per hop).
 */
async function resolveGoogleMapsUrl(rawUrl, fetchImpl = fetch) {
  const initialUrl = validateGoogleMapsUrl(rawUrl);
  let resolvedUrl = initialUrl.toString();
  let coords = parseCoordinatesFromMapsUrl(resolvedUrl);

  const shouldFollow = !coords || SHORT_MAPS_HOSTS.has(initialUrl.hostname.toLowerCase());
  if (!coords && shouldFollow) {
    let currentUrl = initialUrl.toString();
    for (let hop = 0; hop < 5; hop++) {
      let response;
      try {
        response = await fetchImpl(currentUrl, {
          method: 'GET',
          redirect: 'manual',
          signal: AbortSignal.timeout(8000),
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; IMARUNA-Mosque-Verifier/1.0)',
            Accept: 'text/html,application/xhtml+xml',
            'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8',
          },
        });
      } catch (err) {
        throw createMapsError(
          `Gagal menghubungi tautan Google Maps (${err.message || 'timeout'}). Anda dapat menempelkan link Google Maps lengkap yang memuat @latitude,longitude atau memilih pin peta secara manual.`,
        );
      }

      if (response.status >= 300 && response.status < 400) {
        const locationHeader = response.headers.get('location');
        if (!locationHeader) break;
        const nextUrlObj = validateGoogleMapsUrl(new URL(locationHeader, currentUrl).toString());
        currentUrl = nextUrlObj.toString();
        resolvedUrl = currentUrl;
        coords = parseCoordinatesFromMapsUrl(resolvedUrl);
        if (coords) break;
        continue;
      }

      const contentType = String(response.headers.get('content-type') || '');
      if (response.ok && contentType.includes('text/html')) {
        const rawText = await response.text();
        const slicedHtml = rawText.slice(0, 600 * 1024);
        coords = parseCoordinatesFromHtmlBody(slicedHtml);
      }
      break;
    }
  }

  if (!coords) {
    throw createMapsError(
      'Koordinat tidak ditemukan pada tautan Google Maps tersebut. Silakan buka lokasi di Google Maps lalu salin URL lengkap yang mengandung koordinat (@lat,lng), atau pilih pin di peta interaktif.',
    );
  }

  const timezone = resolveIndonesiaTimezone({
    latitude: coords.latitude,
    longitude: coords.longitude,
  });
  const nearestCity = findNearestIndonesianCity(coords.latitude, coords.longitude);

  return {
    original_url: initialUrl.toString(),
    resolved_url: resolvedUrl,
    place_name: extractPlaceNameFromUrl(resolvedUrl),
    latitude: coords.latitude,
    longitude: coords.longitude,
    matched_by: coords.matchedBy,
    timezone: timezone.iana,
    timezone_code: timezone.code,
    utc_offset: timezone.utcOffset,
    nearest_city: nearestCity
      ? {
          city: nearestCity.city,
          province: nearestCity.province,
          distance_km: nearestCity.distanceKm,
        }
      : null,
  };
}

module.exports = {
  ALLOWED_MAPS_HOSTS,
  validateGoogleMapsUrl,
  parseCoordinatesFromMapsUrl,
  parseCoordinatesFromHtmlBody,
  resolveGoogleMapsUrl,
};

