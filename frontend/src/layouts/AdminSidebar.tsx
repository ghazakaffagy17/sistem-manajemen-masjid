import React, { useEffect, useState } from 'react';
import { HeartHandshake } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import {
  Activity as ActivityIcon,
  Blocks,
  Building2,
  CalendarClock,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Newspaper,
  Settings,
  SlidersHorizontal,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { moduleService } from '@/services/endpoints/moduleService';
import type { Mosque, User } from '@/types';
import { cn } from '@/utils/cn';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  moduleCode?: string;
  showPendingModuleBadge?: boolean;
}

const platformNavItems: NavItem[] = [
  { to: '/platform/dashboard', label: 'Dashboard Platform', icon: <LayoutDashboard className="h-4 w-4" /> },
  { to: '/platform/mosques', label: 'Data Masjid', icon: <Building2 className="h-4 w-4" /> },
  { to: '/platform/users', label: 'Pengguna Sistem', icon: <Users className="h-4 w-4" /> },
  { to: '/platform/articles', label: 'Rekap Berita & Dakwah', icon: <Newspaper className="h-4 w-4" /> },
  { to: '/platform/modules', label: 'Katalog Modul', icon: <Blocks className="h-4 w-4" /> },
  { to: '/platform/module-config', label: 'Konfigurasi Modul', icon: <SlidersHorizontal className="h-4 w-4" />, showPendingModuleBadge: true },
  { to: '/platform/performance', label: 'Performa Sistem', icon: <ActivityIcon className="h-4 w-4" /> },
  { to: '/platform/settings', label: 'Pengaturan Platform', icon: <Settings className="h-4 w-4" /> },
];

const mosqueNavItems: NavItem[] = [
  { to: '/masjid/dashboard', label: 'Dashboard Masjid', icon: <LayoutDashboard className="h-4 w-4" /> },
  { to: '/masjid/profile', label: 'Profil Masjid', icon: <Building2 className="h-4 w-4" /> },
  { to: '/masjid/activities', label: 'Manajemen Kegiatan', icon: <CalendarDays className="h-4 w-4" />, moduleCode: 'ACTIVITIES' },
  { to: '/masjid/schedules', label: 'Jadwal Imam & Muazin', icon: <CalendarClock className="h-4 w-4" />, moduleCode: 'SCHEDULES' },
  { to: '/masjid/news', label: 'Berita & Dakwah', icon: <Newspaper className="h-4 w-4" />, moduleCode: 'NEWS' },
  { to: '/masjid/finances', label: 'Manajemen Keuangan', icon: <Wallet className="h-4 w-4" />, moduleCode: 'FINANCE' },
  { to: '/masjid/zakat', label: 'Manajemen Zakat', icon: <HeartHandshake className="h-4 w-4" />, moduleCode: 'ZAKAT' },
  { to: '/masjid/public-info', label: 'Informasi Publik', icon: <Megaphone className="h-4 w-4" />, moduleCode: 'PUBLIC_INFO' },
  { to: '/masjid/module-config', label: 'Konfigurasi Modul', icon: <SlidersHorizontal className="h-4 w-4" /> },
  { to: '/masjid/account', label: 'Pengaturan Akun', icon: <Settings className="h-4 w-4" /> },
];

interface AdminSidebarProps {
  user: User;
  activeMosque?: Mosque;
  disabledModuleCodes?: Set<string>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onRequestLogout: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  user,
  activeMosque,
  disabledModuleCodes,
  mobileOpen,
  onCloseMobile,
  onRequestLogout,
}) => {
  const [pendingModuleRequestsCount, setPendingModuleRequestsCount] = useState(0);

  useEffect(() => {
    if (user.role !== 'ADMIN_PLATFORM') {
      setPendingModuleRequestsCount(0);
      return;
    }

    let cancelled = false;
    const fetchPendingCount = async () => {
      try {
        const res = await moduleService.listRequests('PENDING');
        if (!cancelled) {
          setPendingModuleRequestsCount(res.pending_count);
        }
      } catch {
        // Abaikan kegagalan polling badge sidebar agar navigasi tetap stabil
      }
    };

    void fetchPendingCount();
    const handleChanged = () => {
      void fetchPendingCount();
    };
    window.addEventListener('imaruna:module-requests-changed', handleChanged);
    return () => {
      cancelled = true;
      window.removeEventListener('imaruna:module-requests-changed', handleChanged);
    };
  }, [user.role]);

  const navItems =
    user.role === 'ADMIN_PLATFORM'
      ? platformNavItems
      : mosqueNavItems.filter(
          (item) => !item.moduleCode || !disabledModuleCodes?.has(item.moduleCode),
        );

  const sidebarBody = (
    <div className="flex h-full w-72 flex-col bg-[#063827] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <BrandLogo variant="dark" compact />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Tutup menu navigasi"
          className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Kartu Masjid Aktif */}
      <div className="px-4 pt-4">
        <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-emerald-200/80">
            <MapPin className="h-3.5 w-3.5" />
            <span>Masjid Aktif</span>
          </div>
          <div className="mt-1 truncate text-sm font-bold text-white">
            {activeMosque?.name ?? user.mosque_name ?? 'Memuat masjid...'}
          </div>
          {activeMosque?.city && (
            <div className="truncate text-xs text-emerald-100/75">
              {activeMosque.city}
            </div>
          )}
        </div>
      </div>

      {/* Menu Navigasi */}
      <nav aria-label="Menu navigasi utama" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-[#0B5137] text-white ring-1 ring-white/15 shadow-sm font-semibold'
                  : 'text-emerald-100/85 hover:bg-white/10 hover:text-white',
              )
            }
          >
            {item.icon}
            <span className="flex-1 truncate">{item.label}</span>
            {item.showPendingModuleBadge && pendingModuleRequestsCount > 0 && (
              <span
                aria-label={`${pendingModuleRequestsCount} permintaan modul menunggu`}
                className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold text-[#172033]"
              >
                {pendingModuleRequestsCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Identitas Pengguna & Keluar */}
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B5137] ring-1 ring-white/20 text-xs font-bold uppercase text-white">
              {user.name.slice(0, 1) || 'A'}
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-white">{user.name}</div>
              <div className="truncate text-[11px] text-emerald-200/80">
                {user.role === 'ADMIN_PLATFORM' ? 'Admin Platform' : 'Admin Masjid'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onRequestLogout}
            title="Keluar dari akun"
            aria-label="Keluar dari akun"
            className="rounded-lg p-2 text-emerald-100 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Sidebar Desktop Tetap */}
      <aside className="hidden lg:block lg:w-72 lg:shrink-0">
        <div className="sticky top-0 h-screen">{sidebarBody}</div>
      </aside>

      {/* Drawer Mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 flex h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
};

