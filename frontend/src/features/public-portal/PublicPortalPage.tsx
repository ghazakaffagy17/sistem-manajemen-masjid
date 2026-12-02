import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  BellRing,
  Building2,
  CalendarClock,
  CalendarDays,
  HeartHandshake,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Pin,
  Radio,
  Search,
  User,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { AnimatedWords } from '@/components/common/AnimatedWords';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { EmptyStateView } from '@/components/common/EmptyStateView';
import { QrisDisplayWidget } from '@/components/common/QrisDisplayWidget';
import { StatusBadge, getStatusTone } from '@/components/common/StatusBadge';
import { ZakatPaymentContent, ZakatPaymentModal } from '@/components/common/ZakatPaymentModal';
import { MosquePrayerScheduleCard } from '@/features/prayer-times/MosquePrayerScheduleCard';
import { publicService } from '@/services/endpoints/publicService';
import type { Activity, Announcement, Mosque, PrayerSchedule } from '@/types';
import {
  ACTIVITY_STATUS_LABELS,
  formatDateID,
  PRAYER_TIME_LABELS,
  SCHEDULE_STATUS_LABELS,
  resolveActivityStatusByTime,
} from '@/utils/formatters';

type PublicTab = 'profil' | 'zakat' | 'jadwal' | 'kegiatan' | 'pengumuman';

export const PublicPortalPage: React.FC = () => {
  const [selectedMosqueId, setSelectedMosqueId] = useState<string>('');
  const [mosqueSearch, setMosqueSearch] = useState('');
  const [activeTab, setActiveTab] = useState<PublicTab>('profil');
  const [prayerFilter, setPrayerFilter] = useState<string>('all');
  const [zakatModalOpen, setZakatModalOpen] = useState(false);

  const { data: mosques = [], isLoading: loadingMosques } = useQuery({
    queryKey: ['public-mosques'],
    queryFn: () => publicService.getMosques(),
  });

  const filteredMosques = useMemo(() => {
    const q = mosqueSearch.trim().toLowerCase();
    if (!q) return mosques;
    return mosques.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.city.toLowerCase().includes(q) ||
        m.type.toLowerCase().includes(q),
    );
  }, [mosques, mosqueSearch]);

  const activeMosque: Mosque | undefined = useMemo(() => {
    if (selectedMosqueId) {
      return mosques.find((m) => m.id === selectedMosqueId) ?? filteredMosques[0] ?? mosques[0];
    }
    return filteredMosques[0] ?? mosques[0];
  }, [mosques, filteredMosques, selectedMosqueId]);

  const effectiveId = activeMosque?.id ?? '';

  const { data: detailMosque } = useQuery({
    queryKey: ['public-mosque-detail', effectiveId],
    queryFn: () => publicService.getMosqueDetail(effectiveId),
    enabled: Boolean(effectiveId),
  });

  const { data: activities = [], isLoading: loadingActivities } = useQuery({
    queryKey: ['public-activities', effectiveId],
    queryFn: () => publicService.getActivities(effectiveId),
    enabled: Boolean(effectiveId),
  });

  const [nowTick, setNowTick] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowTick(Date.now()), 10_000);
    return () => window.clearInterval(timer);
  }, []);

  const routineLectures = useMemo(() => {
    const now = new Date(nowTick);
    return activities
      .filter(
        (a) =>
          a.category.toLowerCase().includes('kajian rutin') &&
          a.status !== 'dibatalkan',
      )
      .map((item) => ({
        ...item,
        status: resolveActivityStatusByTime(
          item.time,
          item.status,
          item.time_start,
          item.time_end,
          now,
          item.date,
        ),
      }))
      .sort((a, b) => {
        if (a.status === 'berlangsung' && b.status !== 'berlangsung') return -1;
        if (b.status === 'berlangsung' && a.status !== 'berlangsung') return 1;
        return 0;
      });
  }, [activities, nowTick]);

  const activeRoutineKajian = routineLectures[0] || null;

  const { data: announcements = [], isLoading: loadingAnnouncements } = useQuery({
    queryKey: ['public-announcements', effectiveId],
    queryFn: () => publicService.getAnnouncements(effectiveId),
    enabled: Boolean(effectiveId),
  });

  const { data: schedules = [], isLoading: loadingSchedules } = useQuery({
    queryKey: ['public-schedules', effectiveId],
    queryFn: () => publicService.getSchedules(effectiveId),
    enabled: Boolean(effectiveId),
  });

  const mosque = detailMosque ?? activeMosque;

  const filteredSchedules = useMemo(() => {
    if (prayerFilter === 'all') return schedules;
    return schedules.filter((s) => s.prayer_time === prayerFilter);
  }, [schedules, prayerFilter]);

  const sortedAnnouncements = useMemo(
    () =>
      [...announcements].sort(
        (a, b) => Number(b.is_pinned) - Number(a.is_pinned),
      ),
    [announcements],
  );

  const scheduleColumns: DataTableColumn<PrayerSchedule>[] = [
    {
      key: 'date',
      header: 'Tanggal',
      render: (item) => (
        <span className="font-semibold text-[#172033]">
          {formatDateID(item.schedule_date)}
        </span>
      ),
    },
    {
      key: 'prayer',
      header: 'Waktu Sholat',
      render: (item) => (
        <StatusBadge
          label={PRAYER_TIME_LABELS[item.prayer_time] ?? item.prayer_time}
          tone="success"
        />
      ),
    },
    {
      key: 'officer_type',
      header: 'Peran Petugas',
      render: (item) => (
        <StatusBadge
          label={item.officer_type === 'muazin' ? 'Muazin' : 'Imam'}
          tone={item.officer_type === 'muazin' ? 'warning' : 'info'}
        />
      ),
    },
    {
      key: 'officer_name',
      header: 'Nama Petugas',
      render: (item) => <span className="font-bold">{item.officer_name}</span>,
    },
    {
      key: 'time_start',
      header: 'Jam',
      render: (item) => <span className="font-mono text-xs">{item.time_start || '-'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => {
        const label = SCHEDULE_STATUS_LABELS[item.status] ?? item.status;
        return <StatusBadge label={label} tone={getStatusTone(item.status)} />;
      },
    },
  ];

  const activityColumns: DataTableColumn<Activity>[] = [
    {
      key: 'title',
      header: 'Nama Kegiatan & Kajian',
      render: (item) => (
        <div>
          <div className="font-bold text-[#172033]">{item.title}</div>
          <div className="text-xs text-[#64748B]">{item.category}</div>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Jadwal',
      render: (item) => (
        <div>
          <div className="font-medium">{formatDateID(item.date)}</div>
          <div className="text-xs text-[#64748B]">{item.time}</div>
        </div>
      ),
    },
    {
      key: 'speaker',
      header: 'Narasumber / Pemateri',
      render: (item) => <span>{item.speaker || '-'}</span>,
    },
    {
      key: 'location',
      header: 'Lokasi & Sasaran',
      render: (item) => (
        <div>
          <div className="text-xs font-medium">{item.location}</div>
          <div className="text-[11px] text-[#64748B]">{item.target_audience}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <StatusBadge
          label={ACTIVITY_STATUS_LABELS[item.status] ?? item.status}
          tone={getStatusTone(item.status)}
        />
      ),
    },
  ];

  const tabs: Array<{ id: PublicTab; label: string; icon: React.ReactNode }> = [
    { id: 'profil', label: 'Profil Masjid & QRIS Infaq', icon: <Building2 className="h-4 w-4" /> },
    { id: 'zakat', label: 'Zakat & Wakaf', icon: <HeartHandshake className="h-4 w-4" /> },
    { id: 'jadwal', label: 'Jadwal Imam & Muazin', icon: <CalendarClock className="h-4 w-4" /> },
    { id: 'kegiatan', label: 'Agenda Kegiatan & Kajian', icon: <CalendarDays className="h-4 w-4" /> },
    { id: 'pengumuman', label: 'Pengumuman Publik', icon: <Megaphone className="h-4 w-4" /> },
  ];

  return (
    <div className="imaruna-page-bg imaruna-page-enter min-h-screen w-full text-[#172033]">
      {/* Navbar Portal Tamu */}
      <header className="imaruna-fade sticky top-0 z-30 w-full border-b border-slate-200/70 bg-white/45 backdrop-blur-xs">
        <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link to="/">
              <BrandLogo subtitleText="Portal Informasi Publik & Tamu" compact />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/login/jamaah"
              className="rounded-lg border border-[#0B5137]/25 bg-[#E8F4ED] px-3.5 py-2 text-xs font-bold text-[#0B5137] hover:bg-[#d7ecdf]"
            >
              Masuk KTA Jamaah/Publik
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:text-[#172033]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Beranda
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full max-w-none space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Panel Pemilih Masjid Publik */}
        <section className="imaruna-card-enter w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <AnimatedWords
                as="h1"
                className="text-lg font-extrabold text-[#172033] sm:text-xl"
                text="Jelajahi Direktori Masjid Terbuka IMARUNA"
                delay={0.25}
                step={0.07}
              />
              <p
                className="imaruna-reveal mt-0.5 text-xs text-[#64748B]"
                style={{ animationDelay: '0.45s' }}
              >
                Pilih masjid untuk meninjau profil resmi, saluran donasi QRIS, jadwal sholat, kajian,
                kegiatan, serta pengumuman tanpa harus masuk akun.
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={mosqueSearch}
                  onChange={(e) => setMosqueSearch(e.target.value)}
                  placeholder="Cari nama masjid / kota..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-[#0B5137] focus:bg-white focus:outline-none"
                />
              </div>
              <select
                value={effectiveId}
                onChange={(e) => setSelectedMosqueId(e.target.value)}
                aria-label="Pilih masjid yang ditampilkan"
                className="min-w-[260px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033] focus:border-[#0B5137] focus:outline-none"
              >
                {filteredMosques.length === 0 ? (
                  <option value="">Tidak ada masjid ditemukan</option>
                ) : (
                  filteredMosques.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — {m.city}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>
        </section>

        {loadingMosques ? (
          <div className="h-48 w-full animate-pulse rounded-2xl bg-slate-200/70" />
        ) : !mosque ? (
          <EmptyStateView
            title="Masjid belum tersedia"
            description="Coba ubah kata kunci pencarian atau periksa kembali daftar masjid terdaftar."
          />
        ) : (
          <>
            {/* Banner Header Masjid Aktif */}
            <section className="w-full rounded-2xl bg-gradient-to-r from-[#052B1E] via-[#0B5137] to-[#0E5E40] p-6 text-white shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold">{mosque.name}</h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-emerald-100">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {mosque.address}, {mosque.city}, {mosque.province}
                    </span>
                    {mosque.takmir_leader && (
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        Takmir: {mosque.takmir_leader}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setZakatModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-[#0B5137] shadow-sm transition hover:bg-emerald-50"
                  >
                    <HeartHandshake className="h-4 w-4 text-[#0B5137]" />
                    Zakat &amp; Wakaf (QRIS)
                  </button>
                  <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
                    <div className="text-lg font-extrabold">{activities.length}</div>
                    <div className="text-[11px] text-emerald-100">Kegiatan &amp; Kajian</div>
                  </div>
                </div>
              </div>
            </section>

            {/* Jadwal Waktu Salat Lokasi Masjid Terdaftar */}
            <MosquePrayerScheduleCard mosque={mosque} />

            {/* Notifikasi Otomatis Terjadwal Kajian Rutin untuk Jamaah & Tamu Portal */}
            {activeRoutineKajian && (
              <div
                className={`relative overflow-hidden rounded-2xl border p-4 shadow-xs transition-all sm:p-5 ${
                  activeRoutineKajian.status === 'berlangsung'
                    ? 'border-red-200 bg-linear-to-r from-red-50 via-rose-50 to-orange-50 text-red-950'
                    : 'border-emerald-200 bg-linear-to-r from-emerald-50 via-teal-50 to-emerald-50/70 text-[#0B5137]'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-xs ${
                        activeRoutineKajian.status === 'berlangsung'
                          ? 'bg-red-600 animate-pulse'
                          : 'bg-[#0B5137]'
                      }`}
                    >
                      {activeRoutineKajian.status === 'berlangsung' ? (
                        <Radio className="h-5 w-5" />
                      ) : (
                        <BellRing className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${
                            activeRoutineKajian.status === 'berlangsung'
                              ? 'bg-red-600 text-white'
                              : 'bg-[#0B5137] text-white'
                          }`}
                        >
                          {activeRoutineKajian.status === 'berlangsung'
                            ? 'Sedang Berlangsung Sekarang'
                            : 'Pengumuman Terjadwal: Kajian Rutin'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold opacity-80">
                          <CalendarClock className="h-3 w-3" />
                          Live Otomatis
                        </span>
                      </div>
                      <h4 className="mt-1 text-base font-extrabold text-slate-900">
                        {activeRoutineKajian.title}
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Narasumber:{' '}
                        <strong>{activeRoutineKajian.speaker || 'Asatidz Masjid'}</strong> •{' '}
                        Waktu: <strong>{activeRoutineKajian.time}</strong> • Lokasi:{' '}
                        <strong>{activeRoutineKajian.location}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('kegiatan')}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition shadow-xs ${
                        activeRoutineKajian.status === 'berlangsung'
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'bg-[#0B5137] text-white hover:bg-[#073B28]'
                      }`}
                    >
                      Lihat Agenda Kajian
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Navigasi Tab */}
            <div className="flex w-full flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-bold whitespace-nowrap transition sm:text-sm ${
                    activeTab === tab.id
                      ? 'bg-[#0B5137] text-white shadow-xs'
                      : 'text-[#64748B] hover:bg-slate-50 hover:text-[#172033]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab 1: Profil & QRIS Donasi (Tanpa founded_year) */}
            {activeTab === 'profil' && (
              <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
                  <h3 className="text-base font-bold text-[#172033]">
                    Profil & Kontak Resmi Masjid
                  </h3>
                  <p className="text-sm leading-relaxed text-[#64748B]">
                    {mosque.description || 'Masjid aktif tergabung dalam ekosistem digital IMARUNA.'}
                  </p>
                  <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
                    <div className="flex items-start gap-2.5">
                      <User className="mt-0.5 h-4 w-4 text-[#0B5137]" />
                      <div>
                        <div className="text-xs text-[#64748B]">Ketua Takmir</div>
                        <div className="font-semibold">{mosque.takmir_leader || '-'}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Phone className="mt-0.5 h-4 w-4 text-[#0B5137]" />
                      <div>
                        <div className="text-xs text-[#64748B]">Telepon</div>
                        <div className="font-semibold">{mosque.phone || '-'}</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5 sm:col-span-2">
                      <Mail className="mt-0.5 h-4 w-4 text-[#0B5137]" />
                      <div>
                        <div className="text-xs text-[#64748B]">Email Resmi</div>
                        <div className="font-semibold break-all">{mosque.email || '-'}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <QrisDisplayWidget
                    mosqueId={mosque.id}
                    mosqueName={mosque.name}
                    qrisImage={mosque.qris_image}
                    bankName={mosque.bank_name}
                    bankAccount={mosque.bank_account}
                    onOpenZakatModal={() => setZakatModalOpen(true)}
                  />
                </div>
              </div>
            )}

            {/* Tab Zakat & Wakaf (QRIS Zakat Terpisah + Konfirmasi WA Masjid) */}
            {activeTab === 'zakat' && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
                      <HeartHandshake className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-extrabold text-[#172033]">
                        Zakat &amp; Wakaf — {mosque.name}
                      </h3>
                      <p className="text-xs text-[#64748B]">
                        Salurkan Zakat Fitrah, Zakat Mal, Fidyah, atau Wakaf melalui QRIS khusus Zakat masjid yang bersangkutan.
                      </p>
                    </div>
                  </div>
                </div>

                <ZakatPaymentContent
                  mosque={mosque}
                  onOpenPopupModal={() => setZakatModalOpen(true)}
                />
              </section>
            )}

            {/* Tab 2: Jadwal Imam & Muazin */}
            {activeTab === 'jadwal' && (
              <div className="w-full space-y-4">
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
                  <span className="px-2 text-xs font-bold text-[#64748B]">Filter Waktu Sholat:</span>
                  {['all', 'subuh', 'zuhur', 'asar', 'magrib', 'isya'].map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => setPrayerFilter(pt)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        prayerFilter === pt
                          ? 'bg-[#0B5137] text-white'
                          : 'bg-slate-100 text-[#64748B] hover:bg-slate-200'
                      }`}
                    >
                      {pt === 'all' ? 'Semua Waktu' : PRAYER_TIME_LABELS[pt]}
                    </button>
                  ))}
                </div>
                <DataTableWrapper
                  caption="Jadwal Imam dan Muazin Publik"
                  data={filteredSchedules}
                  columns={scheduleColumns}
                  keyExtractor={(item) => item.id}
                  isLoading={loadingSchedules}
                  emptyTitle="Belum ada jadwal petugas ibadah"
                  emptyDescription="Jadwal imam dan muazin untuk filter ini belum ditambahkan oleh takmir."
                />
              </div>
            )}

            {/* Tab 3: Agenda Kegiatan & Kajian */}
            {activeTab === 'kegiatan' && (
              <DataTableWrapper
                caption="Daftar Agenda Kegiatan & Kajian Publik"
                data={activities}
                columns={activityColumns}
                keyExtractor={(item) => item.id}
                isLoading={loadingActivities}
                emptyTitle="Belum ada agenda kegiatan & kajian publik"
                emptyDescription="Masjid belum menerbitkan kegiatan atau jadwal kajian terbuka saat ini."
              />
            )}

            {/* Tab 5: Pengumuman Publik */}
            {activeTab === 'pengumuman' && (
              <div className="w-full space-y-4">
                {loadingAnnouncements ? (
                  <div className="h-32 w-full animate-pulse rounded-xl bg-slate-200/70" />
                ) : sortedAnnouncements.length === 0 ? (
                  <EmptyStateView
                    title="Belum ada pengumuman publik"
                    description="Informasi atau maklumat resmi masjid akan tampil di sini."
                  />
                ) : (
                  <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
                    {sortedAnnouncements.map((item: Announcement) => (
                      <article
                        key={item.id}
                        className={`w-full rounded-xl border bg-white p-5 shadow-xs ${
                          item.is_pinned ? 'border-[#0B5137]/40 ring-1 ring-[#0B5137]/15' : 'border-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge label={item.category} tone="info" />
                            {item.is_pinned && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                                <Pin className="h-3 w-3" /> Disematkan
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-[#64748B]">
                            {formatDateID(item.date)}
                          </span>
                        </div>
                        <h3 className="mt-3 text-base font-bold text-[#172033]">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                          {item.content}
                        </p>
                        <div className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-[#64748B]">
                          Diterbitkan oleh: <strong className="text-[#172033]">{item.author}</strong>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      <ZakatPaymentModal
        open={zakatModalOpen}
        mosque={mosque ?? null}
        onClose={() => setZakatModalOpen(false)}
      />
    </div>
  );
};

