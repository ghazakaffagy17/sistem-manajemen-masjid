export type IndonesiaIanaTimezone = 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura';
export type IndonesiaTimezoneCode = 'WIB' | 'WITA' | 'WIT';

export interface IndonesianTimezoneInfo {
  iana: IndonesiaIanaTimezone;
  code: IndonesiaTimezoneCode;
  utcOffset: '+07:00' | '+08:00' | '+09:00';
  utcOffsetHours: 7 | 8 | 9;
}

export interface IndonesianCityOption {
  city: string;
  province: string;
  latitude: number;
  longitude: number;
  timezone: IndonesiaIanaTimezone;
  timezoneCode: IndonesiaTimezoneCode;
}

export interface PrayerTimings {
  imsak: string;
  subuh: string;
  terbit: string;
  zuhur: string;
  asar: string;
  magrib: string;
  isya: string;
}

export interface HijriDateInfo {
  day: number;
  month_number: number;
  month_name: string;
  year: number;
  formatted: string;
}

export interface PrayerScheduleData {
  date: string;
  gregorian_formatted: string;
  hijri: HijriDateInfo;
  latitude: number;
  longitude: number;
  timezone: IndonesiaIanaTimezone;
  timezone_code: IndonesiaTimezoneCode;
  utc_offset: string;
  method: string;
  source: string;
  cached?: boolean;
  timings: PrayerTimings;
}

export type VisitorLocationSource = 'gps' | 'manual';

export interface VisitorLocation {
  city: string;
  province: string;
  district?: string | null;
  latitude: number;
  longitude: number;
  timezone: IndonesiaIanaTimezone;
  timezoneCode: IndonesiaTimezoneCode;
  source: VisitorLocationSource;
  updatedAt: string;
}

export type VisitorPermissionState =
  | 'idle'
  | 'requesting_gps'
  | 'granted'
  | 'denied'
  | 'unsupported'
  | 'error'
  | 'manual';

export type FivePrayerKey = 'subuh' | 'zuhur' | 'asar' | 'magrib' | 'isya';

export interface PrayerCardDisplay {
  key: FivePrayerKey;
  label: string;
  time: string;
  minutesFromMidnight: number;
  isPassed: boolean;
  isNext: boolean;
  statusLabel: 'Sudah Berlalu' | 'Waktu Berikutnya' | 'Akan Datang';
}

export interface NextPrayerCountdown {
  prayerKey: FivePrayerKey;
  prayerName: string;
  targetTime: string;
  isTomorrow: boolean;
  hours: number;
  minutes: number;
  seconds: number;
  remainingSeconds: number;
  progressPercent: number;
}

export interface ResolvedMapsLocation {
  original_url: string;
  resolved_url: string;
  place_name?: string | null;
  latitude: number;
  longitude: number;
  matched_by: string;
  timezone: IndonesiaIanaTimezone;
  timezone_code: IndonesiaTimezoneCode;
  utc_offset: string;
  nearest_city: {
    city: string;
    province: string;
    distance_km: number;
  } | null;
}

