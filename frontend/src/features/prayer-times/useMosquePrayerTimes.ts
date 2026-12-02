import { useEffect, useMemo, useState } from 'react';
import type { Mosque } from '@/types';
import { findCityByMosqueProfile, resolveIndonesiaTimezone } from './indonesiaCities';
import { buildLocalFallbackSchedule, prayerApi } from './prayerApi';
import { getZonedClockAndDate } from './prayerTimeUtils';
import type { IndonesianTimezoneInfo, PrayerScheduleData } from './types';

export interface MosquePrayerLocationMeta {
  city: string;
  district: string | null;
  province: string;
  latitude: number | null;
  longitude: number | null;
  timezoneInfo: IndonesianTimezoneInfo;
  coordinateSource: 'mosque_coordinates' | 'mosque_city_fallback';
}

export interface UseMosquePrayerTimesResult {
  schedule: PrayerScheduleData | null;
  locationMeta: MosquePrayerLocationMeta | null;
  isLoading: boolean;
}

/**
 * Konteks B — Registered Mosque Context.
 * Murni menggunakan koordinat & profil lokasi masjid di database (tidak pernah mengakses GPS pengunjung).
 */
export function useMosquePrayerTimes(mosque?: Mosque | null): UseMosquePrayerTimesResult {
  const [schedule, setSchedule] = useState<PrayerScheduleData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const locationMeta = useMemo<MosquePrayerLocationMeta | null>(() => {
    if (!mosque) return null;

    const hasSavedCoords =
      typeof mosque.latitude === 'number' &&
      typeof mosque.longitude === 'number' &&
      Number.isFinite(mosque.latitude) &&
      Number.isFinite(mosque.longitude);

    const cityMatch = hasSavedCoords
      ? null
      : findCityByMosqueProfile(mosque.city, mosque.province);

    const effectiveLat = hasSavedCoords
      ? (mosque.latitude as number)
      : (cityMatch?.latitude ?? null);
    const effectiveLng = hasSavedCoords
      ? (mosque.longitude as number)
      : (cityMatch?.longitude ?? null);

    const timezoneInfo = resolveIndonesiaTimezone({
      latitude: effectiveLat,
      longitude: effectiveLng,
      province: mosque.province,
      explicitTimezone: mosque.timezone ?? undefined,
    });

    return {
      city: mosque.city,
      district: mosque.district ?? null,
      province: mosque.province,
      latitude: effectiveLat,
      longitude: effectiveLng,
      timezoneInfo,
      coordinateSource: hasSavedCoords ? 'mosque_coordinates' : 'mosque_city_fallback',
    };
  }, [mosque]);

  useEffect(() => {
    if (!mosque || !locationMeta) {
      setSchedule(null);
      return;
    }

    const controller = new AbortController();
    const tzIana = locationMeta.timezoneInfo.iana;
    const dateYmd = getZonedClockAndDate(Date.now(), tzIana).dateYmd;

    if (locationMeta.latitude !== null && locationMeta.longitude !== null) {
      setSchedule(
        buildLocalFallbackSchedule({
          latitude: locationMeta.latitude,
          longitude: locationMeta.longitude,
          timezone: tzIana,
          dateYmd,
        }),
      );
    }

    setIsLoading(true);
    prayerApi
      .fetchMosquePrayerTimes(mosque, dateYmd, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setSchedule(res.schedule);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [mosque, locationMeta]);

  return {
    schedule,
    locationMeta,
    isLoading,
  };
}

