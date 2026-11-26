import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { KeyRound, Save, UserCog } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { authService } from '@/services/endpoints/authService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';

export const AccountSettingsPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [email, setEmail] = useState(user?.email ?? '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const profileMutation = useMutation({
    mutationFn: () => authService.updateProfile({ name, phone, email }),
    onSuccess: (updated) => {
      const normalized = setUser(updated);
      if (normalized.mosque_id) {
        queryClient.invalidateQueries({ queryKey: ['mosque', normalized.mosque_id] });
      }
      pushToast('Profil akun pengurus berhasil diperbarui.', 'success');
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal memperbarui profil akun.'), 'error');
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
      pushToast('Kata sandi akun berhasil diperbarui.', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal memperbarui kata sandi.'), 'error');
    },
  });

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#172033]">Pengaturan Akun Pengurus Takmir</h2>
        <p className="mt-0.5 text-sm text-[#64748B]">
          Pembaruan nama pada akun Admin Masjid turut disinkronkan dengan nama Ketua Takmir pada profil masjid.
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-2">
        <Card
          title="Informasi Akun Pribadi"
          subtitle="Identitas login & kontak pengurus masjid"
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
              label="Nama Pengurus *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Email Login *"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Nomor Telepon / WhatsApp"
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
          subtitle="Ubah kata sandi login Admin Masjid"
          action={<KeyRound className="h-5 w-5 text-[#0F6B48]" />}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newPassword !== confirmPassword) {
                pushToast('Konfirmasi kata sandi tidak cocok.', 'error');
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
              hint="Minimal 6 karakter."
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
    </div>
  );
};

