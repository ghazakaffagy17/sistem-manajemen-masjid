import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Building2, CheckCircle2, ClipboardCheck, Send } from 'lucide-react';
import { AnimatedWords } from '@/components/common/AnimatedWords';
import { BrandLogo } from '@/components/common/BrandLogo';
import { MosqueLocationPicker } from '@/components/common/MosqueLocationPicker';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { authService } from '@/services/endpoints/authService';
import { publicService } from '@/services/endpoints/publicService';
import { useAppStore } from '@/stores/useAppStore';
import type { MosqueAccessRequest } from '@/types';
import { formatDateTimeID, MOSQUE_TYPES } from '@/utils/formatters';

export const MosqueRegistrationPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'new' | 'request'>('new');
  const navigate = useNavigate();
  const pushToast = useAppStore((s) => s.pushToast);

  // Tab 1: Daftarkan Masjid Baru
  const [mosqueName, setMosqueName] = useState('');
  const mosqueType = MOSQUE_TYPES[0];
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [timezone, setTimezone] = useState<string | null>(null);
  const [locationConfirmed, setLocationConfirmed] = useState(false);
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [submittedNew, setSubmittedNew] = useState(false);
  const [isSubmittingNew, setIsSubmittingNew] = useState(false);
  const [errorNew, setErrorNew] = useState<string | null>(null);
  const [createdInfo, setCreatedInfo] = useState<{
    id: string;
    mosque_name: string;
    admin_name: string;
    admin_email: string;
    status: string;
  } | null>(null);
  const [sessionRegistrations, setSessionRegistrations] = useState<
    Array<{
      id: string;
      mosque_name: string;
      admin_name: string;
      admin_email: string;
      status: string;
      submitted_at: string;
    }>
  >([]);

  // Tab 2: Ajukan Akses ke Masjid Terdaftar
  const [reqMosqueId, setReqMosqueId] = useState('');
  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqPassword, setReqPassword] = useState('');
  const [reqPosition, setReqPosition] = useState('Sekretaris Takmir');
  const [reqNotes, setReqNotes] = useState('');
  const [submittedReq, setSubmittedReq] = useState(false);
  const [isSubmittingReq, setIsSubmittingReq] = useState(false);
  const [errorReq, setErrorReq] = useState<string | null>(null);
  const [sessionRequests, setSessionRequests] = useState<MosqueAccessRequest[]>([]);

  const { data: mosques = [] } = useQuery({
    queryKey: ['public-mosques'],
    queryFn: () => publicService.getMosques(),
  });

  const handleRegisterNewMosque = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedNew(true);
    setErrorNew(null);

    if (
      !mosqueName.trim() ||
      !address.trim() ||
      !district.trim() ||
      !city.trim() ||
      !province.trim() ||
      !adminName.trim() ||
      !adminEmail.trim() ||
      !adminPhone.trim() ||
      adminPassword.length < 6
    ) {
      setErrorNew('Harap lengkapi seluruh kolom wajib bertanda * (sandi minimal 6 karakter).');
      return;
    }

    if ((googleMapsUrl.trim() || (latitude !== null && longitude !== null)) && !locationConfirmed) {
      setErrorNew(
        'Silakan centang kotak Konfirmasi Pengurus untuk memastikan titik koordinat dan zona waktu masjid sudah sesuai.',
      );
      return;
    }

    setIsSubmittingNew(true);
    try {
      const res = await authService.registerMosque({
        mosque_name: mosqueName.trim(),
        mosque_type: mosqueType,
        address: address.trim(),
        city: city.trim(),
        district: district.trim(),
        province: province.trim(),
        postal_code: postalCode.trim() || undefined,
        contact_phone: contactPhone.trim() || adminPhone.trim(),
        contact_email: contactEmail.trim() || adminEmail.trim(),
        google_maps_url: googleMapsUrl.trim() || undefined,
        latitude,
        longitude,
        timezone,
        admin_name: adminName.trim(),
        admin_email: adminEmail.trim(),
        admin_password: adminPassword,
        admin_phone: adminPhone.trim(),
      });

      const regItem = {
        id: (res.data as { request_id?: string })?.request_id || `req-${Date.now()}`,
        mosque_name: mosqueName.trim(),
        admin_name: adminName.trim(),
        admin_email: adminEmail.trim(),
        status: 'PENDING',
        submitted_at: new Date().toISOString(),
      };

      setCreatedInfo(regItem);
      setSessionRegistrations((prev) => [regItem, ...prev]);
      pushToast(
        'Pendaftaran masjid berhasil diajukan! Menunggu persetujuan Admin Platform.',
        'success',
      );
    } catch (err) {
      setErrorNew(extractErrorMessage(err, 'Gagal mendaftarkan masjid baru.'));
    } finally {
      setIsSubmittingNew(false);
    }
  };

  const handleSubmitAccessRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedReq(true);
    setErrorReq(null);

    const chosenId = reqMosqueId || mosques[0]?.id || '';

    if (
      !chosenId ||
      !reqName.trim() ||
      !reqEmail.trim() ||
      !reqPhone.trim() ||
      reqPassword.length < 6
    ) {
      setErrorReq('Lengkapi seluruh kolom wajib bertanda * (kata sandi login minimal 6 karakter).');
      pushToast('Lengkapi data pemohon akses terlebih dahulu.', 'error');
      return;
    }

    setIsSubmittingReq(true);
    try {
      const created = await authService.requestMosqueAccess({
        mosque_id: chosenId,
        applicant_name: reqName.trim(),
        applicant_email: reqEmail.trim(),
        applicant_phone: reqPhone.trim(),
        password: reqPassword,
        position: reqPosition.trim() || 'Pengurus Takmir',
        notes: reqNotes.trim(),
      });

      setSessionRequests((prev) => [created, ...prev]);
      pushToast(
        'Permohonan akses berhasil dikirim ke Admin Platform untuk verifikasi.',
        'success',
      );
      setReqName('');
      setReqEmail('');
      setReqPhone('');
      setReqPassword('');
      setReqNotes('');
      setSubmittedReq(false);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Gagal mengirim permohonan akses.');
      setErrorReq(msg);
      pushToast(msg, 'error');
    } finally {
      setIsSubmittingReq(false);
    }
  };

  return (
    <div className="imaruna-page-bg imaruna-page-enter min-h-screen w-full px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-4xl">
        <div
          className="imaruna-reveal mb-6 flex flex-wrap items-center justify-between gap-3"
          style={{ animationDelay: '0.05s' }}
        >
          <BrandLogo onClick={() => navigate('/')} />
          <div className="flex items-center gap-2">
            <Link
              to="/login/admin-masjid"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B5137] hover:bg-[#E8F4ED]"
            >
              Sudah punya akun? Login Takmir
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:text-[#172033]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Beranda
            </Link>
          </div>
        </div>

        {/* Switcher Tab */}
        <div
          className="imaruna-reveal mb-6 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs"
          style={{ animationDelay: '0.2s' }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('new')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${activeTab === 'new'
                ? 'bg-[#0B5137] text-white shadow-xs'
                : 'text-[#64748B] hover:bg-slate-50 hover:text-[#172033]'
              }`}
          >
            <Building2 className="h-4 w-4" />
            Daftarkan Masjid Baru
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('request')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${activeTab === 'request'
                ? 'bg-[#0B5137] text-white shadow-xs'
                : 'text-[#64748B] hover:bg-slate-50 hover:text-[#172033]'
              }`}
          >
            <ClipboardCheck className="h-4 w-4" />
            Ajukan Akses ke Masjid Terdaftar
          </button>
        </div>

        {activeTab === 'new' ? (
          <div className="imaruna-card-enter rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div
              className="imaruna-reveal flex items-center gap-3"
              style={{ animationDelay: '0.3s' }}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <span className="inline-block rounded-full bg-[#E8F4ED] px-2.5 py-0.5 text-[11px] font-bold text-[#0B5137]">
                  Registrasi Entitas Baru
                </span>
                <AnimatedWords
                  as="h1"
                  className="mt-1 text-xl font-extrabold text-[#172033]"
                  text="Daftarkan Masjid Baru & Buat Akun Takmir"
                  delay={0.4}
                  step={0.08}
                />
              </div>
            </div>

            <p
              className="imaruna-reveal mt-3 text-sm text-[#64748B]"
              style={{ animationDelay: '0.55s' }}
            >
              Daftarkan masjid Anda ke ekosistem IMARUNA beserta akun pengurus admin utama.
            </p>

            {createdInfo ? (
              <div className="mt-6 rounded-2xl border border-amber-300 bg-amber-50/80 p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
                  <div>
                    <h2 className="text-base font-extrabold text-amber-900">
                      Pendaftaran Masjid Berhasil Diajukan!
                    </h2>
                    <p className="mt-1 text-sm text-[#172033]">
                      Data permohonan pendaftaran masjid <strong>{createdInfo.mosque_name}</strong> dan calon akun takmir <strong>{createdInfo.admin_email}</strong> telah kami terima.
                    </p>
                    <div className="mt-2.5 rounded-xl border border-amber-200 bg-white/90 p-3.5 text-xs text-[#475569]">
                      <p className="font-bold text-amber-800">
                        ⏳ Menunggu Verifikasi & Persetujuan Admin Platform
                      </p>
                      <p className="mt-1 text-slate-600">
                        Untuk menjaga keamanan ekosistem IMARUNA, setiap pendaftaran masjid baru akan ditinjau dan disetujui terlebih dahulu oleh Admin Platform. Setelah disetujui, akun Admin Masjid Anda akan aktif dan dapat langsung digunakan untuk login.
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#64748B]">
                      <span>ID Permohonan: <strong className="text-[#172033]">{createdInfo.id}</strong></span>
                      <span>Status: <StatusBadge label="Menunggu Persetujuan" tone="warning" /></span>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link
                        to="/login/admin-masjid"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0B5137] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#073B28]"
                      >
                        Halaman Login Takmir
                      </Link>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setCreatedInfo(null);
                          setMosqueName('');
                          setAddress('');
                          setCity('');
                          setDistrict('');
                          setProvince('');
                          setPostalCode('');
                          setGoogleMapsUrl('');
                          setLatitude(null);
                          setLongitude(null);
                          setTimezone(null);
                          setLocationConfirmed(false);
                          setContactPhone('');
                          setContactEmail('');
                          setAdminName('');
                          setAdminEmail('');
                          setAdminPhone('');
                          setAdminPassword('');
                          setSubmittedNew(false);
                        }}
                      >
                        Daftarkan Masjid Lain
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegisterNewMosque} noValidate className="mt-6 space-y-6">
                {errorNew && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
                  >
                    {errorNew}
                  </div>
                )}

                <div>
                  <h2 className="mb-3 border-b border-slate-100 pb-2 text-sm font-bold text-[#0B5137]">
                    1. Identitas & Lokasi Masjid
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Input
                        label="Nama Masjid *"
                        value={mosqueName}
                        onChange={(e) => setMosqueName(e.target.value)}
                        placeholder="Contoh: Masjid Agung Al-Ikhlas"
                        required
                        error={submittedNew && !mosqueName.trim() ? 'Wajib diisi' : undefined}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Input
                        label="Alamat Lengkap *"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Jalan, nomor, kecamatan..."
                        required
                        error={submittedNew && !address.trim() ? 'Wajib diisi' : undefined}
                      />
                    </div>
                    <Input
                      label="Provinsi *"
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      placeholder="Contoh: Jawa Timur"
                      required
                      error={submittedNew && !province.trim() ? 'Wajib diisi' : undefined}
                    />
                    <Input
                      label="Kabupaten / Kota *"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Contoh: Kota Malang"
                      required
                      error={submittedNew && !city.trim() ? 'Wajib diisi' : undefined}
                    />
                    <Input
                      label="Kecamatan *"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="Contoh: Lowokwaru"
                      required
                      error={submittedNew && !district.trim() ? 'Wajib diisi' : undefined}
                    />
                    <Input
                      label="Kode Pos (Opsional)"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="65141"
                    />
                    <Input
                      label="Telepon Sekretariat (Opsional)"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="0341-xxxxxx"
                    />
                    <Input
                      label="Email Resmi Masjid (Opsional)"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="sekretariat@masjid.or.id"
                    />
                    <div className="sm:col-span-2">
                      <MosqueLocationPicker
                        googleMapsUrl={googleMapsUrl}
                        latitude={latitude}
                        longitude={longitude}
                        timezone={timezone}
                        cityHint={city}
                        provinceHint={province}
                        mosqueLabel={mosqueName.trim() || 'Calon Masjid Baru'}
                        confirmed={locationConfirmed}
                        requireConfirmation
                        onConfirmedChange={setLocationConfirmed}
                        onChange={(next) => {
                          setGoogleMapsUrl(next.google_maps_url);
                          setLatitude(next.latitude);
                          setLongitude(next.longitude);
                          setTimezone(next.timezone);
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="mb-3 border-b border-slate-100 pb-2 text-sm font-bold text-[#0B5137]">
                    2. Akun Admin Masjid Pertama (Penanggung Jawab)
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Nama Pengurus / Ketua Takmir *"
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      placeholder="Contoh: Ust. Abdullah"
                      required
                      error={submittedNew && !adminName.trim() ? 'Wajib diisi' : undefined}
                    />
                    <Input
                      label="No. Telepon / WhatsApp *"
                      value={adminPhone}
                      onChange={(e) => setAdminPhone(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      required
                      error={submittedNew && !adminPhone.trim() ? 'Wajib diisi' : undefined}
                    />
                    <Input
                      label="Email Login Admin *"
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="takmir@masjid.or.id"
                      required
                      error={submittedNew && !adminEmail.trim() ? 'Wajib diisi' : undefined}
                    />
                    <Input
                      label="Kata Sandi Login *"
                      type="password"
                      hint="Minimal 6 karakter."
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Buat kata sandi kuat"
                      required
                      error={
                        submittedNew && adminPassword.length < 6 ? 'Minimal 6 karakter' : undefined
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" size="lg" isLoading={isSubmittingNew}>
                    Daftarkan Masjid & Buat Akun
                  </Button>
                </div>
              </form>
            )}

            {sessionRegistrations.length > 0 && (
              <div className="mt-8 border-t border-slate-100 pt-6">
                <h3 className="text-sm font-bold text-[#172033]">
                  Riwayat Pendaftaran Masjid (Sesi Ini)
                </h3>
                <div className="mt-3 space-y-2.5">
                  {sessionRegistrations.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                    >
                      <div>
                        <div className="font-bold text-[#172033]">{item.mosque_name}</div>
                        <div className="text-xs text-[#64748B]">
                          {item.admin_name} • {item.admin_email}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#94A3B8]">
                          Diajukan: {formatDateTimeID(item.submitted_at)}
                        </div>
                      </div>
                      <StatusBadge label="Menunggu Persetujuan" tone="warning" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="imaruna-card-enter rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div
                className="imaruna-reveal flex items-center gap-3"
                style={{ animationDelay: '0.3s' }}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
                  <ClipboardCheck className="h-6 w-6" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-[#E8F4ED] px-2.5 py-0.5 text-[11px] font-bold text-[#0B5137]">
                    Pengurus Takmir Tambahan
                  </span>
                  <AnimatedWords
                    as="h1"
                    className="mt-1 text-xl font-extrabold text-[#172033]"
                    text="Ajukan Akses Pengurus ke Masjid Terdaftar"
                    delay={0.4}
                    step={0.08}
                  />
                </div>
              </div>

              <p
                className="imaruna-reveal mt-3 text-sm text-[#64748B]"
                style={{ animationDelay: '0.55s' }}
              >
                Kirim permohonan untuk bergabung sebagai pengurus tambahan pada masjid yang sudah
                aktif di IMARUNA.
              </p>

              <form onSubmit={handleSubmitAccessRequest} noValidate className="mt-6 space-y-4">
                {errorReq && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
                  >
                    {errorReq}
                  </div>
                )}

                <Select
                  label="Pilih Masjid Tujuan *"
                  value={reqMosqueId || mosques[0]?.id || ''}
                  onChange={(e) => setReqMosqueId(e.target.value)}
                >
                  {mosques.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.city})
                    </option>
                  ))}
                </Select>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Nama Lengkap Pemohon *"
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                    placeholder="Nama lengkap"
                    required
                    error={submittedReq && !reqName.trim() ? 'Wajib diisi' : undefined}
                  />
                  <Input
                    label="Jabatan / Peran di Takmir *"
                    value={reqPosition}
                    onChange={(e) => setReqPosition(e.target.value)}
                    placeholder="Contoh: Bendahara / Sekretaris"
                  />
                  <Input
                    label="Email Pemohon *"
                    type="email"
                    value={reqEmail}
                    onChange={(e) => setReqEmail(e.target.value)}
                    placeholder="Masukan Alamat Email"
                    required
                    error={submittedReq && !reqEmail.trim() ? 'Wajib diisi' : undefined}
                  />
                  <Input
                    label="Nomor WhatsApp *"
                    value={reqPhone}
                    onChange={(e) => setReqPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    required
                    error={submittedReq && !reqPhone.trim() ? 'Wajib diisi' : undefined}
                  />
                  <div className="sm:col-span-2">
                    <Input
                      label="Kata Sandi Login Akun Takmir *"
                      type="password"
                      hint="Digunakan untuk masuk ke portal Admin Masjid setelah disetujui Admin Platform (minimal 6 karakter)."
                      value={reqPassword}
                      onChange={(e) => setReqPassword(e.target.value)}
                      placeholder="Buat kata sandi minimal 6 karakter"
                      required
                      error={
                        submittedReq && reqPassword.length < 6 ? 'Minimal 6 karakter' : undefined
                      }
                    />
                  </div>
                </div>

                <Textarea
                  label="Catatan / Keterangan Tambahan"
                  rows={3}
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder="Tuliskan nomor SK takmir atau keterangan singkat..."
                />

                <div className="flex justify-end">
                  <Button type="submit" isLoading={isSubmittingReq}>
                    <Send className="h-4 w-4" />
                    Kirim Permohonan Akses
                  </Button>
                </div>
              </form>
            </div>

            {sessionRequests.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h2 className="text-base font-bold text-[#172033]">
                  Riwayat Permohonan Akses (Sesi Ini)
                </h2>
                <div className="mt-4 space-y-3">
                  {sessionRequests.map((req) => (
                    <div
                      key={req.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div>
                        <div className="text-sm font-bold text-[#172033]">{req.mosque_name}</div>
                        <div className="text-xs text-[#64748B]">
                          {req.applicant_name} • {req.position} • {req.applicant_email}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          Diajukan: {formatDateTimeID(req.created_at ?? req.submitted_at)}
                        </div>
                      </div>
                      <StatusBadge label="Menunggu Verifikasi" tone="warning" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

