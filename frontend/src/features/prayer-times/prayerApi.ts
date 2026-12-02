import { axiosClient } from '@/services/api/axiosClient';
import type { ApiEnvelope, Mosque } from '@/types';
import {
  findCityByMosqueProfile,
  findNearestIndonesianCity,
  resolveIndonesiaTimezone,
} from './indonesiaCities';
import {
  calculateKemenagPrayerTimesFallback,
  formatHijriDateFallback,
  getZonedClockAndDate,
} from './prayerTimeUtils';
import type {
  IndonesiaIanaTimezone,
  PrayerScheduleData,
  ResolvedMapsLocation,
} from './types';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const CACHE_TTL_MS = 30 * 60 * 1000;
const scheduleCache = new Map<string, CacheEntry<PrayerScheduleData>>();

function getCachedSchedule(key: string): PrayerScheduleData | null {
  const entry = scheduleCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    scheduleCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCachedSchedule(key: string, data: PrayerScheduleData): void {
  if (scheduleCache.size > 100) {
    const first = scheduleCache.keys().next().value;
    if (first !== undefined) scheduleCache.delete(first);
  }
  scheduleCache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

export function buildLocalFallbackSchedule(params: {
  latitude: number;
  longitude: number;
  timezone: IndonesiaIanaTimezone;
  dateYmd?: string;
}): PrayerScheduleData {
  const tzInfo = resolveIndonesiaTimezone({
    latitude: params.latitude,
    longitude: params.longitude,
    explicitTimezone: params.timezone,
  });
  const nowSnapshot = getZonedClockAndDate(Date.now(), tzInfo.iana);
  const dateYmd = params.dateYmd ?? nowSnapshot.dateYmd;
  const [y, m, d] = dateYmd.split('-').map(Number);
  const noonUtcMs = Date.UTC(y, m - 1, d, 12, 0, 0);
  const targetSnapshot = getZonedClockAndDate(noonUtcMs, tzInfo.iana);

  return {
    date: dateYmd,
    gregorian_formatted: targetSnapshot.gregorianFormatted,
    hijri: formatHijriDateFallback(noonUtcMs, tzInfo.iana),
    latitude: params.latitude,
    longitude: params.longitude,
    timezone: tzInfo.iana,
    timezone_code: tzInfo.code,
    utc_offset: tzInfo.utcOffset,
    method: 'Kementerian Agama RI (Kalkulasi Lokal)',
    source: 'client_kemenag_fallback',
    timings: calculateKemenagPrayerTimesFallback(
      y,
      m,
      d,
      params.latitude,
      params.longitude,
      tzInfo.iana,
    ),
  };
}

export interface ReverseGeocodeResult {
  city: string;
  province: string;
  district: string | null;
  latitude: number;
  longitude: number;
  timezone: IndonesiaIanaTimezone;
  timezone_code: 'WIB' | 'WITA' | 'WIT';
}

export const prayerApi = {
  async fetchPrayerTimesByCoords(
    params: {
      latitude: number;
      longitude: number;
      timezone: IndonesiaIanaTimezone;
      province?: string;
      dateYmd?: string;
    },
    signal?: AbortSignal,
  ): Promise<PrayerScheduleData> {
    const tzInfo = resolveIndonesiaTimezone({
      latitude: params.latitude,
      longitude: params.longitude,
      province: params.province,
      explicitTimezone: params.timezone,
    });
    const dateYmd = params.dateYmd ?? getZonedClockAndDate(Date.now(), tzInfo.iana).dateYmd;
    const cacheKey = `visitor:${params.latitude.toFixed(3)}:${params.longitude.toFixed(3)}:${dateYmd}:${tzInfo.iana}`;

    const cached = getCachedSchedule(cacheKey);
    if (cached) return cached;

    try {
      const res = await axiosClient.get<ApiEnvelope<PrayerScheduleData>>('/public/prayer-times', {
        params: {
          lat: Number(params.latitude.toFixed(3)),
          lng: Number(params.longitude.toFixed(3)),
          date: dateYmd,
          tz: tzInfo.iana,
          province: params.province,
        },
        signal,
        timeout: 6500,
      });
      if (res.data?.data?.timings?.subuh) {
        setCachedSchedule(cacheKey, res.data.data);
        return res.data.data;
      }
    } catch (err) {
      if (signal?.aborted) throw err;
    }

    const fallback = buildLocalFallbackSchedule({
      latitude: params.latitude,
      longitude: params.longitude,
      timezone: tzInfo.iana,
      dateYmd,
    });
    setCachedSchedule(cacheKey, fallback);
    return fallback;
  },

  async fetchMosquePrayerTimes(
    mosque: Mosque,
    dateYmd?: string,
    signal?: AbortSignal,
  ): Promise<{
    schedule: PrayerScheduleData;
    coordinateSource: 'mosque_coordinates' | 'mosque_city_fallback';
    latitude: number;
    longitude: number;
  }> {
    const hasSavedCoords =
      typeof mosque.latitude === 'number' &&
      typeof mosque.longitude === 'number' &&
      Number.isFinite(mosque.latitude) &&
      Number.isFinite(mosque.longitude);

    const cityFallback = findCityByMosqueProfile(mosque.city, mosque.province);
    const effectiveLat = hasSavedCoords
      ? (mosque.latitude as number)
      : (cityFallback?.latitude ?? -6.1865);
    const effectiveLng = hasSavedCoords
      ? (mosque.longitude as number)
      : (cityFallback?.longitude ?? 106.8341);
    const tzInfo = resolveIndonesiaTimezone({
      latitude: hasSavedCoords ? effectiveLat : cityFallback?.latitude ?? null,
      longitude: hasSavedCoords ? effectiveLng : cityFallback?.longitude ?? null,
      province: mosque.province,
      explicitTimezone: mosque.timezone ?? undefined,
    });
    const resolvedDate = dateYmd ?? getZonedClockAndDate(Date.now(), tzInfo.iana).dateYmd;
    const coordinateSource = hasSavedCoords ? 'mosque_coordinates' : 'mosque_city_fallback';

    const cacheKey = `mosque:${mosque.id}:${effectiveLat.toFixed(3)}:${effectiveLng.toFixed(3)}:${resolvedDate}:${tzInfo.iana}`;
    const cached = getCachedSchedule(cacheKey);
    if (cached) {
      return {
        schedule: cached,
        coordinateSource,
        latitude: effectiveLat,
        longitude: effectiveLng,
      };
    }

    try {
      const res = await axiosClient.get<
        ApiEnvelope<PrayerScheduleData & { mosque?: { coordinate_source?: string } }>
      >(`/public/mosques/${mosque.id}/prayer-times`, {
        params: { date: resolvedDate },
        signal,
        timeout: 6500,
      });
      if (res.data?.data?.timings?.subuh) {
        setCachedSchedule(cacheKey, res.data.data);
        return {
          schedule: res.data.data,
          coordinateSource:
            res.data.data.mosque?.coordinate_source === 'mosque_coordinates'
              ? 'mosque_coordinates'
              : coordinateSource,
          latitude: res.data.data.latitude,
          longitude: res.data.data.longitude,
        };
      }
    } catch (err) {
      if (signal?.aborted) throw err;
    }

    const fallback = buildLocalFallbackSchedule({
      latitude: effectiveLat,
      longitude: effectiveLng,
      timezone: tzInfo.iana,
      dateYmd: resolvedDate,
    });
    setCachedSchedule(cacheKey, fallback);
    return {
      schedule: fallback,
      coordinateSource,
      latitude: effectiveLat,
      longitude: effectiveLng,
    };
  },

  async reverseGeocodeVisitorCoords(
    latitude: number,
    longitude: number,
    signal?: AbortSignal,
  ): Promise<ReverseGeocodeResult> {
    // Data minimization: kirim koordinat maksimal 3 desimal (~110m) untuk identifikasi kota/kabupaten
    const roundedLat = Number(latitude.toFixed(3));
    const roundedLng = Number(longitude.toFixed(3));

    try {
      const res = await axiosClient.get<ApiEnvelope<ReverseGeocodeResult>>(
        '/public/locations/reverse',
        {
          params: { lat: roundedLat, lng: roundedLng },
          signal,
          timeout: 5500,
        },
      );
      if (res.data?.data?.city) {
        return res.data.data;
      }
    } catch (err) {
      if (signal?.aborted) throw err;
    }

    const nearest = findNearestIndonesianCity(roundedLat, roundedLng);
    const tzInfo = resolveIndonesiaTimezone({
      latitude: roundedLat,
      longitude: roundedLng,
      province: nearest.province,
    });

    return {
      city: nearest.city,
      province: nearest.province,
      district: null,
      latitude: roundedLat,
      longitude: roundedLng,
      timezone: tzInfo.iana,
      timezone_code: tzInfo.code,
    };
  },

  async resolveGoogleMapsLink(url: string): Promise<ResolvedMapsLocation> {
    const res = await axiosClient.post<ApiEnvelope<ResolvedMapsLocation>>(
      '/public/locations/resolve-maps-url',
      { url: url.trim() },
      { timeout: 10000 },
    );
    return res.data.data;
  },
};

