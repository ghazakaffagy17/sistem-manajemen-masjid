import React, { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { AdminHeader } from '@/layouts/AdminHeader';
import { AdminSidebar } from '@/layouts/AdminSidebar';
import { mosqueService } from '@/services/endpoints/mosqueService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';

const ROUTE_TITLES: Record<string, string> = {
  '/platform/dashboard': 'Dashboard Platform',
  '/platform/mosques': 'Data Masjid',
  '/platform/users': 'Pengguna Sistem',
  '/platform/articles': 'Rekap Berita & Dakwah',
  '/platform/modules': 'Katalog Modul',
  '/platform/module-config': 'Konfigurasi Modul',
  '/platform/performance': 'Performa Sistem',
  '/platform/settings': 'Pengaturan Platform',
  '/masjid/dashboard': 'Dashboard Masjid',
  '/masjid/profile': 'Profil Masjid',
  '/masjid/activities': 'Manajemen Kegiatan',
  '/masjid/schedules': 'Jadwal Imam & Muazin',
  '/masjid/news': 'Berita & Dakwah',
  '/masjid/finances': 'Manajemen Keuangan',
  '/masjid/zakat': 'Manajemen Zakat',
  '/masjid/public-info': 'Informasi Publik',
  '/masjid/module-config': 'Konfigurasi Modul',
  '/masjid/account': 'Pengaturan Akun',
};

const ROUTE_MODULE_MAP: Record<string, string> = {
  '/masjid/activities': 'ACTIVITIES',
  '/masjid/schedules': 'SCHEDULES',
  '/masjid/news': 'NEWS',
  '/masjid/finances': 'FINANCE',
  '/masjid/zakat': 'ZAKAT',
  '/masjid/public-info': 'PUBLIC_INFO',
};

export const AdminShellLayout: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const setSelectedMosqueId = useAppStore((s) => s.setSelectedMosqueId);
  const pushToast = useAppStore((s) => s.pushToast);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isPlatformAdmin = user?.role === 'ADMIN_PLATFORM';

  const { data: mosques = [] } = useQuery({
    queryKey: ['mosques', user?.role],
    queryFn: () => mosqueService.list(),
    enabled: Boolean(user),
  });

  useEffect(() => {
    if (!user) return;
    if (!isPlatformAdmin && user.mosque_id && selectedMosqueId !== user.mosque_id) {
      setSelectedMosqueId(user.mosque_id);
    } else if (isPlatformAdmin && mosques.length > 0) {
      const exists = mosques.some((m) => m.id === selectedMosqueId);
      if (!exists) {
        setSelectedMosqueId(mosques[0].id);
      }
    }
  }, [user, isPlatformAdmin, mosques, selectedMosqueId, setSelectedMosqueId]);

  const activeMosqueId = isPlatformAdmin ? selectedMosqueId : user?.mosque_id || selectedMosqueId;

  const { data: mosqueModules = [] } = useQuery({
    queryKey: ['mosque-modules', activeMosqueId],
    queryFn: () => mosqueService.getModules(activeMosqueId),
    enabled: Boolean(user) && Boolean(activeMosqueId),
    refetchInterval: 10_000,
  });

  const disabledModuleCodes = useMemo(() => {
    const disabled = new Set<string>();
    for (const m of mosqueModules) {
      if (!m.is_enabled && m.code) {
        disabled.add(m.code.toUpperCase());
      }
    }
    return disabled;
  }, [mosqueModules]);

  if (!user) return null;

  const activeMosque =
    mosques.find((m) => m.id === (isPlatformAdmin ? selectedMosqueId : user.mosque_id)) ??
    mosques[0];

  const pageTitle = ROUTE_TITLES[location.pathname] ?? 'Ringkasan Sistem';
  const breadcrumbSection = isPlatformAdmin ? 'Platform Pusat' : 'Masjid';
  const currentModuleCode = ROUTE_MODULE_MAP[location.pathname];
  const isCurrentRouteDisabled =
    !isPlatformAdmin && Boolean(currentModuleCode) && disabledModuleCodes.has(currentModuleCode);

  const handleConfirmLogout = () => {
    setLogoutConfirmOpen(false);
    clearSession();
    pushToast('Anda telah keluar dari sesi.', 'info');
    navigate('/');
  };

  return (
    <div className="imaruna-page-bg flex min-h-screen w-full text-[#172033]">
      <AdminSidebar
        user={user}
        activeMosque={activeMosque}
        disabledModuleCodes={disabledModuleCodes}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onRequestLogout={() => setLogoutConfirmOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          user={user}
          breadcrumbSection={breadcrumbSection}
          pageTitle={pageTitle}
          mosques={mosques}
          selectedMosqueId={isPlatformAdmin ? selectedMosqueId : user.mosque_id ?? selectedMosqueId}
          onSelectMosque={(id) => setSelectedMosqueId(id)}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onRequestLogout={() => setLogoutConfirmOpen(true)}
        />

        <main className="w-full max-w-none flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {isCurrentRouteDisabled ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <SlidersHorizontal className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-extrabold text-[#172033]">
                Modul Sedang Dinonaktifkan
              </h2>
              <p className="mt-1.5 text-sm text-[#64748B]">
                Fitur <strong>{pageTitle}</strong> sedang berstatus nonaktif untuk masjid ini.
                Aktifkan kembali pada menu Konfigurasi Modul agar dapat digunakan.
              </p>
              <Link
                to="/masjid/module-config"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B5137] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#073B28]"
              >
                <SlidersHorizontal className="h-4 w-4" /> Buka Konfigurasi Modul
              </Link>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>

      <ConfirmationDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Keluar dari IMARUNA?"
        message="Sesi Anda akan diakhiri dan Anda perlu masuk kembali untuk mengakses halaman pengelola."
        confirmLabel="Ya, Keluar"
        cancelLabel="Batal"
        variant="danger"
      />
    </div>
  );
};

