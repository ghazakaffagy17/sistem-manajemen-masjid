import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, HeartHandshake, Save, UserCheck, Wallet } from 'lucide-react';
import { MosqueLocationPicker } from '@/components/common/MosqueLocationPicker';
import { MosquePrayerScheduleCard } from '@/features/prayer-times/MosquePrayerScheduleCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { mosqueService } from '@/services/endpoints/mosqueService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';

export const MosqueProfilePage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();

  const mosqueId =
    user?.role === 'ADMIN_MASJID'
      ? user.mosque_id || selectedMosqueId
      : selectedMosqueId;

  const { data: mosque, isLoading } = useQuery({
    queryKey: ['mosque', mosqueId],
    queryFn: () => mosqueService.getById(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [timezone, setTimezone] = useState<string | null>(null);
  const [takmirLeader, setTakmirLeader] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');

  useEffect(() => {
    if (!mosque) return;
    setName(mosque.name);
    setDescription(mosque.description);
    setAddress(mosque.address);
    setCity(mosque.city);
    setDistrict(mosque.district ?? '');
    setProvince(mosque.province);
    setPostalCode(mosque.postal_code);
    setGoogleMapsUrl(mosque.google_maps_url ?? '');
    setLatitude(mosque.latitude ?? null);
    setLongitude(mosque.longitude ?? null);
    setTimezone(mosque.timezone ?? null);
    setTakmirLeader(mosque.takmir_leader);
    setPhone(mosque.phone);
    setEmail(mosque.email);
    setWebsite(mosque.website);
  }, [mosque]);

  const updateMutation = useMutation({
    mutationFn: () =>
      mosqueService.update(mosqueId, {
        name: name.trim(),
        description: description.trim(),
        address: address.trim(),
        city: city.trim(),
        district: district.trim() || null,
        province: province.trim(),
        postal_code: postalCode.trim(),
        google_maps_url: googleMapsUrl.trim() || null,
        latitude,
        longitude,
        timezone,
        takmir_leader: takmirLeader.trim(),
        phone: phone.trim(),
        email: email.trim(),
        website: website.trim(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mosque', mosqueId] });
      queryClient.invalidateQueries({ queryKey: ['mosques'] });
      queryClient.invalidateQueries({ queryKey: ['public-mosques'] });
      queryClient.invalidateQueries({ queryKey: ['public-mosque-detail', mosqueId] });
      queryClient.invalidateQueries({ queryKey: ['my-followed-mosques'] });
      pushToast('Profil & identitas resmi masjid berhasil disimpan!', 'success');
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal memperbarui profil masjid.'), 'error');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim() || !city.trim() || !province.trim()) {
      pushToast('Nama masjid, alamat, kota, dan provinsi wajib diisi.', 'error');
      return;
    }
    updateMutation.mutate();
  };

  if (isLoading && !mosque) {
    return <div className="h-64 w-full animate-pulse rounded-2xl bg-slate-200/70" />;
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">
      {/* Header Bar */}
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#172033]">
            Profil & Legalitas {mosque?.name ?? 'Masjid'}
          </h2>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Perbarui identitas resmi, deskripsi, alamat fisik, serta kontak penanggung jawab takmir masjid.
          </p>
        </div>
        <Button type="submit" size="lg" isLoading={updateMutation.isPending}>
          <Save className="h-4 w-4" />
          Simpan Perubahan
        </Button>
      </div>

      {/* Card 1: Identitas Resmi */}
      <Card
        title="Identitas Resmi Masjid"
        subtitle="Informasi dasar yang terdaftar pada platform IMARUNA"
        action={<Building2 className="h-5 w-5 text-[#0B5137]" />}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <Input
              label="Nama Masjid *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="sm:col-span-3">
            <Textarea
              label="Deskripsi & Profil Singkat"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan sejarah singkat, visi, atau keistimewaan masjid..."
            />
          </div>
        </div>
      </Card>

      {/* Card 2: Alamat & Lokasi */}
      <Card title="Alamat & Lokasi Fisik" subtitle="Informasi navigasi, koordinat Google Maps, dan zona waktu masjid">
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="sm:col-span-4">
              <Input
                label="Alamat Lengkap *"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>
            <Input
              label="Kota / Kabupaten *"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
            <Input
              label="Kecamatan"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="Contoh: Lowokwaru"
            />
            <Input
              label="Provinsi *"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              required
            />
            <Input
              label="Kode Pos (Opsional)"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
            />
          </div>

          <MosqueLocationPicker
            googleMapsUrl={googleMapsUrl}
            latitude={latitude}
            longitude={longitude}
            timezone={timezone}
            cityHint={city}
            provinceHint={province}
            mosqueLabel={name.trim() || mosque?.name || 'Lokasi Masjid'}
            onChange={(next) => {
              setGoogleMapsUrl(next.google_maps_url);
              setLatitude(next.latitude);
              setLongitude(next.longitude);
              setTimezone(next.timezone);
            }}
          />
        </div>
      </Card>

      {mosque && (
        <MosquePrayerScheduleCard
          mosque={{
            ...mosque,
            name: name.trim() || mosque.name,
            city: city.trim() || mosque.city,
            district: district.trim() || mosque.district,
            province: province.trim() || mosque.province,
            google_maps_url: googleMapsUrl.trim() || mosque.google_maps_url,
            latitude,
            longitude,
            timezone,
          }}
          compact
        />
      )}

      {/* Card 3: Kontak & Pengurus Takmir */}
      <Card
        title="Kontak & Pengurus Takmir Masjid"
        subtitle="Informasi ketua takmir serta kontak resmi masjid untuk portal publik"
        action={<UserCheck className="h-5 w-5 text-[#0B5137]" />}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="Ketua Takmir / Pengurus Inti *"
            value={takmirLeader}
            onChange={(e) => setTakmirLeader(e.target.value)}
            required
          />
          <Input
            label="Telepon / WhatsApp Resmi Masjid"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Contoh: 081188821818"
            hint="Digunakan sebagai nomor kontak masjid serta konfirmasi pembayaran zakat."
          />
          <Input
            label="Email Resmi"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </Card>

      {/* Informasi Pengelolaan Rekening & Barcode QRIS yang dipindahkan */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#0B5137]/20 bg-[#E8F4ED]/60 p-4 text-xs">
        <div className="text-[#0B5137]">
          <strong>Pengelolaan Rekening Bank, E-Wallet, dan Barcode QRIS</strong> kini terintegrasi di masing-masing modul operasional agar lebih terfokus.
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/masjid/finances?tab=infaq"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5137] px-3 py-1.5 font-bold text-white transition hover:bg-[#073B28]"
          >
            <Wallet className="h-3.5 w-3.5" />
            Atur Rekening &amp; QRIS Infaq / Sedekah
          </Link>
          <Link
            to="/masjid/zakat"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B5137]/30 bg-white px-3 py-1.5 font-bold text-[#0B5137] transition hover:bg-emerald-50"
          >
            <HeartHandshake className="h-3.5 w-3.5" />
            Atur QRIS Zakat &amp; WA di Manajemen Zakat
          </Link>
        </div>
      </div>
    </form>
  );
};
