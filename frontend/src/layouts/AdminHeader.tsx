import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, ExternalLink, Lock, LogOut, Menu, ShieldCheck } from 'lucide-react';
import type { Mosque, User } from '@/types';

interface AdminHeaderProps {
  user: User;
  breadcrumbSection: string;
  pageTitle: string;
  mosques: Mosque[];
  selectedMosqueId: string;
  onSelectMosque: (mosqueId: string) => void;
  onOpenMobileMenu: () => void;
  onRequestLogout: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  user,
  breadcrumbSection,
  pageTitle,
  mosques,
  selectedMosqueId,
  onSelectMosque,
  onOpenMobileMenu,
  onRequestLogout,
}) => {
  const isPlatformAdmin = user.role === 'ADMIN_PLATFORM';
  const currentMosque =
    mosques.find((m) => m.id === selectedMosqueId) ??
    mosques.find((m) => m.id === user.mosque_id);

  return (
    <header className="sticky top-0 z-20 flex w-full flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 bg-white/50 backdrop-blur-xs px-4 py-3.5 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu navigasi"
          className="rounded-lg border border-slate-200 p-2 text-[#172033] hover:bg-slate-50 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <div className="text-xs font-medium text-[#64748B]">
            {breadcrumbSection} / <span className="text-[#0B5137]">{pageTitle}</span>
          </div>
          <h1 className="text-base font-extrabold text-[#172033] sm:text-lg">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {isPlatformAdmin ? (
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <Building2 className="h-4 w-4 text-[#0B5137]" />
            <label htmlFor="platform-mosque-switcher" className="sr-only">
              Pilih konteks masjid aktif
            </label>
            <select
              id="platform-mosque-switcher"
              value={selectedMosqueId}
              onChange={(e) => onSelectMosque(e.target.value)}
              className="bg-transparent text-xs font-semibold text-[#172033] focus:outline-none"
            >
              {mosques.length === 0 ? (
                <option value={selectedMosqueId}>Memuat daftar masjid...</option>
              ) : (
                mosques.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))
              )}
            </select>
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#172033]">
            <Building2 className="h-3.5 w-3.5 text-[#0B5137]" />
            <span className="max-w-[160px] truncate">
              {currentMosque?.name ?? user.mosque_name ?? 'Masjid Saya'}
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-[#64748B]">
              <Lock className="h-2.5 w-2.5" /> Terkunci
            </span>
          </div>
        )}

        <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B5137]/20 bg-[#E8F4ED] px-3 py-1.5 text-xs font-bold text-[#0B5137]">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{isPlatformAdmin ? 'Admin Platform' : 'Admin Masjid'}</span>
        </div>

        <Link
          to="/portal-publik"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#64748B] transition hover:bg-slate-50 hover:text-[#172033]"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Portal Publik</span>
        </Link>

        <button
          type="button"
          onClick={onRequestLogout}
          aria-label="Keluar"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </header>
  );
};

