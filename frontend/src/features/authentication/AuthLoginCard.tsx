import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail, MailCheck } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { AnimatedWords } from '@/components/common/AnimatedWords';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { authService, type ForgotPasswordResponse } from '@/services/endpoints/authService';
import { useAppStore } from '@/stores/useAppStore';
import { normalizeUser, useAuthStore } from '@/stores/useAuthStore';
import type { UserRole } from '@/types';

interface AuthLoginCardProps {
  expectedRole: UserRole;
  badgeLabel: string;
  title: string;
  subtitle: string;
  accentClass?: string;
  icon: React.ReactNode;
  footerLinks?: React.ReactNode;
}

export const AuthLoginCard: React.FC<AuthLoginCardProps> = ({
  expectedRole,
  badgeLabel,
  title,
  subtitle,
  icon,
  footerLinks,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const canResetPassword = true;
  const roleDisplayName =
    expectedRole === 'ADMIN_PLATFORM'
      ? 'Admin Platform'
      : expectedRole === 'ADMIN_MASJID'
        ? 'Admin Masjid'
        : 'Jamaah/Publik';
  const [resetOpen, setResetOpen] = useState(false);
  const [resetStep, setResetStep] = useState<'request' | 'verify'>('request');
  const [resetEmail, setResetEmail] = useState('');
  const [resetData, setResetData] = useState<ForgotPasswordResponse | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetLoading, setResetLoading] = useState(false);

  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.clearSession);
  const setSelectedMosqueId = useAppStore((s) => s.setSelectedMosqueId);
  const pushToast = useAppStore((s) => s.pushToast);
  const navigate = useNavigate();

  const getRoleDashboard = (role: UserRole) => {
    if (role === 'ADMIN_PLATFORM') return '/platform/dashboard';
    if (role === 'ADMIN_MASJID') return '/masjid/dashboard';
    return '/jamaah';
  };

  const openResetModal = () => {
    setResetEmail(email.trim());
    setResetStep('request');
    setResetData(null);
    setVerificationCode('');
    setNewPassword('');
    setConfirmNewPassword('');
    setShowNewPassword(false);
    setResetError(null);
    setResetOpen(true);
  };

  const handleRequestResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);

    if (!resetEmail.trim()) {
      setResetError('Alamat email terdaftar wajib diisi.');
      return;
    }

    setResetLoading(true);
    try {
      const response = await authService.forgotPassword({
        email: resetEmail.trim(),
        role: expectedRole,
      });
      setResetData(response);
      setResetStep('verify');
      pushToast(`Kode verifikasi 6 digit telah dikirim ke ${response.masked_email}.`, 'success');
    } catch (err) {
      setResetError(
        extractErrorMessage(err, 'Email tidak ditemukan atau belum terdaftar di sistem.'),
      );
    } finally {
      setResetLoading(false);
    }
  };

  const handleConfirmResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);

    if (!resetData?.reset_token) {
      setResetError('Sesi verifikasi tidak ditemukan. Silakan kirim ulang kode.');
      return;
    }
    if (verificationCode.trim().length !== 6) {
      setResetError('Kode verifikasi email harus 6 digit.');
      return;
    }
    if (newPassword.length < 6) {
      setResetError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setResetError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setResetLoading(true);
    try {
      await authService.resetPassword({
        email: resetData.email,
        reset_token: resetData.reset_token,
        verification_code: verificationCode.trim(),
        new_password: newPassword,
        confirm_password: confirmNewPassword,
      });
      setEmail(resetData.email);
      setPassword('');
      setResetOpen(false);
      pushToast(
        'Kata sandi berhasil direset! Silakan masuk dengan kata sandi baru Anda.',
        'success',
      );
    } catch (err) {
      setResetError(extractErrorMessage(err, 'Gagal mereset kata sandi. Periksa kode verifikasi Anda.'));
    } finally {
      setResetLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Email dan kata sandi wajib diisi.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await authService.login({ email: email.trim(), password });
      const normalized = normalizeUser(result.user);

      if (normalized.role !== expectedRole) {
        clearSession();
        setErrorMsg(
          `Akun ini terdaftar sebagai ${normalized.role === 'ADMIN_PLATFORM' ? 'Admin Platform' : normalized.role === 'ADMIN_MASJID' ? 'Admin Masjid' : 'Jamaah/Publik'}. Silakan masuk melalui portal login yang sesuai.`,
        );
        return;
      }

      setSession(result.token, result.user);
      if (normalized.mosque_id) {
        setSelectedMosqueId(normalized.mosque_id);
      }
      pushToast(`Selamat datang kembali, ${normalized.name}!`, 'success');
      navigate(getRoleDashboard(normalized.role), { replace: true });
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Gagal masuk. Periksa kembali email dan kata sandi Anda.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="imaruna-page-bg imaruna-page-enter flex min-h-screen w-full flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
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
              {icon}
            </div>
            <div>
              <span className="inline-block rounded-full bg-[#E8F4ED] px-2.5 py-0.5 text-[11px] font-bold text-[#0B5137]">
                {badgeLabel}
              </span>
              <AnimatedWords
                as="h1"
                className="mt-1 text-xl font-extrabold text-[#172033]"
                text={title}
                delay={0.4}
                step={0.1}
              />
            </div>
          </div>

          <p
            className="imaruna-reveal mt-3 text-sm text-[#64748B]"
            style={{ animationDelay: '0.55s' }}
          >
            {subtitle}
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
              label="Alamat Email *"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukan Alamat Email"
              icon={<Mail className="h-4 w-4" />}
              error={submitted && !email.trim() ? 'Email wajib diisi' : undefined}
            />

            <div>
              <div className="relative">
                <Input
                  label="Kata Sandi *"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  icon={<Lock className="h-4 w-4" />}
                  className="pr-10"
                  error={submitted && !password ? 'Kata sandi wajib diisi' : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-3 top-[33px] text-[#64748B] hover:text-[#172033]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {canResetPassword && (
                <div className="mt-1.5 flex justify-end">
                  <button
                    type="button"
                    onClick={openResetModal}
                    className="text-xs font-bold text-[#0B5137] hover:underline"
                  >
                    Lupa Kata Sandi?
                  </button>
                </div>
              )}
            </div>

            <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
              Masuk
            </Button>
          </form>

          {footerLinks && (
            <div
              className="imaruna-reveal mt-6 border-t border-slate-100 pt-4 text-center text-xs text-[#64748B]"
              style={{ animationDelay: '1.05s' }}
            >
              {footerLinks}
            </div>
          )}
        </div>
      </div>

      {canResetPassword && (
        <ModalDialog
          open={resetOpen}
          onClose={() => setResetOpen(false)}
          title="Lupa Kata Sandi & Verifikasi Email"
          size="md"
          footer={
            <>
              <Button variant="outline" onClick={() => setResetOpen(false)}>
                Batal
              </Button>
              {resetStep === 'request' ? (
                <Button
                  type="submit"
                  form="forgot-password-request-form"
                  isLoading={resetLoading}
                >
                  Kirim Kode Verifikasi Email
                </Button>
              ) : (
                <Button
                  type="submit"
                  form="forgot-password-verify-form"
                  isLoading={resetLoading}
                >
                  Verifikasi &amp; Simpan Kata Sandi Baru
                </Button>
              )}
            </>
          }
        >
          {resetStep === 'request' ? (
            <form
              id="forgot-password-request-form"
              onSubmit={handleRequestResetCode}
              noValidate
              className="space-y-4"
            >
              <div className="flex items-start gap-3 rounded-xl border border-[#0B5137]/20 bg-[#E8F4ED] p-3.5 text-xs text-[#0B5137]">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="leading-relaxed">
                  Masukkan alamat email yang telah Anda daftarkan sebagai{' '}
                  <strong>{roleDisplayName}</strong>.
                  Sistem akan mengirimkan kode verifikasi 6 digit untuk mereset kata sandi Anda.
                </p>
              </div>

              {resetError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
                >
                  {resetError}
                </div>
              )}

              <Input
                label="Alamat Email Terdaftar *"
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="Masukan Alamat Email"
                icon={<Mail className="h-4 w-4" />}
              />
            </form>
          ) : (
            <form
              id="forgot-password-verify-form"
              onSubmit={handleConfirmResetPassword}
              noValidate
              className="space-y-4"
            >
              <div className="rounded-xl border border-[#0B5137]/25 bg-[#E8F4ED] p-3.5 text-xs text-[#0B5137]">
                <div className="flex items-center gap-2 font-bold">
                  <MailCheck className="h-4 w-4 shrink-0" />
                  <span>Email Terdaftar Terkonfirmasi ({resetData?.masked_email})</span>
                </div>
                <p className="mt-1 leading-relaxed">
                  Atas nama <strong>{resetData?.user_name}</strong>. Kode verifikasi berlaku selama{' '}
                  {resetData?.expires_in_minutes ?? 15} menit ke depan.
                </p>
                {resetData?.verification_code_preview && (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#0B5137]/20 bg-white px-3 py-2">
                    <div>
                      <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#64748B]">
                        Kode Verifikasi Email (Preview sebelum SMTP aktif)
                      </span>
                      <span className="font-mono text-base font-extrabold tracking-widest text-[#0B5137]">
                        {resetData.verification_code_preview}
                      </span>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setVerificationCode(resetData.verification_code_preview ?? '')
                      }
                    >
                      Gunakan Kode
                    </Button>
                  </div>
                )}
              </div>

              {resetError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
                >
                  {resetError}
                </div>
              )}

              <Input
                label="Kode Verifikasi Email (6 Digit) *"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Masukkan 6 digit kode verifikasi"
              />

              <div className="relative">
                <Input
                  label="Kata Sandi Baru *"
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  icon={<Lock className="h-4 w-4" />}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  aria-label={showNewPassword ? 'Sembunyikan kata sandi baru' : 'Lihat kata sandi baru'}
                  className="absolute right-3 top-[33px] text-[#64748B] hover:text-[#172033]"
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <Input
                label="Konfirmasi Kata Sandi Baru *"
                type={showNewPassword ? 'text' : 'password'}
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Ulangi kata sandi baru"
                icon={<Lock className="h-4 w-4" />}
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setResetStep('request');
                    setResetError(null);
                  }}
                  className="text-xs font-bold text-[#0B5137] hover:underline"
                >
                  Kirim Ulang Kode / Ganti Email
                </button>
              </div>
            </form>
          )}
        </ModalDialog>
      )}
    </div>
  );
};

