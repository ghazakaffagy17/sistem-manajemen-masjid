import React from 'react';
import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { AuthLoginCard } from '@/features/authentication/AuthLoginCard';

export const MosqueAdminLoginPage: React.FC = () => {
  return (
    <AuthLoginCard
      expectedRole="ADMIN_MASJID"
      badgeLabel="Pengurus Takmir"
      title="Login Admin Masjid"
      subtitle=""
      icon={<Building2 className="h-6 w-6" />}
      footerLinks={
        <div className="space-y-2">
          <p>
            Masjid Anda belum terdaftar di IMARUNA?{' '}
            <Link to="/register/masjid" className="font-bold text-[#0F6B48] hover:underline">
              Daftarkan Masjid Sekarang
            </Link>
          </p>
        </div>
      }
    />
  );
};

