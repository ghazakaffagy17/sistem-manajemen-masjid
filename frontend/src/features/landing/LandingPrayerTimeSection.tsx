import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  CloudSun,
  Loader2,
  MapPin,
  Moon,
  Navigation,
  RefreshCw,
  Search,
  Sun,
  Sunrise,
  Sunset,
  Timer,
} from 'lucide-react';
import { FEATURED_QUICK_CITIES, searchIndonesianCities } from '@/features/prayer-times/indonesiaCities';
import {
  evaluatePrayerStatusesAndCountdown,
  formatHijriDateFallback,
  getZonedClockAndDate,
} from '@/features/prayer-times/prayerTimeUtils';
import type { FivePrayerKey, IndonesianCityOption } from '@/features/prayer-times/types';
import { useVisitorPrayerTimes } from '@/features/prayer-times/useVisitorPrayerTimes';
import { VisitorLocationModal } from '@/features/prayer-times/VisitorLocationModal';

function renderPrayerIcon(key: FivePrayerKey, isNext: boolean, isPassed: boolean) {
  const cls = isNext
    ? 'h-5 w-5 text-[#FEF08A]'
    : isPassed
      ? 'h-5 w-5 text-slate-600'
      : 'h-5 w-5 text-[#0B5137]';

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

function renderRollingDigits(value: string) {
  return value.split('').map((char, idx) =>
    char === ':' ? (
      <span key={`sep-${idx}`} className="mx-[1px] inline-block opacity-85">
        :
      </span>
    ) : (
      <span key={`slot-${idx}`} className="imaruna-spt-digit-slot">
        <span key={`${idx}-${char}`} className="imaruna-spt-digit">
          {char}
        </span>
      </span>
    ),
  );
}

export const LandingPrayerTimeSection: React.FC = () => {
  const {
    visitorLocation,
    permissionState,
    errorReason,
    schedule,
    isLoadingSchedule,
    selectManualCity,
    requestGpsLocation,
  } = useVisitorPrayerTimes();

  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [inlineSearch, setInlineSearch] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [highlightedPrayerKey, setHighlightedPrayerKey] = useState<FivePrayerKey | null>(null);
  const prevPrayerKeyRef = useRef<FivePrayerKey | null>(null);

  // Ticker 1 detik terisolasi khusus komponen jadwal salat agar Hero & kartu peran tidak ikut re-render
  useEffect(() => {
    if (!visitorLocation) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [visitorLocation]);

  const inlineFilteredCities = useMemo(() => {
    const q = inlineSearch.trim();
    if (!q) return FEATURED_QUICK_CITIES;
    return searchIndonesianCities(q, 'ALL').slice(0, 12);
  }, [inlineSearch]);

  const activeTimeZone = visitorLocation?.timezone ?? 'Asia/Jakarta';
  const zonedClock = useMemo(
    () => getZonedClockAndDate(nowMs, activeTimeZone),
    [nowMs, activeTimeZone],
  );
  const hijriFormatted = useMemo(() => {
    if (schedule?.hijri?.formatted) return schedule.hijri.formatted;
    return formatHijriDateFallback(nowMs, activeTimeZone).formatted;
  }, [schedule, nowMs, activeTimeZone]);

  const evaluated = useMemo(() => {
    if (!schedule?.timings || !visitorLocation) return null;
    return evaluatePrayerStatusesAndCountdown(schedule.timings, nowMs, visitorLocation.timezone);
  }, [schedule, visitorLocation, nowMs]);

  const currentNextPrayerKey = evaluated?.countdown.prayerKey ?? null;

  useEffect(() => {
    if (!currentNextPrayerKey) return;
    const prevKey = prevPrayerKeyRef.current;
    prevPrayerKeyRef.current = currentNextPrayerKey;

    if (prevKey === null || prevKey === currentNextPrayerKey) return;

    const startTimer = window.setTimeout(() => {
      setHighlightedPrayerKey(currentNextPrayerKey);
    }, 0);
    const endTimer = window.setTimeout(() => {
      setHighlightedPrayerKey(null);
    }, 1400);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [currentNextPrayerKey]);

  const handleQuickCitySelect = (city: IndonesianCityOption) => {
    selectManualCity(city);
    setInlineSearch('');
  };

  return (
    <section
      aria-labelledby="heading-smart-prayer-time"
      className="mx-auto w-full max-w-7xl px-5 pt-10 pb-2 sm:px-8"
    >
      <div className="imaruna-spt-container relative overflow-hidden rounded-3xl border border-emerald-900/15 bg-white/95 shadow-xl shadow-emerald-950/10 backdrop-blur-md">
        {/* Garis Aksen Emerald-Gold Premium */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-[#0B5137] bg-gradient-to-r from-[#052E20] via-[#C5A15A] to-[#0B5137]"
        />

        <div className="relative p-5 sm:p-8">
          {/* Ornamen Geometris Islami Minimalis */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-gradient-to-br from-[#0B5137]/10 via-[#C5A15A]/15 to-transparent blur-xl"
          />
          <div
            aria-hidden="true"
            className="imaruna-spt-ornament pointer-events-none absolute right-6 top-6 opacity-15"
          >
            <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
              <rect x="16" y="16" width="40" height="40" stroke="#C5A15A" strokeWidth="1.5" />
              <rect
                x="16"
                y="16"
                width="40"
                height="40"
                transform="rotate(45 36 36)"
                stroke="#0B5137"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* Header Section */}
          <div className="imaruna-spt-header relative z-10 flex flex-col gap-4 border-b border-slate-200/80 pb-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#0B5137]/20 bg-[#E8F4ED] px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#0B5137]">
                <Clock className="h-3.5 w-3.5 text-[#0B5137]" />
                <span>Smart Prayer Time • Kemenag RI</span>
              </div>
              <h2
                id="heading-smart-prayer-time"
                className="mt-2.5 text-xl font-black tracking-tight text-[#0F172A] sm:text-2xl"
              >
                JADWAL WAKTU SHALAT
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#475569] sm:text-sm">
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {visitorLocation && (
                <button
                  type="button"
                  onClick={requestGpsLocation}
                  disabled={permissionState === 'requesting_gps'}
                  aria-busy={permissionState === 'requesting_gps'}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0F172A] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0B5137]/40 hover:bg-[#E8F4ED]/60 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60"
                >
                  {permissionState === 'requesting_gps' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0B5137]" />
                  ) : (
                    <Navigation className="h-3.5 w-3.5 text-[#0B5137]" />
                  )}
                  <span>Deteksi GPS</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B5137] px-4 py-2 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#073B28] hover:shadow-md active:scale-[0.97] sm:text-sm"
              >
                <MapPin className="h-4 w-4 text-[#FDE68A]" />
                <span>Ganti Lokasi</span>
              </button>
            </div>
          </div>

          {/* State 1: Sedang meminta / mendeteksi GPS dan belum ada lokasi terpilih */}
          {!visitorLocation && permissionState === 'requesting_gps' && (
            <div className="imaruna-spt-panel-left relative z-10 mt-6 rounded-2xl border border-emerald-200/80 bg-[#F4FAF6] bg-gradient-to-r from-[#E8F4ED]/80 via-white to-[#E8F4ED]/60 p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B5137] text-white shadow-sm">
                    <Loader2 className="h-5 w-5 animate-spin" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A] sm:text-base">
                      Mendeteksi Lokasi Anda untuk Jadwal Salat Otomatis...
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
                      Silakan izinkan permintaan akses lokasi pada browser Anda agar sistem dapat
                      menampilkan waktu salat lima waktu sesuai kota dan zona waktu Anda.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLocationModalOpen(true)}
                  className="shrink-0 self-start rounded-xl border border-[#0B5137]/30 bg-white px-4 py-2 text-xs font-bold text-[#0B5137] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E8F4ED] active:scale-[0.97] sm:self-center"
                >
                  Pilih Lokasi Manual
                </button>
              </div>
            </div>
          )}

          {/* State 2: GPS ditolak / tidak didukung / gagal dan belum memilih kota manual (NO default Jakarta!) */}
          {!visitorLocation && permissionState !== 'requesting_gps' && (
            <div className="imaruna-spt-panel-left relative z-10 mt-6 space-y-5 rounded-2xl border border-amber-200/90 bg-amber-50/70 p-5 sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                    <AlertCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A] sm:text-base">
                      Pilih Kota atau Kabupaten Anda di Indonesia
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#334155] sm:text-sm">
                      {errorReason ||
                        'Lokasi GPS belum aktif. Pilih kabupaten/kota Anda di bawah ini agar jadwal waktu salat dan zona waktu (WIB/WITA/WIT) ditampilkan secara akurat.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={requestGpsLocation}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[#0B5137]/30 bg-white px-3.5 py-2 text-xs font-bold text-[#0B5137] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E8F4ED] active:scale-[0.97]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Coba Deteksi GPS</span>
                </button>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={inlineSearch}
                  onChange={(e) => setInlineSearch(e.target.value)}
                  placeholder="Cari kota/kabupaten Anda (contoh: Malang, Surabaya, Makassar, Jayapura)..."
                  aria-label="Cari kota untuk menampilkan jadwal salat"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-[#0F172A] shadow-sm focus:border-[#0B5137] focus:outline-none focus:ring-2 focus:ring-[#0B5137]/15"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {inlineFilteredCities.map((cityOption) => (
                  <button
                    key={`${cityOption.city}-${cityOption.province}`}
                    type="button"
                    onClick={() => handleQuickCitySelect(cityOption)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0B5137] hover:bg-[#E8F4ED] hover:text-[#0B5137] active:scale-[0.97]"
                  >
                    <MapPin className="h-3 w-3 text-[#0B5137]" />
                    <span>{cityOption.city}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-extrabold text-[#475569]">
                      {cityOption.timezoneCode}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* State 3: Lokasi Aktif -> Informasi Lokasi + Countdown + 5 Waktu Salat */}
          {visitorLocation && (
            <div className="relative z-10 mt-6 space-y-6">
              {/* A. Informasi Lokasi, Zona Waktu, Jam Real-Time & Tanggal Masehi/Hijriah */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="imaruna-spt-panel-left flex flex-col justify-between gap-4 rounded-2xl border border-emerald-900/15 bg-[#F4FAF6] bg-gradient-to-br from-[#EDF7F1] via-white to-[#F8FAFC] p-5 shadow-sm lg:col-span-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors duration-300 ${
                            visitorLocation.source === 'gps'
                              ? 'bg-emerald-100 text-[#0B5137]'
                              : 'bg-sky-100 text-sky-900'
                          }`}
                        >
                          {visitorLocation.source === 'gps' ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <MapPin className="h-3 w-3" />
                          )}
                          <span>
                            {visitorLocation.source === 'gps'
                              ? 'Lokasi GPS Otomatis'
                              : 'Lokasi Pilihan Manual'}
                          </span>
                        </span>

                        <span className="inline-flex items-center rounded-full bg-[#0B5137] px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-sm">
                          {visitorLocation.timezoneCode} • {visitorLocation.timezone}
                        </span>
                      </div>

                      <h3 className="mt-3 text-2xl font-black tracking-tight text-[#0F172A] sm:text-3xl">
                        {visitorLocation.city}
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold text-[#334155] sm:text-sm">
                        {[visitorLocation.district, visitorLocation.province]
                          .filter(Boolean)
                          .join(', ')}
                      </p>
                    </div>

                    {/* Jam Digital Real-Time Dark Emerald Mengikuti IANA Time Zone Lokasi */}
                    <div className="rounded-2xl border border-[#C5A15A]/30 bg-[#063827] px-4 py-3 text-right text-white shadow-md">
                      <div className="flex items-center justify-end gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                        <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
                        <Clock className="h-3.5 w-3.5 text-[#FDE68A]" />
                        <span>Waktu Lokal ({visitorLocation.timezoneCode})</span>
                      </div>
                      <div
                        data-testid="visitor-local-clock"
                        aria-label={zonedClock.clockFormatted}
                        className="mt-1 font-mono text-2xl font-black tracking-tight text-white tabular-nums sm:text-3xl"
                      >
                        {renderRollingDigits(zonedClock.clockFormatted)}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-bold text-[#0F172A] shadow-sm">
                        <Calendar className="h-3.5 w-3.5 text-[#0B5137]" />
                        <span>{zonedClock.gregorianFormatted}</span>
                      </span>
                      <span className="inline-flex items-center rounded-lg border border-emerald-200 bg-[#E8F4ED] px-2.5 py-1 font-extrabold text-[#0B5137]">
                        {hijriFormatted}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#475569]">
                      {isLoadingSchedule
                        ? 'Menyinkronkan jadwal...'
                        : schedule?.method ?? 'Kementerian Agama RI'}
                    </span>
                  </div>
                </div>

                {/* C. Next Prayer Countdown Banner */}
                <div
                  className={`imaruna-spt-panel-right relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C5A15A]/35 bg-[#063827] bg-gradient-to-br from-[#052B1E] via-[#0B4F36] to-[#0E5E40] p-5 text-white shadow-xl shadow-emerald-950/20 lg:col-span-5 ${
                    highlightedPrayerKey && highlightedPrayerKey === evaluated?.countdown.prayerKey
                      ? 'imaruna-spt-transition-pulse'
                      : ''
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="imaruna-spt-sheen pointer-events-none absolute inset-0"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-10 -right-10 h-36 w-36 rounded-full bg-[#C5A15A]/20 blur-2xl"
                  />
                  {/* Lattice geometris Islami halus di background kartu countdown */}
                  <div
                    aria-hidden="true"
                    className="imaruna-spt-ornament pointer-events-none absolute inset-0 opacity-10"
                  >
                    <svg className="h-full w-full" viewBox="0 0 200 200" fill="none">
                      <circle cx="170" cy="30" r="46" stroke="#FDE68A" strokeWidth="1" />
                      <rect
                        x="140"
                        y="0"
                        width="60"
                        height="60"
                        transform="rotate(45 170 30)"
                        stroke="#FDE68A"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>

                  {evaluated ? (
                    <>
                      <div className="relative z-10 flex items-start justify-between gap-3">
                        <div>
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A]/30 bg-black/25 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-[#FDE68A]">
                            <Timer className="h-3 w-3 text-[#FDE68A]" />
                            <span>Salat Berikutnya</span>
                          </div>
                          <div
                            key={evaluated.countdown.prayerKey}
                            className="imaruna-spt-prayer-switch mt-2 flex flex-wrap items-baseline gap-2.5"
                          >
                            <span
                              data-testid="visitor-next-prayer-name"
                              className="text-3xl font-black tracking-tight text-white"
                            >
                              {evaluated.countdown.prayerName}
                            </span>
                            <span className="imaruna-spt-target-badge rounded-lg border border-[#FDE68A]/40 bg-[#C5A15A]/20 px-2.5 py-0.5 font-mono text-sm font-extrabold text-[#FEF08A] tabular-nums">
                              {evaluated.countdown.targetTime} {visitorLocation.timezoneCode}
                            </span>
                          </div>
                          {evaluated.countdown.isTomorrow && (
                            <p className="mt-1 text-xs font-medium text-emerald-100">
                              Menuju waktu Subuh esok hari
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Hitung Mundur Jam : Menit : Detik */}
                      <div className="relative z-10 mt-4 grid grid-cols-3 gap-2.5 text-center">
                        <div className="rounded-xl border border-white/20 bg-black/25 px-2 py-2.5 backdrop-blur-sm">
                          <div className="font-mono text-2xl font-black text-white tabular-nums">
                            {renderRollingDigits(String(evaluated.countdown.hours).padStart(2, '0'))}
                          </div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                            Jam
                          </div>
                        </div>
                        <div className="rounded-xl border border-white/20 bg-black/25 px-2 py-2.5 backdrop-blur-sm">
                          <div className="font-mono text-2xl font-black text-white tabular-nums">
                            {renderRollingDigits(
                              String(evaluated.countdown.minutes).padStart(2, '0'),
                            )}
                          </div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                            Menit
                          </div>
                        </div>
                        <div className="rounded-xl border border-[#FDE68A]/35 bg-black/30 px-2 py-2.5 backdrop-blur-sm">
                          <div className="font-mono text-2xl font-black text-[#FEF08A] tabular-nums">
                            {renderRollingDigits(
                              String(evaluated.countdown.seconds).padStart(2, '0'),
                            )}
                          </div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[#FDE68A]">
                            Detik
                          </div>
                        </div>
                      </div>

                      {/* Indikator Progres */}
                      <div className="relative z-10 mt-4">
                        <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-emerald-50">
                          <span>Progres menuju {evaluated.countdown.prayerName}</span>
                          <span className="font-mono text-[#FEF08A] tabular-nums">
                            {evaluated.countdown.progressPercent}%
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/30 p-0.5 ring-1 ring-white/10">
                          <div
                            className="imaruna-spt-progress-fill h-full rounded-full bg-[#EAB308] bg-gradient-to-r from-[#D4AF37] via-[#FDE68A] to-[#FEF08A]"
                            style={{
                              width: `${evaluated.countdown.progressPercent}%`,
                              minWidth: evaluated.countdown.progressPercent > 0 ? '6px' : '0px',
                            }}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex h-full items-center justify-center py-6 text-xs font-semibold text-emerald-100">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Memuat hitung mundur jadwal salat...
                    </div>
                  )}
                </div>
              </div>

              {/* B. Jadwal Salat Lima Waktu */}
              {evaluated && (
                <div className="imaruna-spt-cards-grid grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {evaluated.cards.map((card) => (
                    <div
                      key={card.key}
                      data-testid={`visitor-prayer-card-${card.key}`}
                      className={`imaruna-spt-card group relative flex flex-col justify-between rounded-2xl border p-4 ${
                        card.isNext
                          ? 'imaruna-spt-card-next border-[#C5A15A] bg-[#0B5137] bg-gradient-to-br from-[#073B28] via-[#0B5137] to-[#0E5E40] text-white shadow-lg ring-2 ring-[#C5A15A]/70'
                          : card.isPassed
                            ? 'border-slate-200 bg-slate-50 text-[#1E293B] shadow-sm'
                            : 'border-emerald-900/15 bg-white text-[#0F172A] shadow-sm hover:border-[#0B5137]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`imaruna-spt-card-icon flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-300 ${
                            card.isNext
                              ? 'bg-white/15'
                              : card.isPassed
                                ? 'bg-slate-200/80'
                                : 'bg-[#E8F4ED]'
                          }`}
                        >
                          {renderPrayerIcon(card.key, card.isNext, card.isPassed)}
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide transition-colors duration-300 ${
                            card.isNext
                              ? 'bg-[#FDE68A] text-[#052E20]'
                              : card.isPassed
                                ? 'bg-slate-200 text-slate-700'
                                : 'bg-[#E8F4ED] text-[#0B5137]'
                          }`}
                        >
                          {card.statusLabel}
                        </span>
                      </div>

                      <div className="mt-4">
                        <div
                          className={`text-xs font-extrabold uppercase tracking-wider transition-colors duration-300 ${
                            card.isNext
                              ? 'text-emerald-100'
                              : card.isPassed
                                ? 'text-slate-600'
                                : 'text-[#475569]'
                          }`}
                        >
                          {card.label}
                        </div>
                        <div className="mt-0.5 flex items-baseline gap-1.5">
                          <span
                            className={`font-mono text-2xl font-black tabular-nums transition-colors duration-300 ${
                              card.isNext
                                ? 'text-white'
                                : card.isPassed
                                  ? 'text-[#334155]'
                                  : 'text-[#0F172A]'
                            }`}
                          >
                            {card.time}
                          </span>
                          <span
                            className={`text-[11px] font-bold transition-colors duration-300 ${
                              card.isNext
                                ? 'text-[#FDE68A]'
                                : card.isPassed
                                  ? 'text-slate-500'
                                  : 'text-[#475569]'
                            }`}
                          >
                            {visitorLocation.timezoneCode}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <VisitorLocationModal
        open={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        currentLocation={visitorLocation}
        permissionState={permissionState}
        errorReason={errorReason}
        onSelectCity={selectManualCity}
        onRequestGps={requestGpsLocation}
      />
    </section>
  );
};

