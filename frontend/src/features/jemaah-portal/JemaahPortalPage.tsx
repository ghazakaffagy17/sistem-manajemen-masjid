import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  BellRing,
  BookOpen,
  Building2,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CheckCheck,
  Compass,
  CreditCard,
  Heart,
  HeartHandshake,
  HeartOff,
  LogOut,
  MapPin,
  Megaphone,
  Newspaper,
  Pencil,
  Pin,
  Radio,
  Rss,
  Search,
  Share2,
  UserCheck,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { EmptyStateView } from '@/components/common/EmptyStateView';
import { ModalDialog } from '@/components/common/ModalDialog';
import { QrisDisplayWidget } from '@/components/common/QrisDisplayWidget';
import { ShareArticleModal } from '@/components/common/ShareArticleModal';
import { ZakatPaymentContent, ZakatPaymentModal } from '@/components/common/ZakatPaymentModal';
import { MosquePrayerScheduleCard } from '@/features/prayer-times/MosquePrayerScheduleCard';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge, getStatusTone } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { activityService } from '@/services/endpoints/activityService';
import { articleService } from '@/services/endpoints/articleService';
import { authService } from '@/services/endpoints/authService';
import { followService } from '@/services/endpoints/followService';
import { notificationService } from '@/services/endpoints/notificationService';
import { publicService } from '@/services/endpoints/publicService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import type { Activity, Mosque, MosqueArticle, PrayerSchedule } from '@/types';
import {
  ACTIVITY_STATUS_LABELS,
  ARTICLE_CATEGORIES,
  formatDateID,
  formatDateTimeID,
  PRAYER_TIME_LABELS,
  resolveActivityStatusByTime,
} from '@/utils/formatters';

type JemaahTab =
  | 'kta'
  | 'zakat'
  | 'my-activities'
  | 'agenda'
  | 'announcements'
  | 'news'
  | 'mosques'
  | 'feed'
  | 'notifications';

const VALID_JEMAAH_TABS: readonly JemaahTab[] = [
  'kta',
  'zakat',
  'my-activities',
  'agenda',
  'announcements',
  'news',
  'mosques',
  'feed',
  'notifications',
];

function resolveInitialTab(rawTab: string | null): JemaahTab {
  if (rawTab && (VALID_JEMAAH_TABS as readonly string[]).includes(rawTab)) {
    return rawTab as JemaahTab;
  }
  return 'kta';
}

export const JemaahPortalPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const clearSession = useAuthStore((s) => s.clearSession);
  const pushToast = useAppStore((s) => s.pushToast);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const tabFromUrl = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<JemaahTab>(() => resolveInitialTab(tabFromUrl));
  const [selectedMosqueId, setSelectedMosqueId] = useState<string>(user?.mosque_id ?? '');
  const [mosqueSearch, setMosqueSearch] = useState('');
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [donationModalMosque, setDonationModalMosque] = useState<Mosque | null>(null);
  const [zakatModalMosque, setZakatModalMosque] = useState<Mosque | null>(null);
  const [articleMosqueFilter, setArticleMosqueFilter] = useState<'all' | 'active'>('all');
  const [articleCategoryFilter, setArticleCategoryFilter] = useState('all');
  const [articleSearch, setArticleSearch] = useState('');
  const [sharingArticle, setSharingArticle] = useState<MosqueArticle | null>(null);

  useEffect(() => {
    if (tabFromUrl) {
      setActiveTab(resolveInitialTab(tabFromUrl));
    }
  }, [tabFromUrl]);

  const [editName, setEditName] = useState(user?.name ?? '');
  const [editPhone, setEditPhone] = useState(user?.phone ?? '');

  const { data: allMosques = [], isLoading: loadingMosques } = useQuery({
    queryKey: ['public-mosques'],
    queryFn: () => publicService.getMosques(),
  });

  const { data: myMosques = [], isLoading: loadingMyMosques } = useQuery({
    queryKey: ['my-followed-mosques'],
    queryFn: () => followService.getMyMosques(),
  });

  const { data: feed = [], isLoading: loadingFeed } = useQuery({
    queryKey: ['jemaah-feed'],
    queryFn: () => followService.getFeed(),
    refetchInterval: 15_000,
  });

  const { data: notifData, isLoading: loadingNotifs } = useQuery({
    queryKey: ['jemaah-notifications'],
    queryFn: () => notificationService.list(),
    refetchInterval: 15_000,
  });

  const { data: publicArticles = [], isLoading: loadingArticles } = useQuery({
    queryKey: ['public-articles'],
    queryFn: () => articleService.listPublic(),
    refetchInterval: 15_000,
  });

  const activeMosqueId =
    selectedMosqueId || user?.mosque_id || myMosques[0]?.id || allMosques[0]?.id || '';

  const activeMosque = useMemo(
    () => allMosques.find((m) => m.id === activeMosqueId) ?? allMosques[0],
    [allMosques, activeMosqueId],
  );

  const { data: mosqueDetail } = useQuery({
    queryKey: ['public-mosque-detail', activeMosqueId],
    queryFn: () => publicService.getMosqueDetail(activeMosqueId),
    enabled: Boolean(activeMosqueId),
  });

  const { data: activities = [], isLoading: loadingActivities } = useQuery({
    queryKey: ['public-activities', activeMosqueId],
    queryFn: () => publicService.getActivities(activeMosqueId),
    enabled: Boolean(activeMosqueId),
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

  const { data: schedules = [] } = useQuery({
    queryKey: ['public-schedules', activeMosqueId],
    queryFn: () => publicService.getSchedules(activeMosqueId),
    enabled: Boolean(activeMosqueId) && activeTab === 'agenda',
  });

  const { data: announcements = [], isLoading: loadingAnnouncements } = useQuery({
    queryKey: ['public-announcements', activeMosqueId],
    queryFn: () => publicService.getAnnouncements(activeMosqueId),
    enabled: Boolean(activeMosqueId) && activeTab === 'announcements',
  });

  const followedIds = useMemo(
    () => new Set(myMosques.map((m) => m.id)),
    [myMosques],
  );

  const registeredIds = useMemo(
    () => new Set(user?.registered_activity_ids ?? []),
    [user?.registered_activity_ids],
  );

  const myRegisteredActivities = useMemo(
    () => activities.filter((a) => registeredIds.has(a.id)),
    [activities, registeredIds],
  );

  const refreshProfileMe = async () => {
    try {
      const freshUser = await authService.me();
      setUser(freshUser);
    } catch {
      // Ignore silent refresh error
    }
  };

  const registerActivityMutation = useMutation({
    mutationFn: ({ mId, aId, isRegistered }: { mId: string; aId: string; isRegistered: boolean }) =>
      isRegistered
        ? activityService.unregisterJemaah(mId, aId)
        : activityService.registerJemaah(mId, aId),
    onSuccess: async (_, vars) => {
      await refreshProfileMe();
      queryClient.invalidateQueries({ queryKey: ['public-activities', vars.mId] });
      pushToast(
        vars.isRegistered
          ? 'Pendaftaran kegiatan berhasil dibatalkan.'
          : 'Anda berhasil terdaftar pada kegiatan ini!',
        'success',
      );
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal memproses pendaftaran kegiatan.'), 'error');
    },
  });

  const toggleFollowMutation = useMutation({
    mutationFn: ({ mId, isFollowing }: { mId: string; isFollowing: boolean }) =>
      isFollowing ? followService.unfollow(mId) : followService.follow(mId),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['my-followed-mosques'] });
      queryClient.invalidateQueries({ queryKey: ['jemaah-feed'] });
      queryClient.invalidateQueries({ queryKey: ['jemaah-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['public-mosques'] });
      pushToast(
        vars.isFollowing ? 'Berhenti mengikuti masjid.' : 'Berhasil mengikuti masjid!',
        'success',
      );
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal mengubah status follow masjid.'), 'error');
    },
  });

  const readNotifMutation = useMutation({
    mutationFn: (id: number) => notificationService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jemaah-notifications'] });
    },
  });

  const readAllNotifMutation = useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jemaah-notifications'] });
      pushToast('Semua notifikasi ditandai sudah dibaca.', 'success');
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: () =>
      authService.updateProfile({
        name: editName.trim(),
        phone: editPhone.trim(),
      }),
    onSuccess: (updated) => {
      setUser(updated);
      setProfileModalOpen(false);
      pushToast('Profil Jamaah/Publik berhasil diperbarui.', 'success');
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal memperbarui profil.'), 'error');
    },
  });

  const filteredExploreMosques = useMemo(() => {
    const q = mosqueSearch.trim().toLowerCase();
    if (!q) return allMosques;
    return allMosques.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.city.toLowerCase().includes(q) ||
        m.type.toLowerCase().includes(q),
    );
  }, [allMosques, mosqueSearch]);

  const notifications = notifData?.notifications ?? [];
  const unreadCount = notifData?.unread_count ?? 0;

  const currentMosqueForKta = mosqueDetail ?? activeMosque;

  const filteredArticles = useMemo(() => {
    const q = articleSearch.trim().toLowerCase();
    return publicArticles.filter((a) => {
      const matchMosque = articleMosqueFilter === 'all' || a.mosque_id === activeMosqueId;
      const matchCat = articleCategoryFilter === 'all' || a.category === articleCategoryFilter;
      const matchSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.content.toLowerCase().includes(q) ||
        a.author_name.toLowerCase().includes(q) ||
        (a.mosque_name ?? '').toLowerCase().includes(q);
      return matchMosque && matchCat && matchSearch;
    });
  }, [publicArticles, articleMosqueFilter, activeMosqueId, articleCategoryFilter, articleSearch]);

  const tabs: Array<{ id: JemaahTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'kta', label: 'KTA & Ringkasan', icon: <CreditCard className="h-4 w-4" /> },
    { id: 'zakat', label: 'Zakat & Wakaf', icon: <HeartHandshake className="h-4 w-4" /> },
    { id: 'my-activities', label: 'Kegiatan Saya', icon: <CalendarCheck className="h-4 w-4" /> },
    { id: 'agenda', label: 'Agenda Masjid', icon: <CalendarDays className="h-4 w-4" /> },
    { id: 'announcements', label: 'Pengumuman', icon: <Megaphone className="h-4 w-4" /> },
    { id: 'news', label: 'Berita & Dakwah', icon: <Newspaper className="h-4 w-4" /> },
    { id: 'mosques', label: 'Masjid Saya & Eksplorasi', icon: <Compass className="h-4 w-4" /> },
    { id: 'feed', label: 'Update Masjid', icon: <Rss className="h-4 w-4" /> },
    {
      id: 'notifications',
      label: 'Notifikasi',
      icon: <Bell className="h-4 w-4" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
  ];

  const scheduleColumns: DataTableColumn<PrayerSchedule>[] = [
    {
      key: 'date',
      header: 'Tanggal',
      render: (s) => <span className="font-semibold">{formatDateID(s.schedule_date)}</span>,
    },
    {
      key: 'prayer',
      header: 'Waktu',
      render: (s) => (
        <StatusBadge label={PRAYER_TIME_LABELS[s.prayer_time] ?? s.prayer_time} tone="success" />
      ),
    },
    {
      key: 'role',
      header: 'Petugas',
      render: (s) => (
        <StatusBadge label={s.officer_type === 'muazin' ? 'Muazin' : 'Imam'} tone="info" />
      ),
    },
    {
      key: 'name',
      header: 'Nama Petugas',
      render: (s) => <span className="font-bold">{s.officer_name}</span>,
    },
    {
      key: 'time',
      header: 'Jam',
      render: (s) => <span className="font-mono text-xs">{s.time_start || '-'}</span>,
    },
  ];

  const handleConfirmLogout = () => {
    setLogoutConfirmOpen(false);
    clearSession();
    pushToast('Anda telah keluar dari akun Jamaah/Publik.', 'info');
    navigate('/');
  };

  return (
    <div className="imaruna-page-bg min-h-screen w-full text-[#172033]">
      {/* Navbar Portal Jamaah/Publik */}
      <header className="sticky top-0 z-30 w-full border-b border-slate-200/70 bg-white/45 backdrop-blur-xs">
        <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo
              subtitleText="Portal Personalisasi Jamaah/Publik IMARUNA"
              compact
              onClick={() => navigate('/')}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/portal-publik"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#64748B] hover:text-[#172033]"
            >
              <Compass className="h-3.5 w-3.5" /> Portal Publik
            </Link>
            <button
              type="button"
              onClick={() => {
                setEditName(user?.name ?? '');
                setEditPhone(user?.phone ?? '');
                setProfileModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B5137]/25 bg-[#E8F4ED] px-3 py-1.5 text-xs font-bold text-[#0B5137]"
            >
              <Pencil className="h-3.5 w-3.5" /> Profil ({user?.name})
            </button>
            <button
              type="button"
              onClick={() => setLogoutConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-3.5 w-3.5" /> Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="w-full max-w-none space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Banner Sambutan */}
        <section className="w-full rounded-2xl bg-gradient-to-r from-[#052B1E] via-[#0B5137] to-[#0E5E40] p-6 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-50">
                <UserCheck className="h-3.5 w-3.5" /> Jamaah/Publik Terdaftar •{' '}
                {user?.membership_number || 'KTA Aktif'}
              </span>
              <h1 className="mt-2.5 text-2xl font-extrabold">
                Assalamu&apos;alaikum, {user?.name}
              </h1>
              <p className="mt-1 text-sm text-emerald-100">
                Sedang meninjau {currentMosqueForKta?.name ?? user?.mosque_name ?? 'Komunitas IMARUNA'} • Pilih berbagai masjid terdaftar di sebelah kanan.
              </p>
            </div>

            <div className="flex flex-col gap-1.5 rounded-xl bg-white/10 p-2.5 backdrop-blur-xs sm:flex-row sm:items-center sm:gap-2.5">
              <div className="flex items-center gap-1.5 px-1 text-xs font-semibold text-emerald-50">
                <Building2 className="h-4 w-4 shrink-0 text-emerald-100" />
                <span>Pilih Masjid Terdaftar:</span>
              </div>
              <select
                value={activeMosqueId}
                onChange={(e) => setSelectedMosqueId(e.target.value)}
                aria-label="Pilih masjid terdaftar yang ditinjau"
                className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#172033] focus:outline-none"
              >
                {allMosques.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — {m.city}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Jadwal Waktu Salat Lokasi Masjid Aktif */}
        {currentMosqueForKta && (
          <MosquePrayerScheduleCard mosque={currentMosqueForKta} compact />
        )}

        {/* Notifikasi Pengumuman Otomatis Terjadwal Kajian Rutin */}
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
                        : ''}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold opacity-80">
                      <CalendarClock className="h-3 w-3" />
                      Live Terjadwal
                    </span>
                  </div>
                  <h4 className="mt-1 text-base font-extrabold text-slate-900">
                    {activeRoutineKajian.title}
                  </h4>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Narasumber:{' '}
                    <strong>{activeRoutineKajian.speaker || 'Asatidz'}</strong> •{' '}
                    Waktu: <strong>{activeRoutineKajian.time}</strong> • Lokasi:{' '}
                    <strong>{activeRoutineKajian.location}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('agenda')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition shadow-xs ${
                    activeRoutineKajian.status === 'berlangsung'
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-[#0B5137] text-white hover:bg-[#073B28]'
                  }`}
                >
                  Buka Agenda Kajian
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Navigasi 7 Tab */}
        <div className="flex w-full flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold whitespace-nowrap transition sm:text-sm ${
                activeTab === tab.id
                  ? 'bg-[#0B5137] text-white shadow-xs'
                  : 'text-[#64748B] hover:bg-slate-50 hover:text-[#172033]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-900">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* TAB 0: KTA & Ringkasan + QRIS Donasi */}
        {activeTab === 'kta' && (
          <div className="space-y-6">
            <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard
                title="Masjid Diikuti"
                value={myMosques.length}
                subtitle="Menerima pembaruan jadwal & kajian"
                icon={<Heart className="h-5 w-5" />}
                tone="green"
              />
              <StatCard
                title="Kegiatan Terdaftar"
                value={registeredIds.size}
                subtitle="Pendaftaran acara aktif Anda"
                icon={<CalendarCheck className="h-5 w-5" />}
                tone="blue"
              />
              <StatCard
                title="Notifikasi Baru"
                value={unreadCount}
                subtitle="Pemberitahuan belum dibaca"
                icon={<Bell className="h-5 w-5" />}
                tone="amber"
              />
            </div>

            <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Kartu Tanda Anggota (KTA) Digital */}
              <div className="rounded-2xl bg-gradient-to-br from-[#063827] via-[#0B5137] to-[#0E5E40] p-6 text-white shadow-md lg:col-span-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-emerald-200">
                      KARTU TANDA ANGGOTA DIGITAL
                    </div>
                    <div className="mt-1 text-lg font-extrabold">IMARUNA JAMAAH / PUBLIK</div>
                  </div>
                  <StatusBadge label="Aktif" tone="success" />
                </div>

                <div className="mt-6 space-y-2 border-t border-white/15 pt-4">
                  <div className="text-xs text-emerald-100/80">Nomor Keanggotaan</div>
                  <div className="font-mono text-xl font-extrabold tracking-wider">
                    {user?.membership_number || 'JM-IMARUNA-AKTIF'}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-emerald-100/75">Nama Lengkap</div>
                    <div className="mt-0.5 font-bold">{user?.name}</div>
                  </div>
                  <div>
                    <div className="text-emerald-100/75">No. Telepon</div>
                    <div className="mt-0.5 font-bold">{user?.phone || '-'}</div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-emerald-100/75">Masjid Pilihan Aktif</div>
                    <div className="mt-0.5 font-bold">
                      {currentMosqueForKta?.name ?? user?.mosque_name ?? '-'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Saluran Donasi Bank & Barcode QRIS Masjid Dipilih */}
              <div className="lg:col-span-7">
                {currentMosqueForKta ? (
                  <QrisDisplayWidget
                    mosqueId={currentMosqueForKta.id}
                    defaultDonorName={user?.name}
                    mosqueName={currentMosqueForKta.name}
                    qrisImage={currentMosqueForKta.qris_image}
                    bankName={currentMosqueForKta.bank_name}
                    bankAccount={currentMosqueForKta.bank_account}
                    onOpenZakatModal={() => setZakatModalMosque(currentMosqueForKta)}
                    onAutoRecorded={() => {
                      void queryClient.invalidateQueries({ queryKey: ['finances', currentMosqueForKta.id] });
                      void queryClient.invalidateQueries({ queryKey: ['finance-summary', currentMosqueForKta.id] });
                    }}
                  />
                ) : (
                  <EmptyStateView title="Memuat profil masjid..." />
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB ZAKAT & WAKAF (QRIS Zakat Terpisah + Konfirmasi WA Masjid) */}
        {activeTab === 'zakat' && (
          <div className="space-y-4">
            {currentMosqueForKta ? (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
                      <HeartHandshake className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-base font-extrabold text-[#172033]">
                        Zakat &amp; Wakaf — {currentMosqueForKta.name}
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        Gunakan QRIS Zakat &amp; nomor WhatsApp konfirmasi milik {currentMosqueForKta.name} (terpisah dari QRIS Infaq/Sedekah).
                      </p>
                    </div>
                  </div>
                </div>

                <ZakatPaymentContent
                  mosque={currentMosqueForKta}
                  defaultPersonName={user?.name}
                  onOpenPopupModal={() => setZakatModalMosque(currentMosqueForKta)}
                  onAutoRecorded={() => {
                    void queryClient.invalidateQueries({ queryKey: ['mosque-zakat', currentMosqueForKta.id] });
                    void queryClient.invalidateQueries({ queryKey: ['finances', currentMosqueForKta.id] });
                    void queryClient.invalidateQueries({ queryKey: ['finance-summary', currentMosqueForKta.id] });
                  }}
                />
              </section>
            ) : (
              <EmptyStateView title="Memuat profil masjid..." />
            )}
          </div>
        )}

        {/* TAB 1: Kegiatan Saya */}
        {activeTab === 'my-activities' && (
          <div className="w-full space-y-4">
            {myRegisteredActivities.length === 0 ? (
              <EmptyStateView
                title="Anda belum mendaftar pada kegiatan masjid"
                description="Buka tab Agenda Masjid untuk menelusuri kegiatan tersedia dan mendaftar secara online."
                actionLabel="Lihat Agenda Masjid"
                onAction={() => setActiveTab('agenda')}
              />
            ) : (
              <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {myRegisteredActivities.map((act) => (
                  <div
                    key={act.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge label={act.category} tone="info" />
                        <StatusBadge label="Terdaftar" tone="success" />
                      </div>
                      <h3 className="mt-3 text-base font-bold text-[#172033]">{act.title}</h3>
                      <p className="mt-1 text-xs text-[#64748B]">
                        {formatDateID(act.date)} • {act.time}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748B]">{act.location}</p>
                    </div>
                    <div className="mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-red-600 hover:bg-red-50"
                        isLoading={registerActivityMutation.isPending}
                        onClick={() =>
                          registerActivityMutation.mutate({
                            mId: act.mosque_id,
                            aId: act.id,
                            isRegistered: true,
                          })
                        }
                      >
                        Batalkan Pendaftaran
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Agenda Masjid (Kegiatan + Jadwal Sholat + Kajian) */}
        {activeTab === 'agenda' && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-3 text-base font-bold text-[#172033]">
                Kegiatan &amp; Kajian Terbuka — {activeMosque?.name}
              </h2>
              {loadingActivities ? (
                <div className="h-36 w-full animate-pulse rounded-xl bg-slate-200/70" />
              ) : activities.length === 0 ? (
                <EmptyStateView title="Belum ada agenda kegiatan & kajian terbuka di masjid ini" />
              ) : (
                <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {activities.map((act: Activity) => {
                    const isReg = registeredIds.has(act.id);
                    return (
                      <div
                        key={act.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <StatusBadge label={act.category} tone="info" />
                            <StatusBadge
                              label={ACTIVITY_STATUS_LABELS[act.status] ?? act.status}
                              tone={getStatusTone(act.status)}
                            />
                          </div>
                          <h3 className="mt-3 text-base font-bold text-[#172033]">{act.title}</h3>
                          <p className="mt-1 text-xs text-[#64748B]">
                            Pemateri: <strong>{act.speaker}</strong>
                          </p>
                          <p className="mt-1 text-xs text-[#64748B]">
                            {formatDateID(act.date)} • {act.time} • {act.location}
                          </p>
                          <p className="mt-2 line-clamp-2 text-xs text-[#64748B]">
                            {act.description}
                          </p>
                        </div>
                        <div className="mt-4">
                          <Button
                            size="sm"
                            variant={isReg ? 'secondary' : 'primary'}
                            className="w-full"
                            isLoading={registerActivityMutation.isPending}
                            onClick={() =>
                              registerActivityMutation.mutate({
                                mId: act.mosque_id,
                                aId: act.id,
                                isRegistered: isReg,
                              })
                            }
                          >
                            {isReg ? 'Terdaftar (Klik untuk Batal)' : 'Daftar Kegiatan Ini'}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h2 className="mb-3 text-base font-bold text-[#172033]">
                Jadwal Imam & Muazin — {activeMosque?.name}
              </h2>
              <DataTableWrapper
                caption="Jadwal Imam dan Muazin"
                data={schedules}
                columns={scheduleColumns}
                keyExtractor={(s) => s.id}
              />
            </div>
          </div>
        )}

        {/* TAB 3: Pengumuman Masjid */}
        {activeTab === 'announcements' && (
          <div className="space-y-4">
            {loadingAnnouncements ? (
              <div className="h-32 w-full animate-pulse rounded-xl bg-slate-200/70" />
            ) : announcements.length === 0 ? (
              <EmptyStateView title="Belum ada pengumuman dari masjid ini" />
            ) : (
              <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
                {announcements.map((ann) => (
                  <article
                    key={ann.id}
                    className={`rounded-xl border bg-white p-5 shadow-xs ${
                      ann.is_pinned ? 'border-[#0B5137]/40 ring-1 ring-[#0B5137]/15' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <StatusBadge label={ann.category} tone="info" />
                        {ann.is_pinned && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                            <Pin className="h-3 w-3" /> Disematkan
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#64748B]">{formatDateID(ann.date)}</span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#172033]">{ann.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">{ann.content}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Berita, Nasihat & Dakwah Islam */}
        {activeTab === 'news' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={articleSearch}
                  onChange={(e) => setArticleSearch(e.target.value)}
                  placeholder="Cari judul nasihat, ceramah, atau berita Islam..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-[#0B5137] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={articleMosqueFilter}
                  onChange={(e) => setArticleMosqueFilter(e.target.value as 'all' | 'active')}
                  aria-label="Filter sumber masjid berita"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033]"
                >
                  <option value="all">Semua Masjid</option>
                  <option value="active">
                    Hanya {activeMosque?.name || 'Masjid Dipilih'}
                  </option>
                </select>
                <select
                  value={articleCategoryFilter}
                  onChange={(e) => setArticleCategoryFilter(e.target.value)}
                  aria-label="Filter kategori berita dakwah"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033]"
                >
                  <option value="all">Semua Kategori</option>
                  {ARTICLE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loadingArticles ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3].map((idx) => (
                  <div key={idx} className="h-60 animate-pulse rounded-xl bg-slate-200/70" />
                ))}
              </div>
            ) : filteredArticles.length === 0 ? (
              <EmptyStateView
                title="Belum ada artikel berita atau nasihat"
                description="Artikel nasihat, ringkasan ceramah, dan berita masjid dari takmir akan tampil di sini."
              />
            ) : (
              <div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredArticles.map((art) => (
                  <article
                    key={art.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-[#0B5137]/40"
                  >
                    <div>
                      {art.image_url ? (
                        <img
                          src={art.image_url}
                          alt={art.title}
                          loading="lazy"
                          className="h-44 w-full border-b border-slate-100 object-cover"
                        />
                      ) : (
                        <div className="flex h-36 w-full items-center justify-center border-b border-slate-100 bg-gradient-to-br from-[#E8F4ED] to-emerald-50 text-[#0B5137]">
                          <Newspaper className="h-10 w-10 opacity-70" />
                        </div>
                      )}
                      <div className="p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <StatusBadge label={art.category} tone="info" />
                          <span className="text-[11px] font-bold text-[#0B5137]">
                            {art.mosque_name}
                          </span>
                        </div>
                        <h3 className="mt-3 line-clamp-2 text-base font-extrabold text-[#172033]">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/berita-dakwah/${encodeURIComponent(art.slug?.trim() || art.id)}`,
                                { state: { from: '/jamaah?tab=news' } },
                              )
                            }
                            className="text-left hover:text-[#0B5137]"
                          >
                            {art.title}
                          </button>
                        </h3>
                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#64748B]">
                          {art.content}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3.5">
                      <div className="text-[11px] text-[#64748B]">
                        <div className="font-semibold text-[#172033]">{art.author_name}</div>
                        <div>{formatDateTimeID(art.created_at)}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSharingArticle(art)}
                          aria-label={`Bagikan ${art.title}`}
                        >
                          <Share2 className="h-3.5 w-3.5" /> Bagikan
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            navigate(
                              `/berita-dakwah/${encodeURIComponent(art.slug?.trim() || art.id)}`,
                              { state: { from: '/jamaah?tab=news' } },
                            )
                          }
                        >
                          Baca Selengkapnya
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Masjid Saya & Eksplorasi Masjid */}
        {activeTab === 'mosques' && (
          <div className="space-y-6">
            <div>
              <h2 className="mb-3 text-base font-bold text-[#172033]">
                Masjid yang Anda Ikuti ({myMosques.length})
              </h2>
              {loadingMyMosques ? (
                <div className="h-32 w-full animate-pulse rounded-xl bg-slate-200/70" />
              ) : myMosques.length === 0 ? (
                <EmptyStateView
                  title="Anda belum mengikuti masjid mana pun"
                  description="Jelajahi direktori masjid di bawah untuk mulai mengikuti dan menerima notifikasi otomatis."
                />
              ) : (
                <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {myMosques.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-col justify-between rounded-xl border border-[#0B5137]/25 bg-white p-5 shadow-xs"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <StatusBadge label="Diikuti" tone="success" />
                          <span className="text-xs text-[#64748B]">
                            {m.follower_count} pengikut
                          </span>
                        </div>
                        <h3 className="mt-3 text-base font-bold text-[#172033]">{m.name}</h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-[#64748B]">
                          <MapPin className="h-3.5 w-3.5" />
                          {[m.city, m.province].filter(Boolean).join(', ')}
                        </p>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            const fullMosque = allMosques.find((x) => x.id === m.id);
                            if (fullMosque) setDonationModalMosque(fullMosque);
                          }}
                        >
                          Infaq &amp; QRIS
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            const fullMosque = allMosques.find((x) => x.id === m.id);
                            if (fullMosque) setZakatModalMosque(fullMosque);
                          }}
                        >
                          <HeartHandshake className="h-3.5 w-3.5" /> Zakat &amp; Wakaf
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() =>
                            toggleFollowMutation.mutate({ mId: m.id, isFollowing: true })
                          }
                        >
                          <HeartOff className="h-3.5 w-3.5" /> Batal Ikuti
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4 border-t border-slate-200 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#172033]">
                    Eksplorasi Direktori Masjid IMARUNA
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Ikuti masjid sekitar Anda untuk mendapatkan pembaruan kajian & pengumuman.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="search"
                    value={mosqueSearch}
                    onChange={(e) => setMosqueSearch(e.target.value)}
                    placeholder="Cari nama masjid atau kota..."
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-[#0B5137] focus:outline-none"
                  />
                </div>
              </div>

              {loadingMosques ? (
                <div className="h-40 w-full animate-pulse rounded-xl bg-slate-200/70" />
              ) : (
                <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filteredExploreMosques.map((m) => {
                    const isFollow = followedIds.has(m.id);
                    return (
                      <div
                        key={m.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <StatusBadge label="Terdaftar" tone="neutral" />
                            <span className="text-xs text-[#64748B]">
                              {m.follower_count ?? 0} pengikut
                            </span>
                          </div>
                          <h3 className="mt-3 text-base font-bold text-[#172033]">{m.name}</h3>
                          <p className="mt-1 text-xs text-[#64748B]">
                            {m.address}, {m.city}
                          </p>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant={isFollow ? 'secondary' : 'primary'}
                            className="flex-1"
                            onClick={() =>
                              toggleFollowMutation.mutate({ mId: m.id, isFollowing: isFollow })
                            }
                          >
                            {isFollow ? (
                              <>
                                <CheckCheck className="h-3.5 w-3.5" /> Mengikuti
                              </>
                            ) : (
                              <>
                                <Heart className="h-3.5 w-3.5" /> Ikuti Masjid
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDonationModalMosque(m)}
                          >
                            Infaq QRIS
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setZakatModalMosque(m)}
                          >
                            <HeartHandshake className="h-3.5 w-3.5" /> Zakat &amp; Wakaf
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: Update Masjid (Feed Gabungan) */}
        {activeTab === 'feed' && (
          <div className="space-y-4">
            {loadingFeed ? (
              <div className="h-32 w-full animate-pulse rounded-xl bg-slate-200/70" />
            ) : feed.length === 0 ? (
              <EmptyStateView
                title="Belum ada pembaruan di linimasa Anda"
                description="Ikuti masjid di tab Masjid Saya & Eksplorasi untuk melihat kabar kegiatan dan kajian terbaru."
              />
            ) : (
              <div className="space-y-3">
                {feed.map((item) => (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="flex w-full flex-col gap-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge
                          label={
                            item.type === 'announcement'
                              ? 'Pengumuman'
                              : item.type === 'study_session'
                                ? 'Kajian'
                                : 'Kegiatan'
                          }
                          tone="info"
                        />
                        <span className="text-xs font-bold text-[#0B5137]">
                          {item.mosque_name}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#172033]">{item.title}</h3>
                      <p className="text-sm text-[#64748B]">{item.description}</p>
                    </div>
                    <div className="shrink-0 text-xs text-[#64748B]">
                      {formatDateTimeID(item.created_at)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: Notifikasi */}
        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#172033]">
                <Bell className="h-4 w-4 text-[#0B5137]" />
                <span>Pusat Notifikasi ({unreadCount} belum dibaca)</span>
              </div>
              {unreadCount > 0 && (
                <Button
                  size="sm"
                  variant="secondary"
                  isLoading={readAllNotifMutation.isPending}
                  onClick={() => readAllNotifMutation.mutate()}
                >
                  <CheckCheck className="h-4 w-4" /> Tandai Semua Dibaca
                </Button>
              )}
            </div>

            {loadingNotifs ? (
              <div className="h-32 w-full animate-pulse rounded-xl bg-slate-200/70" />
            ) : notifications.length === 0 ? (
              <EmptyStateView
                title="Belum ada notifikasi"
                description="Anda akan menerima pemberitahuan setiap kali masjid yang diikuti menerbitkan kabar baru."
              />
            ) : (
              <div className="space-y-3">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`flex flex-wrap items-start justify-between gap-4 rounded-xl border p-4 transition ${
                      notif.is_read
                        ? 'border-slate-200 bg-white'
                        : 'border-[#0B5137]/35 bg-[#E8F4ED]/45'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {!notif.is_read && (
                          <span className="h-2.5 w-2.5 rounded-full bg-[#0B5137]" />
                        )}
                        <span className="text-xs font-bold text-[#0B5137]">
                          {notif.mosque_name || 'Masjid IMARUNA'}
                        </span>
                        <span className="text-[11px] text-[#64748B]">
                          • {formatDateTimeID(notif.created_at)}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[#172033]">{notif.title}</h3>
                      <p className="text-xs text-[#64748B]">{notif.message}</p>
                    </div>

                    {!notif.is_read && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => readNotifMutation.mutate(notif.id)}
                      >
                        <BookOpen className="h-3.5 w-3.5" /> Tandai Dibaca
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal Bagikan Artikel */}
      <ShareArticleModal
        open={Boolean(sharingArticle)}
        article={sharingArticle}
        onClose={() => setSharingArticle(null)}
      />

      {/* Dialog Detail Donasi QRIS Infaq Masjid */}
      <ModalDialog
        open={Boolean(donationModalMosque)}
        onClose={() => setDonationModalMosque(null)}
        title={`Donasi Infaq & QRIS — ${donationModalMosque?.name ?? ''}`}
        subtitle={donationModalMosque ? `${donationModalMosque.address}, ${donationModalMosque.city}` : undefined}
        size="lg"
        footer={
          <Button onClick={() => setDonationModalMosque(null)}>Tutup</Button>
        }
      >
        {donationModalMosque && (
          <QrisDisplayWidget
            mosqueId={donationModalMosque.id}
            defaultDonorName={user?.name}
            mosqueName={donationModalMosque.name}
            qrisImage={donationModalMosque.qris_image}
            bankName={donationModalMosque.bank_name}
            bankAccount={donationModalMosque.bank_account}
            onOpenZakatModal={() => {
              const m = donationModalMosque;
              setDonationModalMosque(null);
              setZakatModalMosque(m);
            }}
            onAutoRecorded={() => {
              void queryClient.invalidateQueries({ queryKey: ['finances', donationModalMosque.id] });
              void queryClient.invalidateQueries({ queryKey: ['finance-summary', donationModalMosque.id] });
            }}
          />
        )}
      </ModalDialog>

      {/* Dialog Popup Zakat & Wakaf (QRIS Zakat Terpisah + WA Masjid + Niat Zakat) */}
      <ZakatPaymentModal
        open={Boolean(zakatModalMosque)}
        mosque={zakatModalMosque}
        defaultPersonName={user?.name}
        onClose={() => setZakatModalMosque(null)}
        onAutoRecorded={() => {
          if (zakatModalMosque?.id) {
            void queryClient.invalidateQueries({ queryKey: ['mosque-zakat', zakatModalMosque.id] });
            void queryClient.invalidateQueries({ queryKey: ['finances', zakatModalMosque.id] });
            void queryClient.invalidateQueries({ queryKey: ['finance-summary', zakatModalMosque.id] });
          }
        }}
      />

      {/* Dialog Edit Profil Jamaah/Publik */}
      <ModalDialog
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title="Perbarui Profil Jamaah/Publik"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setProfileModalOpen(false)}>
              Batal
            </Button>
            <Button
              type="submit"
              form="jemaah-profile-form"
              isLoading={updateProfileMutation.isPending}
            >
              Simpan Profil
            </Button>
          </>
        }
      >
        <form
          id="jemaah-profile-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!editName.trim()) {
              pushToast('Nama wajib diisi.', 'error');
              return;
            }
            updateProfileMutation.mutate();
          }}
          className="space-y-4"
        >
          <Input
            label="Nama Lengkap *"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            required
          />
          <Input
            label="Nomor Telepon / WhatsApp"
            value={editPhone}
            onChange={(e) => setEditPhone(e.target.value)}
          />
        </form>
      </ModalDialog>

      {/* Konfirmasi Keluar */}
      <ConfirmationDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Keluar dari Portal Jamaah/Publik?"
        message="Anda perlu masuk kembali untuk mengakses KTA Digital dan notifikasi Jamaah/Publik."
        confirmLabel="Ya, Keluar"
        cancelLabel="Batal"
        variant="danger"
      />
    </div>
  );
};

