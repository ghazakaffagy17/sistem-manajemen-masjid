import React from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import { AuthLoginCard } from '@/features/authentication/AuthLoginCard';

export const JemaahLoginPage: React.FC = () => {
  return (
    <AuthLoginCard
      expectedRole="JEMAAH"
      badgeLabel="KTA & Layanan Jamaah"
      title="Login Jamaah"
      subtitle=""
      icon={<Users className="h-6 w-6" />}
      footerLinks={
        <div className="space-y-2">
          <p>
            Belum memiliki akun Jamaah/Publik IMARUNA?{' '}
            <Link to="/register/jamaah" className="font-bold text-[#0B5137] hover:underline">
              Daftar sebagai Jamaah/Publik
            </Link>
          </p>
        </div>
      }
    />
  );
};
