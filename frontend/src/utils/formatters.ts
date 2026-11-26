export function toBool(value: unknown, fallback = false): boolean {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === '1' || normalized === 'true';
  }
  return fallback;
}

export function toNumber(value: unknown, fallback = 0): number {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

export function formatCurrencyIDR(amount: unknown): string {
  const num = toNumber(amount, 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatShortCurrencyIDR(amount: unknown): string {
  const num = toNumber(amount, 0);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1).replace('.0', '')} M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp ${(abs / 1_000_000).toFixed(1).replace('.0', '')} Jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${(abs / 1_000).toFixed(0)} Rb`;
  }
  return formatCurrencyIDR(num);
}

export function formatDateID(dateStr: string | Date | undefined | null): string {
  if (!dateStr) return '-';
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  if (Number.isNaN(date.getTime())) return String(dateStr);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateLongID(dateStr: string | Date | undefined | null): string {
  if (!dateStr) return '-';
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  if (Number.isNaN(date.getTime())) return String(dateStr);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatDateTimeID(dateStr: string | Date | undefined | null): string {
  if (!dateStr) return '-';
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  if (Number.isNaN(date.getTime())) return String(dateStr);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatLocalYYYYMMDD(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toInputDateValue(dateStr: string | Date | undefined | null): string {
  if (!dateStr) {
    return formatLocalYYYYMMDD(new Date());
  }
  if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    return dateStr.trim();
  }
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) {
    return formatLocalYYYYMMDD(new Date());
  }
  return formatLocalYYYYMMDD(date);
}

export interface ParsedActivityTimeRange {
  startMinutes: number;
  endMinutes: number;
  timeStart: string;
  timeEnd: string | null;
  timeLabel: string;
}

function formatMinutesToHHmm(totalMinutes: number): string {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function extractTimeTokens(input?: string | null): number[] {
  if (!input) return [];
  const tokens: number[] = [];
  const regex = /(\d{1,2})[:.](\d{2})/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(input)) !== null) {
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      tokens.push(h * 60 + m);
    }
  }
  return tokens;
}

function inferPrayerMinutes(input: string): number | null {
  const lower = input.toLowerCase();
  if (lower.includes('subuh')) return 4 * 60 + 30;
  if (lower.includes('zuhur') || lower.includes('dzuhur')) return 12 * 60;
  if (lower.includes('asar') || lower.includes('ashar')) return 15 * 60 + 15;
  if (lower.includes('magrib') || lower.includes('maghrib')) return 18 * 60;
  if (lower.includes('isya')) return 19 * 60 + 30;
  return null;
}

export function parseActivityTimeRange(
  timeInput?: string | null,
  timeStart?: string | null,
  timeEnd?: string | null,
): ParsedActivityTimeRange {
  const trimmed = (timeInput ?? '').trim();
  const labelTokens = extractTimeTokens(trimmed);
  const fallbackStartTokens = extractTimeTokens(timeStart);
  const fallbackEndTokens = extractTimeTokens(timeEnd);

  let startMinutes: number;
  if (labelTokens.length > 0) {
    startMinutes = labelTokens[0];
  } else if (fallbackStartTokens.length > 0) {
    startMinutes = fallbackStartTokens[0];
  } else {
    startMinutes = (trimmed ? inferPrayerMinutes(trimmed) : null) ?? 18 * 60 + 30;
  }

  let hasExplicitEnd = false;
  let endMinutes: number;
  if (labelTokens.length > 1) {
    endMinutes = labelTokens[1];
    hasExplicitEnd = true;
  } else if (fallbackEndTokens.length > 0) {
    endMinutes = fallbackEndTokens[0];
    hasExplicitEnd = true;
  } else {
    endMinutes = Math.min(startMinutes + 90, 23 * 60 + 59);
  }

  const formattedStart = formatMinutesToHHmm(startMinutes);
  const formattedEnd = hasExplicitEnd ? formatMinutesToHHmm(endMinutes) : null;

  let timeLabel: string;
  if (trimmed) {
    const hasNumericTime = labelTokens.length > 0;
    const hasZone = /\b(WIB|WITA|WIT)\b/i.test(trimmed);
    timeLabel = hasNumericTime && !hasZone ? `${trimmed} WIB` : trimmed;
  } else {
    timeLabel = formattedEnd ? `${formattedStart} - ${formattedEnd} WIB` : `${formattedStart} WIB`;
  }

  return {
    startMinutes,
    endMinutes,
    timeStart: formattedStart,
    timeEnd: formattedEnd,
    timeLabel,
  };
}

export function resolveActivityStatusByTime(
  timeInput?: string | null,
  currentStatus?: string | null,
  timeStart?: string | null,
  timeEnd?: string | null,
  now: Date = new Date(),
  activityDate?: string | Date | null,
): 'terencana' | 'berlangsung' | 'selesai' | 'dibatalkan' {
  if (String(currentStatus ?? '').toLowerCase() === 'dibatalkan') {
    return 'dibatalkan';
  }

  const { startMinutes, endMinutes } = parseActivityTimeRange(timeInput, timeStart, timeEnd);

  if (activityDate) {
    const dateYmd = toInputDateValue(activityDate);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateYmd);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]) - 1;
      const day = Number(match[3]);

      const startDateTime = new Date(
        year,
        month,
        day,
        Math.floor(startMinutes / 60),
        startMinutes % 60,
        0,
        0,
      );
      const endDateTime = new Date(
        year,
        month,
        day,
        Math.floor(endMinutes / 60),
        endMinutes % 60,
        59,
        999,
      );
      if (endMinutes <= startMinutes) {
        endDateTime.setDate(endDateTime.getDate() + 1);
      }

      const nowTime = now.getTime();
      if (nowTime < startDateTime.getTime()) return 'terencana';
      if (nowTime >= startDateTime.getTime() && nowTime <= endDateTime.getTime()) {
        return 'berlangsung';
      }
      return 'selesai';
    }
  }

  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  if (endMinutes > startMinutes) {
    if (nowMinutes < startMinutes) return 'terencana';
    if (nowMinutes >= startMinutes && nowMinutes <= endMinutes) return 'berlangsung';
    return 'selesai';
  }

  // Rentang waktu melewati tengah malam (contoh: 23:30 - 00:30 atau 23:55 - 00:00)
  if (nowMinutes >= startMinutes || nowMinutes <= endMinutes) return 'berlangsung';
  if (nowMinutes > endMinutes && nowMinutes <= endMinutes + 360) return 'selesai';
  return 'terencana';
}

export const MOSQUE_TYPES = ['Masjid Umum', 'Masjid Kampus', 'Masjid Pesantren'] as const;

export const PRAYER_TIME_LABELS: Record<string, string> = {
  subuh: 'Subuh',
  zuhur: 'Zuhur',
  asar: 'Asar',
  magrib: 'Magrib',
  isya: 'Isya',
};

export const ACTIVITY_STATUS_LABELS: Record<string, string> = {
  terencana: 'Terencana',
  berlangsung: 'Sedang Berlangsung',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
};

export const SCHEDULE_STATUS_LABELS: Record<string, string> = {
  terjadwal: 'Terjadwal',
  selesai: 'Selesai',
  diganti: 'Diganti',
  dibatalkan: 'Dibatalkan',
};

export const STUDY_STATUS_LABELS: Record<string, string> = {
  terjadwal: 'Terjadwal',
  berlangsung: 'Berlangsung',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
};

export const ACTIVITY_CATEGORIES = [
  'Kajian Rutin',
  'Kajian Tematik / Kitab',
  'Tafsir Al-Quran',
  'Hadits & Sunnah',
  'Fiqih Ibadah',
  'Aqidah & Akhlak',
  'Sirah Nabawiyah',
  'Kajian Remaja & Keluarga',
  'Tabligh Akbar',
  'Tahsin/Tahfidz',
  'Peringatan Hari Besar',
  'Bakti Sosial',
] as const;

export const ANNOUNCEMENT_CATEGORIES = [
  'Informasi Umum',
  'Jadwal Khusus',
  'Laporan Transparansi',
  'Pemberitahuan Duka',
  'Idul Fitri/Adha',
] as const;

export const ARTICLE_CATEGORIES = [
  'Nasihat Islami',
  'Ringkasan Ceramah',
  'Berita Masjid',
  'Berita Dunia Islam',
  'Kisah & Hikmah',
] as const;

export const INCOME_CATEGORIES = [
  'Infaq Kotak Jumat',
  'Sedekah Subuh',
  'Donasi Pembangunan',
  'Zakat Maal',
  'Zakat Fitrah',
  'Wakaf Tunai',
  'Lainnya',
] as const;

export const EXPENSE_CATEGORIES = [
  'Operasional Listrik/Air',
  'Honor Marbot & Imam',
  'Kegiatan Pengajian',
  'Pemeliharaan Fasilitas',
  'Santunan Sosial',
  'Konsumsi Jamaah',
  'Lainnya',
] as const;

export const DEMO_QRIS_URL =
  'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=00020101021126600016ID.CO.QRIS.WWW01189360091800000123455204541153033605802ID5919MASJID%20RAYA%20ALFALAH6008SURABAYA';

