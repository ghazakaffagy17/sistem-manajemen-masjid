import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  CloudSun,
  MapPin,
  Moon,
  Sun,
  Sunrise,
  Sunset,
  Timer,
} from 'lucide-react';
import type { Mosque } from '@/types';
import {
  evaluatePrayerStatusesAndCountdown,
  formatHijriDateFallback,
  getZonedClockAndDate,
} from '@/features/prayer-times/prayerTimeUtils';
import type { FivePrayerKey } from '@/features/prayer-times/types';
import { useMosquePrayerTimes } from '@/features/prayer-times/useMosquePrayerTimes';

interface MosquePrayerScheduleCardProps {
  mosque: Mosque | null | undefined;
  compact?: boolean;
}

function renderSmallIcon(key: FivePrayerKey, isNext: boolean, isPassed: boolean) {
  const cls = isNext
    ? 'h-4 w-4 text-[#FEF08A]'
    : isPassed
      ? 'h-4 w-4 text-slate-600'
      : 'h-4 w-4 text-[#0B5137]';

  switch (key) {
    case 'subuh':
      return <Sunrise className={cls} />;
    case 'zuhur':
      return <Sun className={cls} />;
    case 'asar':
      return <CloudSun className={cls} />;
    case 'magrib':
      return <Sunset className={cls} />;
    case 'isya':
      return <Moon className={cls} />;
  }
}

/**
 * Konteks B — Komponen Jadwal Salat Khusus Masjid Terdaftar.
 * Murni terikat pada koordinat, kota, dan zona waktu masjid (terisolasi total dari lokasi browser pengunjung).
 */
export const MosquePrayerScheduleCard: React.FC<MosquePrayerScheduleCardProps> = ({
  mosque,
  compact = false,
}) => {
  const { schedule, locationMeta, isLoading } = useMosquePrayerTimes(mosque);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!mosque) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [mosque]);

  const timeZone = locationMeta?.timezoneInfo.iana ?? 'Asia/Jakarta';
  const tzCode = locationMeta?.timezoneInfo.code ?? 'WIB';

  const zonedClock = useMemo(
    () => getZonedClockAndDate(nowMs, timeZone),
    [nowMs, timeZone],
  );

  const hijriFormatted = useMemo(() => {
    if (schedule?.hijri?.formatted) return schedule.hijri.formatted;
    return formatHijriDateFallback(nowMs, timeZone).formatted;
  }, [schedule, nowMs, timeZone]);

  const evaluated = useMemo(() => {
    if (!schedule?.timings) return null;
    return evaluatePrayerStatusesAndCountdown(schedule.timings, nowMs, timeZone);
  }, [schedule, nowMs, timeZone]);

  if (!mosque || !locationMeta) return null;

  return (
    <section
      data-testid="mosque-prayer-schedule-card"
      className="w-full rounded-2xl border border-emerald-900/15 bg-white/95 p-4 shadow-sm backdrop-blur-sm sm:p-5"
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4ED] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0B5137]">
              <MapPin className="h-3 w-3 text-[#0B5137]" />
              <span>Jadwal Salat Lokasi Masjid</span>
            </span>
            <span className="rounded-full bg-[#0B5137] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
              {tzCode} • {timeZone}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#64748B]">
              {locationMeta.coordinateSource === 'mosque_coordinates'
                ? 'Koordinat Google Maps Masjid'
                : 'Lokasi Kota Masjid'}
            </span>
          </div>

          <h3 className="mt-2 text-base font-extrabold text-[#172033] sm:text-lg">
            Waktu Salat {mosque.name} — {mosque.city}, {mosque.province}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#172033]">
              <Calendar className="h-3.5 w-3.5 text-[#0B5137]" />
              <span>{zonedClock.gregorianFormatted}</span>
            </span>
            <span>•</span>
            <span className="font-bold text-[#0B5137]">{hijriFormatted}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Jam Lokal Masjid */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-right">
            <div className="flex items-center justify-end gap-1 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
              <Clock className="h-3 w-3 text-[#0B5137]" />
              <span>Jam Masjid ({tzCode})</span>
            </div>
            <div
              data-testid="mosque-local-clock"
              className="font-mono text-lg font-black text-[#0B5137] tabular-nums"
            >
              {zonedClock.clockFormatted}
            </div>
          </div>

          {/* Countdown Salat Berikutnya */}
          {evaluated && (
            <div className="rounded-xl border border-[#C5A15A]/30 bg-[#0B5137] bg-gradient-to-r from-[#073B28] via-[#0B5137] to-[#0E5E40] px-4 py-2 text-white shadow-sm">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                <Timer className="h-3 w-3 text-[#FDE68A]" />
                <span>Menuju {evaluated.countdown.prayerName}</span>
              </div>
              <div className="mt-0.5 flex items-baseline gap-2">
                <span className="font-mono text-lg font-black text-[#FEF08A] tabular-nums">
                  {String(evaluated.countdown.hours).padStart(2, '0')}:
                  {String(evaluated.countdown.minutes).padStart(2, '0')}:
                  {String(evaluated.countdown.seconds).padStart(2, '0')}
                </span>
                <span className="text-[11px] font-semibold text-emerald-100">
                  ({evaluated.countdown.targetTime} {tzCode})
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lima Waktu Salat Masjid */}
      {evaluated ? (
        <div
          className={`mt-4 grid gap-2.5 ${
            compact
              ? 'grid-cols-2 sm:grid-cols-5'
              : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
          }`}
        >
          {evaluated.cards.map((card) => (
            <div
              key={card.key}
              className={`rounded-xl border p-3 transition ${
                card.isNext
                  ? 'border-[#C5A15A] bg-[#0B5137] bg-gradient-to-br from-[#073B28] to-[#0B5137] text-white shadow-sm ring-2 ring-[#C5A15A]/60'
                  : card.isPassed
                    ? 'border-slate-200 bg-slate-50 text-[#1E293B]'
                    : 'border-slate-200 bg-white text-[#0F172A] shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-xs font-extrabold ${
                    card.isNext ? 'text-emerald-100' : card.isPassed ? 'text-slate-600' : 'text-[#475569]'
                  }`}
                >
                  {card.label}
                </span>
                {renderSmallIcon(card.key, card.isNext, card.isPassed)}
              </div>
              <div className="mt-1.5 flex items-baseline gap-1">
                <span
                  className={`font-mono text-lg font-black tabular-nums ${
                    card.isNext ? 'text-white' : card.isPassed ? 'text-[#334155]' : 'text-[#0F172A]'
                  }`}
                >
                  {card.time}
                </span>
                <span className="text-[10px] font-bold opacity-80">{tzCode}</span>
              </div>
              <div
                className={`mt-1 text-[10px] font-bold ${
                  card.isNext
                    ? 'text-[#FEF08A]'
                    : card.isPassed
                      ? 'text-slate-600'
                      : 'text-[#0B5137]'
                }`}
              >
                {card.statusLabel}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-4 text-center text-xs text-[#64748B]">
          {isLoading
            ? 'Memuat jadwal salat lokasi masjid...'
            : 'Jadwal salat untuk lokasi masjid sedang disiapkan.'}
        </div>
      )}
    </section>
  );
};

