import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { KeyRound, Save, ShieldCheck, UserCog } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { authService } from '@/services/endpoints/authService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';

export const PlatformSettingsPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const pushToast = useAppStore((s) => s.pushToast);

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [email, setEmail] = useState(user?.email ?? '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const profileMutation = useMutation({
    mutationFn: () => authService.updateProfile({ name, phone, email }),
    onSuccess: (updated) => {
      setUser(updated);
      pushToast('Profil Admin Platform berhasil diperbarui.', 'success');
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal memperbarui profil.'), 'error');
    },
  });

  const passwordMutation = useMutation({
    mutationFn: () =>
      authService.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      }),
    onSuccess: () => {
      pushToast('Kata sandi Admin Platform berhasil diperbarui.', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal mengganti kata sandi.'), 'error');
    },
  });

  return (
    <div className="w-full space-y-6">
      <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Profil Pengelola Platform"
          subtitle="Perbarui identitas utama akun Admin Platform IMARUNA"
          action={<UserCog className="h-5 w-5 text-[#0F6B48]" />}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              profileMutation.mutate();
            }}
            className="space-y-4"
          >
            <Input
              label="Nama Lengkap *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Email *"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Nomor Telepon"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Button type="submit" isLoading={profileMutation.isPending}>
              <Save className="h-4 w-4" />
              Simpan Profil
            </Button>
          </form>
        </Card>

        <Card
          title="Keamanan Kata Sandi"
          subtitle="Perbarui kata sandi berkala untuk menjaga keamanan otoritas pusat"
          action={<KeyRound className="h-5 w-5 text-[#0F6B48]" />}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newPassword !== confirmPassword) {
                pushToast('Konfirmasi kata sandi baru tidak cocok.', 'error');
                return;
              }
              passwordMutation.mutate();
            }}
            className="space-y-4"
          >
            <Input
              label="Kata Sandi Saat Ini *"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
            <Input
              label="Kata Sandi Baru *"
              type="password"
              hint="Minimal 6 karakter kombinasi huruf & angka."
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              label="Konfirmasi Kata Sandi Baru *"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <Button type="submit" isLoading={passwordMutation.isPending}>
              Perbarui Kata Sandi
            </Button>
          </form>
        </Card>
      </div>

      <Card
        title="Identitas Sistem IMARUNA"
        subtitle="Konfigurasi branding aktif pada platform"
        action={<ShieldCheck className="h-5 w-5 text-[#0F6B48]" />}
      >
        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
          <div>
            <div className="text-xs text-[#64748B]">Nama Platform</div>
            <div className="font-bold">IMARUNA</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Kategori</div>
            <div className="font-bold">Terhubung dalam Kebaikan</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B]">Tagline Resmi</div>
            <div className="font-bold">Memakmurkan Masjid, Menguatkan Umat.</div>
          </div>
        </div>
      </Card>
    </div>
  );
};

