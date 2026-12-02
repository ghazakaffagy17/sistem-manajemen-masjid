import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { JemaahLoginPage } from '@/features/authentication/JemaahLoginPage';
import { JemaahRegisterPage } from '@/features/authentication/JemaahRegisterPage';
import { MosqueAdminLoginPage } from '@/features/authentication/MosqueAdminLoginPage';
import { MosqueRegistrationPage } from '@/features/authentication/MosqueRegistrationPage';
import { PlatformAdminLoginPage } from '@/features/authentication/PlatformAdminLoginPage';
import { JemaahPortalPage } from '@/features/jemaah-portal/JemaahPortalPage';
import { LandingPage } from '@/features/landing/LandingPage';
import { AccountSettingsPage } from '@/features/mosque-admin/AccountSettingsPage';
import { ActivityManagementPage } from '@/app/masjid/activities/page';
import { ArticleManagementPage } from '@/app/masjid/articles/page';
import { FinanceManagementPage } from '@/app/masjid/finances/page';
import { ZakatManagementPage } from '@/app/masjid/zakat/page';
import { MosqueDashboardPage } from '@/features/mosque-admin/MosqueDashboardPage';
import { MosqueModuleConfigPage } from '@/features/mosque-admin/MosqueModuleConfigPage';
import { MosqueProfilePage } from '@/features/mosque-admin/MosqueProfilePage';
import { PrayerSchedulePage } from '@/app/masjid/schedules/page';
import { PublicInfoManagementPage } from '@/app/masjid/public-info/page';
import { MosqueManagementPage } from '@/app/platform/mosques/page';
import { PlatformArticlesRecapPage } from '@/app/platform/articles/page';
import { PlatformDashboardPage } from '@/features/platform-admin/PlatformDashboardPage';
import { PlatformModuleConfigPage } from '@/features/platform-admin/PlatformModuleConfigPage';
import { PlatformPerformancePage } from '@/features/platform-admin/PlatformPerformancePage';
import { PlatformSettingsPage } from '@/features/platform-admin/PlatformSettingsPage';
import { SystemModulesPage } from '@/features/platform-admin/SystemModulesPage';
import { UserManagementPage } from '@/app/platform/users/page';
import { PublicPortalPage } from '@/features/public-portal/PublicPortalPage';
import { ArticleDetailPage } from '@/features/articles/ArticleDetailPage';
import { PublicArticlesPage } from '@/features/articles/PublicArticlesPage';
import { AdminShellLayout } from '@/layouts/AdminShellLayout';
import { useAuthStore } from '@/stores/useAuthStore';
import type { UserRole } from '@/types';

function getHomePathForRole(role: UserRole): string {
  if (role === 'ADMIN_PLATFORM') return '/platform/dashboard';
  if (role === 'ADMIN_MASJID') return '/masjid/dashboard';
  return '/jamaah';
}

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  if (!isHydrated) {
    return (
      <div className="imaruna-page-bg flex min-h-screen w-full items-center justify-center">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-bold text-[#0B5137] shadow-xs">
          Memuat sesi IMARUNA...
        </div>
      </div>
    );
  }

  if (!user) {
    const loginPath = allowedRoles.includes('ADMIN_PLATFORM')
      ? '/login/platform'
      : allowedRoles.includes('ADMIN_MASJID')
        ? '/login/admin-masjid'
        : '/login/jamaah';
    return <Navigate to={loginPath} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  return <>{children}</>;
};

export const AppRouter: React.FC = () => {
  return (
    <Routes>
      {/* Rute Publik */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/portal-publik" element={<PublicPortalPage />} />
      <Route path="/berita-dakwah" element={<PublicArticlesPage />} />
      <Route path="/berita-dakwah/:slugOrId" element={<ArticleDetailPage />} />

      {/* Rute Autentikasi & Registrasi */}
      <Route path="/login/platform" element={<PlatformAdminLoginPage />} />
      <Route path="/login/admin-masjid" element={<MosqueAdminLoginPage />} />
      <Route path="/login/jamaah" element={<JemaahLoginPage />} />
      <Route path="/login/jemaah" element={<JemaahLoginPage />} />
      <Route path="/register/jamaah" element={<JemaahRegisterPage />} />
      <Route path="/register/jemaah" element={<JemaahRegisterPage />} />
      <Route path="/register/masjid" element={<MosqueRegistrationPage />} />

      {/* Rute Admin Platform */}
      <Route
        path="/platform"
        element={
          <ProtectedRoute allowedRoles={['ADMIN_PLATFORM']}>
            <AdminShellLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/platform/dashboard" replace />} />
        <Route path="dashboard" element={<PlatformDashboardPage />} />
        <Route path="mosques" element={<MosqueManagementPage />} />
        <Route path="users" element={<UserManagementPage />} />
        <Route path="articles" element={<PlatformArticlesRecapPage />} />
        <Route path="modules" element={<SystemModulesPage />} />
        <Route path="module-config" element={<PlatformModuleConfigPage />} />
        <Route path="performance" element={<PlatformPerformancePage />} />
        <Route path="settings" element={<PlatformSettingsPage />} />
      </Route>

      {/* Rute Admin Masjid */}
      <Route
        path="/masjid"
        element={
          <ProtectedRoute allowedRoles={['ADMIN_MASJID', 'ADMIN_PLATFORM']}>
            <AdminShellLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/masjid/dashboard" replace />} />
        <Route path="dashboard" element={<MosqueDashboardPage />} />
        <Route path="profile" element={<MosqueProfilePage />} />
        <Route path="activities" element={<ActivityManagementPage />} />
        <Route path="schedules" element={<PrayerSchedulePage />} />
        <Route path="news" element={<ArticleManagementPage />} />
        <Route path="study-sessions" element={<Navigate to="/masjid/activities" replace />} />
        <Route path="finances" element={<FinanceManagementPage />} />
        <Route path="zakat" element={<ZakatManagementPage />} />
        <Route path="public-info" element={<PublicInfoManagementPage />} />
        <Route path="module-config" element={<MosqueModuleConfigPage />} />
        <Route path="account" element={<AccountSettingsPage />} />
      </Route>

      {/* Rute Portal Jamaah */}
      <Route
        path="/jamaah"
        element={
          <ProtectedRoute allowedRoles={['JEMAAH']}>
            <JemaahPortalPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/jemaah"
        element={
          <ProtectedRoute allowedRoles={['JEMAAH']}>
            <JemaahPortalPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

