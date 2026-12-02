const ALLOWED_GOOGLE_MAPS_HOSTS = new Set([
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

export interface ParsedMapsCoordinates {
  latitude: number;
  longitude: number;
  matchedBy: string;
}

export function isValidGeoCoordinates(lat: number, lng: number): boolean {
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

export function validateGoogleMapsUrlClient(rawUrl: string): { valid: boolean; error?: string; isShortLink?: boolean } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Masukkan tautan Google Maps masjid terlebih dahulu.' };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Format URL tidak valid. Pastikan diawali dengan https://.' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, error: 'URL harus menggunakan protokol http atau https.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_GOOGLE_MAPS_HOSTS.has(host)) {
    return {
      valid: false,
      error: 'Gunakan tautan resmi Google Maps (google.com/maps, maps.google.com, atau maps.app.goo.gl).',
    };
  }

  return {
    valid: true,
    isShortLink: SHORT_MAPS_HOSTS.has(host),
  };
}

function parseDms(deg: string, min: string, sec: string, hemi: string): number {
  const decimal = Number(deg) + Number(min) / 60 + Number(sec) / 3600;
  const h = hemi.toUpperCase();
  return h === 'S' || h === 'W' ? -decimal : decimal;
}

export function parseCoordinatesFromGoogleMapsUrl(rawUrl: string): ParsedMapsCoordinates | null {
  const input = rawUrl.trim();
  if (!input) return null;

  let decoded = input;
  try {
    decoded = decodeURIComponent(input);
  } catch {
    decoded = input;
  }

  const pinMatch = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(decoded);
  if (pinMatch) {
    const lat = Number(pinMatch[1]);
    const lng = Number(pinMatch[2]);
    if (isValidGeoCoordinates(lat, lng)) {
      return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: 'pin_3d4d' };
    }
  }

  const atMatch = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(decoded);
  if (atMatch) {
    const lat = Number(atMatch[1]);
    const lng = Number(atMatch[2]);
    if (isValidGeoCoordinates(lat, lng)) {
      return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: 'at_viewport' };
    }
  }

  try {
    const urlObj = new URL(input);
    for (const key of ['q', 'query', 'll', 'center', 'destination']) {
      const val = urlObj.searchParams.get(key);
      if (!val) continue;
      const m = /(?:loc:)?\s*(-?\d+(?:\.\d+)?)\s*[,+\s]\s*(-?\d+(?:\.\d+)?)/.exec(val);
      if (m) {
        const lat = Number(m[1]);
        const lng = Number(m[2]);
        if (isValidGeoCoordinates(lat, lng)) {
          return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: `query_${key}` };
        }
      }
    }
  } catch {
    // ignore URL parse error for partial paths
  }

  const dmsRegex = /(\d{1,3})[°]\s*(\d{1,2})['′]\s*(\d{1,2}(?:\.\d+)?)["″]\s*([NS])\s*[,\s+]*(\d{1,3})[°]\s*(\d{1,2})['′]\s*(\d{1,2}(?:\.\d+)?)["″]\s*([EW])/i;
  const dmsMatch = dmsRegex.exec(decoded);
  if (dmsMatch) {
    const lat = parseDms(dmsMatch[1], dmsMatch[2], dmsMatch[3], dmsMatch[4]);
    const lng = parseDms(dmsMatch[5], dmsMatch[6], dmsMatch[7], dmsMatch[8]);
    if (isValidGeoCoordinates(lat, lng)) {
      return { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)), matchedBy: 'dms' };
    }
  }

  return null;
}

