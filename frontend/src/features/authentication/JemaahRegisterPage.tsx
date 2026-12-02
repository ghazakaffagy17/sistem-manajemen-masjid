import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Lock, Mail, Phone, UserPlus } from 'lucide-react';
import { AnimatedWords } from '@/components/common/AnimatedWords';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { authService } from '@/services/endpoints/authService';
import { publicService } from '@/services/endpoints/publicService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';

export const JemaahRegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const setSession = useAuthStore((s) => s.setSession);
  const pushToast = useAppStore((s) => s.pushToast);
  const navigate = useNavigate();

  const { data: mosques = [] } = useQuery({
    queryKey: ['public-mosques'],
    queryFn: () => publicService.getMosques(),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setErrorMsg(null);

    if (!name.trim() || !email.trim() || !phone.trim() || password.length < 6) {
      setErrorMsg('Lengkapi seluruh kolom dengan benar (kata sandi minimal 6 karakter).');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setIsLoading(true);
    try {
      const defaultMosqueId = mosques[0]?.id || 'msq_01';
      const result = await authService.registerJemaah({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        mosque_id: defaultMosqueId,
        password,
      });

      setSession(result.token, result.user);
      pushToast('Pendaftaran Jamaah/Publik berhasil! KTA Digital Anda telah aktif.', 'success');
      navigate('/jamaah', { replace: true });
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Pendaftaran Jamaah/Publik gagal.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="imaruna-page-bg imaruna-page-enter flex min-h-screen w-full flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">
        <div
          className="imaruna-reveal mb-6 flex items-center justify-between"
          style={{ animationDelay: '0.05s' }}
        >
          <BrandLogo onClick={() => navigate('/')} />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#64748B] hover:text-[#172033]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Beranda
          </Link>
        </div>

        <div className="imaruna-card-enter rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div
            className="imaruna-reveal flex items-center gap-3"
            style={{ animationDelay: '0.3s' }}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
              <UserPlus className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-block rounded-full bg-[#E8F4ED] px-2.5 py-0.5 text-[11px] font-bold text-[#0B5137]">
                Registrasi Keanggotaan
              </span>
              <AnimatedWords
                as="h1"
                className="mt-1 text-xl font-extrabold text-[#172033]"
                text="Daftar sebagai Jamaah/Publik IMARUNA"
                delay={0.4}
                step={0.08}
              />
            </div>
          </div>

          <p
            className="imaruna-reveal mt-3 text-sm text-[#64748B]"
            style={{ animationDelay: '0.55s' }}
          >
            Dapatkan Kartu Tanda Anggota (KTA) Digital untuk menjelajahi dan memilih berbagai
            masjid terdaftar, mengikuti kajian &amp; agenda, serta mendaftar kegiatan secara online.
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="imaruna-stagger mt-6 space-y-4">
            <Input
              label="Nama Lengkap *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Ahmad Fadhil"
              required
              error={submitted && !name.trim() ? 'Nama lengkap wajib diisi' : undefined}
            />

            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
              <Input
                label="Alamat Email *"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@domain.id"
                icon={<Mail className="h-4 w-4" />}
                required
                error={submitted && !email.trim() ? 'Email wajib diisi' : undefined}
              />

              <Input
                label="No. WhatsApp / Telepon *"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                icon={<Phone className="h-4 w-4" />}
                required
                error={submitted && !phone.trim() ? 'Nomor telepon wajib diisi' : undefined}
              />
            </div>

            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
              <Input
                label="Kata Sandi *"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                icon={<Lock className="h-4 w-4" />}
                required
                error={submitted && password.length < 6 ? 'Minimal 6 karakter' : undefined}
              />

              <Input
                label="Konfirmasi Kata Sandi *"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi"
                icon={<Lock className="h-4 w-4" />}
                required
                error={
                  submitted && password !== confirmPassword
                    ? 'Kata sandi tidak cocok'
                    : undefined
                }
              />
            </div>

            <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
              <CheckCircle2 className="h-4 w-4" />
              Daftar &amp; Aktifkan KTA Jamaah/Publik
            </Button>
          </form>

          <div
            className="imaruna-reveal mt-6 border-t border-slate-100 pt-4 text-center text-xs text-[#64748B]"
            style={{ animationDelay: '0.7s' }}
          >
            Sudah punya akun Jamaah/Publik?{' '}
            <Link to="/login/jamaah" className="font-bold text-[#0B5137] hover:underline">
              Masuk di sini
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
