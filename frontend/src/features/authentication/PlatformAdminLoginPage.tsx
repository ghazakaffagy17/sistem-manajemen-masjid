import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { AuthLoginCard } from '@/features/authentication/AuthLoginCard';

export const PlatformAdminLoginPage: React.FC = () => {
  return (
    <AuthLoginCard
      expectedRole="ADMIN_PLATFORM"
      badgeLabel="Otoritas Pusat"
      title="Login Admin Platform"
      subtitle=""
      icon={<ShieldCheck className="h-6 w-6" />}
      footerLinks={
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/login/admin-masjid" className="font-semibold text-[#0B5137] hover:underline">
            Masuk sebagai Admin Masjid
          </Link>
          <span>•</span>
          <Link to="/portal-publik" className="font-semibold text-[#64748B] hover:text-[#172033]">
            Portal Tamu
          </Link>
        </div>
      }
    />
  );
};

