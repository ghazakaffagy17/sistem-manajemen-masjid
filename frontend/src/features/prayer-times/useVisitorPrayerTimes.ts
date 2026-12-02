import { useCallback, useEffect, useState } from 'react';
import { isValidIndonesiaTimezone } from './indonesiaCities';
import { buildLocalFallbackSchedule, prayerApi } from './prayerApi';
import { getZonedClockAndDate } from './prayerTimeUtils';
import type {
  IndonesianCityOption,
  PrayerScheduleData,
  VisitorLocation,
  VisitorPermissionState,
} from './types';

export const VISITOR_LOCATION_STORAGE_KEY = 'imaruna_public_visitor_location_v1';

function readStoredVisitorLocation(): VisitorLocation | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(VISITOR_LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<VisitorLocation>;
    if (
      typeof parsed.city === 'string' &&
      parsed.city.trim().length > 0 &&
      typeof parsed.province === 'string' &&
      typeof parsed.latitude === 'number' &&
      typeof parsed.longitude === 'number' &&
      isValidIndonesiaTimezone(parsed.timezone) &&
      (parsed.source === 'gps' || parsed.source === 'manual')
    ) {
      return {
        city: parsed.city,
        province: parsed.province,
        district: parsed.district ?? null,
        latitude: parsed.latitude,
        longitude: parsed.longitude,
        timezone: parsed.timezone,
        timezoneCode:
          parsed.timezone === 'Asia/Jayapura'
            ? 'WIT'
            : parsed.timezone === 'Asia/Makassar'
              ? 'WITA'
              : 'WIB',
        source: parsed.source,
        updatedAt: parsed.updatedAt ?? new Date().toISOString(),
      };
    }
  } catch {
    // abaikan storage rusak
  }
  return null;
}

function persistVisitorLocation(location: VisitorLocation): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VISITOR_LOCATION_STORAGE_KEY, JSON.stringify(location));
  } catch {
    // abaikan error kuota storage
  }
}

export interface UseVisitorPrayerTimesResult {
  visitorLocation: VisitorLocation | null;
  permissionState: VisitorPermissionState;
  errorReason: string | null;
  schedule: PrayerScheduleData | null;
  isLoadingSchedule: boolean;
  scheduleError: string | null;
  selectManualCity: (city: IndonesianCityOption) => void;
  requestGpsLocation: () => void;
  refreshSchedule: () => void;
}

/**
 * Konteks A — Public Visitor Context (KHUSUS Landing Page IMARUNA).
 * Terisolasi penuh dari konteks masjid terdaftar (tidak membaca/mengubah state masjid mana pun).
 */
export function useVisitorPrayerTimes(): UseVisitorPrayerTimesResult {
  const [visitorLocation, setVisitorLocation] = useState<VisitorLocation | null>(() =>
    readStoredVisitorLocation(),
  );
  const [permissionState, setPermissionState] = useState<VisitorPermissionState>(() => {
    const existing = readStoredVisitorLocation();
    if (existing) return existing.source === 'gps' ? 'granted' : 'manual';
    return 'idle';
  });
  const [errorReason, setErrorReason] = useState<string | null>(null);
  const [schedule, setSchedule] = useState<PrayerScheduleData | null>(null);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState<boolean>(false);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const requestGpsLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setPermissionState('unsupported');
      setErrorReason(
        'Browser Anda tidak mendukung deteksi lokasi GPS. Silakan pilih kota atau kabupaten Anda secara manual.',
      );
      return;
    }

    setPermissionState('requesting_gps');
    setErrorReason(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const identified = await prayerApi.reverseGeocodeVisitorCoords(
            position.coords.latitude,
            position.coords.longitude,
          );
          const nextLocation: VisitorLocation = {
            city: identified.city,
            province: identified.province,
            district: identified.district,
            latitude: identified.latitude,
            longitude: identified.longitude,
            timezone: identified.timezone,
            timezoneCode: identified.timezone_code,
            source: 'gps',
            updatedAt: new Date().toISOString(),
          };
          persistVisitorLocation(nextLocation);
          setVisitorLocation(nextLocation);
          setPermissionState('granted');
          setErrorReason(null);
        } catch {
          setPermissionState('error');
          setErrorReason(
            'Koordinat GPS diterima, namun identifikasi wilayah belum berhasil. Silakan pilih kota secara manual.',
          );
        }
      },
      (geoError) => {
        if (geoError.code === 1) {
          setPermissionState('denied');
          setErrorReason(
            'Akses lokasi GPS tidak diizinkan. Anda dapat memilih kota/kabupaten Indonesia secara manual agar jadwal salat tetap akurat sesuai daerah Anda.',
          );
        } else if (geoError.code === 3) {
          setPermissionState('error');
          setErrorReason(
            'Permintaan lokasi GPS melebihi batas waktu. Silakan pilih kota Anda secara manual atau coba deteksi ulang.',
          );
        } else {
          setPermissionState('error');
          setErrorReason(
            'Lokasi GPS tidak dapat diakses saat ini. Silakan pilih kota/kabupaten Anda secara manual.',
          );
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10_000,
        maximumAge: 300_000,
      },
    );
  }, []);

  // Permintaan GPS otomatis saat pertama kali membuka landing page jika belum ada lokasi tersimpan
  useEffect(() => {
    if (visitorLocation) return;
    requestGpsLocation();
  }, [visitorLocation, requestGpsLocation]);

  const selectManualCity = useCallback((cityOption: IndonesianCityOption) => {
    const manualLoc: VisitorLocation = {
      city: cityOption.city,
      province: cityOption.province,
      district: null,
      latitude: cityOption.latitude,
      longitude: cityOption.longitude,
      timezone: cityOption.timezone,
      timezoneCode: cityOption.timezoneCode,
      source: 'manual',
      updatedAt: new Date().toISOString(),
    };
    persistVisitorLocation(manualLoc);
    setVisitorLocation(manualLoc);
    setPermissionState('manual');
    setErrorReason(null);
  }, []);

  // Muat jadwal salat Kemenag setiap lokasi atau tanggal lokal lokasi berubah
  useEffect(() => {
    if (!visitorLocation) {
      setSchedule(null);
      return;
    }

    const controller = new AbortController();
    const targetDate = getZonedClockAndDate(Date.now(), visitorLocation.timezone).dateYmd;

    setIsLoadingSchedule(true);
    setScheduleError(null);

    // Sediakan preview kalkulasi Kemenag lokal instan lalu sinkronkan dengan backend/Aladhan API
    setSchedule(
      buildLocalFallbackSchedule({
        latitude: visitorLocation.latitude,
        longitude: visitorLocation.longitude,
        timezone: visitorLocation.timezone,
        dateYmd: targetDate,
      }),
    );

    prayerApi
      .fetchPrayerTimesByCoords(
        {
          latitude: visitorLocation.latitude,
          longitude: visitorLocation.longitude,
          timezone: visitorLocation.timezone,
          province: visitorLocation.province,
          dateYmd: targetDate,
        },
        controller.signal,
      )
      .then((data) => {
        if (!controller.signal.aborted) {
          setSchedule(data);
          setIsLoadingSchedule(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setIsLoadingSchedule(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [visitorLocation, reloadNonce]);

  const refreshSchedule = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  return {
    visitorLocation,
    permissionState,
    errorReason,
    schedule,
    isLoadingSchedule,
    scheduleError,
    selectManualCity,
    requestGpsLocation,
    refreshSchedule,
  };
}

