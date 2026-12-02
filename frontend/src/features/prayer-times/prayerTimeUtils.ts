import { TIMEZONE_META } from './indonesiaCities';
import type {
  FivePrayerKey,
  HijriDateInfo,
  IndonesiaIanaTimezone,
  NextPrayerCountdown,
  PrayerCardDisplay,
  PrayerTimings,
} from './types';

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

export const FIVE_PRAYER_ORDER: ReadonlyArray<{ key: FivePrayerKey; label: string }> = [
  { key: 'subuh', label: 'Subuh' },
  { key: 'zuhur', label: 'Zuhur' },
  { key: 'asar', label: 'Asar' },
  { key: 'magrib', label: 'Magrib' },
  { key: 'isya', label: 'Isya' },
];

export interface ZonedClockSnapshot {
  dateYmd: string;
  year: number;
  month: number;
  day: number;
  hours: number;
  minutes: number;
  seconds: number;
  clockFormatted: string;
  gregorianFormatted: string;
}

/**
 * Mengambil jam digital real-time (HH:mm:ss) & tanggal Masehi dalam IANA Time Zone target,
 * terisolasi sepenuhnya dari zona waktu perangkat/browser pengguna.
 */
export function getZonedClockAndDate(
  instantMs: number,
  timeZone: IndonesiaIanaTimezone,
): ZonedClockSnapshot {
  const dateObj = new Date(instantMs);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(dateObj);

  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '00';

  const yearStr = pick('year');
  const monthStr = pick('month');
  const dayStr = pick('day');
  const hourStr = pick('hour') === '24' ? '00' : pick('hour');
  const minuteStr = pick('minute');
  const secondStr = pick('second');

  const gregorianFormatted = new Intl.DateTimeFormat('id-ID', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dateObj);

  return {
    dateYmd: `${yearStr}-${monthStr}-${dayStr}`,
    year: Number(yearStr),
    month: Number(monthStr),
    day: Number(dayStr),
    hours: Number(hourStr),
    minutes: Number(minuteStr),
    seconds: Number(secondStr),
    clockFormatted: `${hourStr}:${minuteStr}:${secondStr}`,
    gregorianFormatted,
  };
}

/**
 * Memformat tanggal Hijriah dengan memverifikasi dukungan kalender Islam
 * melalui Intl.supportedValuesOf('calendar') sesuai standar modern-web-guidance.
 */
export function formatHijriDateFallback(
  instantMs: number,
  timeZone: IndonesiaIanaTimezone,
): HijriDateInfo {
  try {
    type IntlWithSupportedValues = typeof Intl & {
      supportedValuesOf?: (key: string) => string[];
    };
    const intlObj = Intl as IntlWithSupportedValues;
    const supported =
      typeof intlObj.supportedValuesOf === 'function'
        ? intlObj.supportedValuesOf('calendar')
        : [];
    const calendarId = supported.includes('islamic-umalqura')
      ? 'islamic-umalqura'
      : supported.includes('islamic-civil')
        ? 'islamic-civil'
        : supported.includes('islamic')
          ? 'islamic'
          : null;

    if (!calendarId) {
      return {
        day: 1,
        month_number: 1,
        month_name: 'Hijriah',
        year: 1448,
        formatted: 'Kalender Hijriah 1448 H',
      };
    }

    const parts = new Intl.DateTimeFormat(`id-ID-u-ca-${calendarId}`, {
      timeZone,
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(new Date(instantMs));

    const hDay = Number.parseInt(parts.find((p) => p.type === 'day')?.value ?? '1', 10) || 1;
    const hMonth = Number.parseInt(parts.find((p) => p.type === 'month')?.value ?? '1', 10) || 1;
    const hYear = Number.parseInt(parts.find((p) => p.type === 'year')?.value ?? '1448', 10) || 1448;
    const monthName = HIJRI_MONTH_NAMES_ID[(hMonth - 1 + 12) % 12] ?? 'Muharam';

    return {
      day: hDay,
      month_number: hMonth,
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

export function calculateKemenagPrayerTimesFallback(
  year: number,
  month: number,
  day: number,
  latitude: number,
  longitude: number,
  timeZone: IndonesiaIanaTimezone,
): PrayerTimings {
  const tzOffsetHours = TIMEZONE_META[timeZone].utcOffsetHours;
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
  const g = (((357.529 + 0.98560028 * d) % 360) + 360) % 360;
  const q = (((280.459 + 0.98564736 * d) % 360) + 360) % 360;
  const L = (((q + 1.915 * Math.sin(g * rad) + 0.02 * Math.sin(2 * g * rad)) % 360) + 360) % 360;
  const e = 23.439 - 0.00000036 * d;
  const RA = (Math.atan2(Math.cos(e * rad) * Math.sin(L * rad), Math.cos(L * rad)) * deg) / 15;
  const decl = Math.asin(Math.sin(e * rad) * Math.sin(L * rad)) * deg;

  let eqt = q / 15 - (((RA % 24) + 24) % 24);
  if (eqt > 12) eqt -= 24;
  if (eqt < -12) eqt += 24;

  const dhuhr = 12 + tzOffsetHours - longitude / 15 - eqt;
  const hourAngle = (alpha: number) => {
    const cosVal =
      (Math.sin(alpha * rad) - Math.sin(latitude * rad) * Math.sin(decl * rad)) /
      (Math.cos(latitude * rad) * Math.cos(decl * rad));
    const clamped = Math.max(-1, Math.min(1, cosVal));
    return (Math.acos(clamped) * deg) / 15;
  };
  const asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(latitude - decl) * rad))) * deg;

  const fmt = (hours: number, ihtiyatMin = 2) => {
    const totalMinutes = Math.round(hours * 60 + ihtiyatMin);
    const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
    const hh = Math.floor(wrapped / 60);
    const mm = wrapped % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  };

  const subuh = fmt(dhuhr - hourAngle(-20), 2);
  const [subuhH, subuhM] = subuh.split(':').map(Number);
  const imsakMin = (((subuhH * 60 + subuhM - 10) % 1440) + 1440) % 1440;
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

export function parseTimeToSeconds(hhmm: string): number {
  const match = /^(\d{1,2}):(\d{2})/.exec(hhmm.trim());
  if (!match) return 0;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 3600 + minutes * 60;
}

export function evaluatePrayerStatusesAndCountdown(
  timings: PrayerTimings,
  instantMs: number,
  timeZone: IndonesiaIanaTimezone,
): { cards: PrayerCardDisplay[]; countdown: NextPrayerCountdown } {
  const zoned = getZonedClockAndDate(instantMs, timeZone);
  const currentSec = zoned.hours * 3600 + zoned.minutes * 60 + zoned.seconds;

  const entries = FIVE_PRAYER_ORDER.map((item) => {
    const time = timings[item.key];
    const targetSec = parseTimeToSeconds(time);
    return {
      key: item.key,
      label: item.label,
      time,
      targetSec,
      minutesFromMidnight: Math.floor(targetSec / 60),
    };
  });

  const nextIndexToday = entries.findIndex((entry) => entry.targetSec > currentSec);
  const isAllPassedToday = nextIndexToday === -1;
  const effectiveNextIndex = isAllPassedToday ? 0 : nextIndexToday;

  const cards: PrayerCardDisplay[] = entries.map((entry, idx) => {
    const isPassed = isAllPassedToday ? true : entry.targetSec <= currentSec;
    const isNext = !isAllPassedToday && idx === nextIndexToday;
    const statusLabel: PrayerCardDisplay['statusLabel'] = isNext
      ? 'Waktu Berikutnya'
      : isPassed
        ? 'Sudah Berlalu'
        : 'Akan Datang';

    return {
      key: entry.key,
      label: entry.label,
      time: entry.time,
      minutesFromMidnight: entry.minutesFromMidnight,
      isPassed,
      isNext,
      statusLabel,
    };
  });

  const targetEntry = entries[effectiveNextIndex];
  const daySec = 24 * 3600;
  const remainingSeconds = isAllPassedToday
    ? daySec - currentSec + targetEntry.targetSec
    : Math.max(0, targetEntry.targetSec - currentSec);

  let intervalSeconds: number;
  let elapsedSeconds: number;
  if (isAllPassedToday) {
    const isyaSec = entries[entries.length - 1].targetSec;
    intervalSeconds = daySec - isyaSec + targetEntry.targetSec;
    elapsedSeconds = currentSec - isyaSec;
  } else if (effectiveNextIndex === 0) {
    const isyaSec = entries[entries.length - 1].targetSec;
    intervalSeconds = daySec - isyaSec + targetEntry.targetSec;
    elapsedSeconds = daySec - isyaSec + currentSec;
  } else {
    const prevSec = entries[effectiveNextIndex - 1].targetSec;
    intervalSeconds = Math.max(1, targetEntry.targetSec - prevSec);
    elapsedSeconds = Math.max(0, currentSec - prevSec);
  }

  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((elapsedSeconds / Math.max(1, intervalSeconds)) * 100)),
  );

  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  return {
    cards,
    countdown: {
      prayerKey: targetEntry.key,
      prayerName: targetEntry.label,
      targetTime: targetEntry.time,
      isTomorrow: isAllPassedToday,
      hours,
      minutes,
      seconds,
      remainingSeconds,
      progressPercent,
    },
  };
}
