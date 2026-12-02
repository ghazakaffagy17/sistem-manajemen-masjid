import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Blocks,
  Building2,
  CheckCircle2,
  Compass,
  Landmark,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { StatusBadge } from '@/components/common/StatusBadge';
import { AdminMasjidVisualPanel } from '@/features/landing/AdminMasjidVisualPanel';
import { AnimatedWords } from '@/components/common/AnimatedWords';
import { JamaahVisualPanel } from '@/features/landing/JamaahVisualPanel';
import { LandingPrayerTimeSection } from '@/features/landing/LandingPrayerTimeSection';

export const LandingPage: React.FC = () => {
  return (
    <div className="imaruna-page-bg min-h-screen w-full overflow-x-hidden text-[#172033]">
      {/* Header / Navbar Landing Page: Portal Tamu dan Admin Platform di pojok kanan atas */}
      <header className="imaruna-fade sticky top-0 z-30 w-full border-b border-slate-200/70 bg-white/35 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" aria-label="Beranda IMARUNA">
            <BrandLogo subtitleText="Terhubung dalam Kebaikan" />
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              to="/portal-publik"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#172033] shadow-xs transition hover:border-[#0B5137] hover:bg-[#E8F4ED] hover:text-[#0B5137]"
            >
              <Compass className="h-4 w-4 text-[#0B5137]" />
              <span>Portal Tamu</span>
            </Link>
            <Link
              to="/login/platform"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#172033] shadow-xs transition hover:border-[#0B5137] hover:bg-[#E8F4ED] hover:text-[#0B5137]"
            >
              <ShieldCheck className="h-4 w-4 text-[#0B5137]" />
              <span>Admin Platform</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section w-full overflow-hidden px-5 py-16 text-white sm:px-8 lg:py-24">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
          <div
            className="imaruna-reveal inline-flex items-center gap-2 px-4 py-1.5 text-xs font-semibold text-emerald-50 backdrop-blur-xs"
            style={{ animationDelay: '0.1s' }}
          >
            <span>INTEGRASI MANAJEMEN RUMAH IBADAH NUSANTARA</span>
          </div>

          <AnimatedWords
            as="h1"
            className="mt-6 text-3xl font-extrabold tracking-tight sm:text-5xl"
            text="Dari Masjid, Tumbuh Kebaikan untuk Umat"
            delay={0.25}
            step={0.09}
          />

          <p className="mt-3 text-sm font-semibold tracking-wide text-emerald-100 sm:text-base">
          </p>

          <AnimatedWords
            as="p"
            className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-base"
            text="Setiap masjid memiliki amanah dan perjuangan dalam melayani umat. IMARUNA hadir untuk mendampingi para pengurus dalam mengelola kegiatan, keuangan transparan, jadwal ibadah, dan pelayanan jamaah secara tertata dalam satu platform modern."
            delay={0.8}
            step={0.016}
          />
        </div>
      </section>

      {/* Smart Prayer Time: Public Visitor Context */}
      <LandingPrayerTimeSection />

      {/* Dua Pintu Akses Pengguna Utama */}
      <section className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8">
        <div className="text-center">
          <AnimatedWords
            as="p"
            className="text-xs font-bold uppercase tracking-widest text-[#0B5137]"
            text="SELAMAT DATANG DI IMARUNA"
            delay={1.0}
            step={0.08}
          />
          <AnimatedWords
            as="h2"
            className="mt-2 text-2xl font-extrabold text-[#172033] sm:text-3xl"
            text="Pilih Jalur Akses Sesuai Peran Anda"
            delay={1.1}
            step={0.07}
          />
          <AnimatedWords
            as="p"
            className="mx-auto mt-2 max-w-2xl text-sm font-medium text-[#334155]"
            text="Pilih jalur akses Anda untuk mengambil bagian dalam memakmurkan masjid dan memberikan pelayanan terbaik bagi jamaah."
            delay={1.45}
            step={0.016}
          />
        </div>

        <div className="mx-auto mt-10 grid w-full max-w-6xl grid-cols-1 gap-6 md:grid-cols-2">
          {/* Card 1: Admin Masjid */}
          <div
            className="imaruna-reveal flex flex-col sm:flex-row items-stretch gap-5 rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-md backdrop-blur-xs transition hover:border-[#0B5137]/40 hover:shadow-lg"
            style={{ animationDelay: '1.5s' }}
          >
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <StatusBadge label="Pengurus Takmir" tone="success" />
                </div>
                <h3 className="mt-5 text-xl font-extrabold text-[#172033]">Admin Masjid</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  Kelola profil masjid, unggah QRIS donasi, kegiatan, jadwal imam & muazin, jadwal
                  kajian, pembukuan kas transparan, dan informasi publik.
                </p>
              </div>
              <div className="mt-6 space-y-2.5">
                <Link
                  to="/login/admin-masjid"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B5137] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#073B28]"
                >
                  <span>Masuk Admin Masjid</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register/masjid"
                  className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#172033] transition hover:bg-slate-50"
                >
                  Daftarkan Masjid / Buat Akun Takmir
                </Link>
              </div>
            </div>
            <div className="w-full sm:w-[195px] lg:w-[215px] shrink-0">
              <AdminMasjidVisualPanel className="h-64 sm:h-full min-h-[260px]" />
            </div>
          </div>

          {/* Card 2: Publik / Jamaah (Hanya Login Jamaah/Publik & Daftar Jamaah/Publik) */}
          <div
            className="imaruna-reveal flex flex-col sm:flex-row items-stretch gap-5 rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-md backdrop-blur-xs transition hover:border-[#0B5137]/40 hover:shadow-lg"
            style={{ animationDelay: '1.65s' }}
          >
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                    <Users className="h-6 w-6" />
                  </div>
                  <StatusBadge label="Masyarakat & Jamaah/Publik" tone="success" />
                </div>
                <h3 className="mt-5 text-xl font-extrabold text-[#172033]">Publik / Jamaah</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  Akses Kartu Tanda Anggota (KTA) Digital Jamaah/Publik, pilih berbagai masjid terdaftar,
                  terima notifikasi kajian dan pengumuman, serta daftar kegiatan secara online.
                </p>
              </div>
              <div className="mt-6 space-y-2.5">
                <Link
                  to="/login/jamaah"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B5137] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#073B28]"
                >
                  <span>Login Jamaah</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register/jamaah"
                  className="flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#172033] transition hover:bg-slate-50"
                >
                  Daftar sebagai Jamaah/Publik
                </Link>
              </div>
            </div>
            <div className="w-full sm:w-[195px] lg:w-[215px] shrink-0">
              <JamaahVisualPanel className="h-64 sm:h-full min-h-[260px]" />
            </div>
          </div>
        </div>
      </section>

      {/* Arsitektur & Keunggulan Sistem */}
      <section className="w-full border-t border-slate-200/80 bg-white/20 px-5 py-14 sm:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-xs backdrop-blur-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
                <Landmark className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#172033]">
                Isolasi Multi-Tenant Aman
              </h3>
              <p className="mt-1.5 text-sm text-[#64748B]">
                Setiap data keuangan, jadwal ibadah, dan pengumuman terisolasi ketat pada entitas
                masing-masing masjid dengan verifikasi hak akses JWT berlapis.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-xs backdrop-blur-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
                <Blocks className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#172033]">
                Arsitektur Modular Tanpa Tier
              </h3>
              <p className="mt-1.5 text-sm text-[#64748B]">
                Setiap masjid bebas mengaktifkan atau menonaktifkan modul operasional sesuai kebutuhan
                komunitas tanpa batasan paket berbayar yang mengekang.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-xs backdrop-blur-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#172033]">
                Transparansi & Keterlibatan Jamaah
              </h3>
              <p className="mt-1.5 text-sm text-[#64748B]">
                Dukungan Portal Tamu terbuka, QRIS donasi & salin rekening instan, serta notifikasi
                otomatis ketika takmir menerbitkan pengumuman atau agenda kajian baru.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer IMARUNA */}
      <footer className="w-full border-t border-slate-200/70 bg-white/35 backdrop-blur-xs px-5 py-8 sm:px-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <BrandLogo subtitleText="Memakmurkan Masjid, Menguatkan Umat." compact />
          <p className="text-xs text-[#64748B]">
            © 2026 IMARUNA — Terhubung dalam Kebaikan. One Ecosystem. Endless Goodness.
          </p>
        </div>
      </footer>
    </div>
  );
};

