import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  CheckCircle2,
  QrCode,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { BankSelectorField } from '@/components/common/BankSelectorField';
import { ModalDialog } from '@/components/common/ModalDialog';
import { QrisDisplayWidget } from '@/components/common/QrisDisplayWidget';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { mosqueService } from '@/services/endpoints/mosqueService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { DEMO_QRIS_URL } from '@/utils/formatters';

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
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [takmirLeader, setTakmirLeader] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [qrisImage, setQrisImage] = useState<string>('');

  // Modal editor Barcode / QRIS
  const [qrisModalOpen, setQrisModalOpen] = useState(false);
  const [draftQris, setDraftQris] = useState('');
  const [urlInput, setUrlInput] = useState('');

  useEffect(() => {
    if (!mosque) return;
    setName(mosque.name);
    setDescription(mosque.description);
    setAddress(mosque.address);
    setCity(mosque.city);
    setProvince(mosque.province);
    setPostalCode(mosque.postal_code);
    setTakmirLeader(mosque.takmir_leader);
    setPhone(mosque.phone);
    setEmail(mosque.email);
    setWebsite(mosque.website);
    setBankName(mosque.bank_name);
    setBankAccount(mosque.bank_account);
    setQrisImage(mosque.qris_image ?? '');
  }, [mosque]);

  const updateMutation = useMutation({
    mutationFn: () =>
      mosqueService.update(mosqueId, {
        name: name.trim(),
        description: description.trim(),
        address: address.trim(),
        city: city.trim(),
        province: province.trim(),
        postal_code: postalCode.trim(),
        takmir_leader: takmirLeader.trim(),
        phone: phone.trim(),
        email: email.trim(),
        website: website.trim(),
        bank_name: bankName.trim(),
        bank_account: bankAccount.trim(),
        qris_image: qrisImage.trim() || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mosque', mosqueId] });
      queryClient.invalidateQueries({ queryKey: ['mosques'] });
      queryClient.invalidateQueries({ queryKey: ['public-mosques'] });
      queryClient.invalidateQueries({ queryKey: ['public-mosque-detail', mosqueId] });
      queryClient.invalidateQueries({ queryKey: ['my-followed-mosques'] });
      pushToast('Profil, Rekening Bank & QRIS masjid berhasil disimpan!', 'success');
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal memperbarui profil masjid.'), 'error');
    },
  });

  const openQrisModal = () => {
    setDraftQris(qrisImage);
    setUrlInput(qrisImage.startsWith('http') ? qrisImage : '');
    setQrisModalOpen(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      pushToast('Ukuran berkas gambar maksimal 5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftQris(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const applyDraftQris = () => {
    setQrisImage(draftQris);
    setQrisModalOpen(false);
    pushToast('Barcode QRIS diperbarui. Klik "Simpan Perubahan" untuk menyimpan permanen.', 'info');
  };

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
      {/* Header Sticky Bar */}
      <div className="flex w-full flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#172033]">
            Profil & Legalitas {mosque?.name ?? 'Masjid'}
          </h2>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Perbarui identitas resmi, alamat, kontak takmir, rekening infaq, dan barcode QRIS.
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
        action={<Building2 className="h-5 w-5 text-[#0F6B48]" />}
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
      <Card title="Alamat & Lokasi Fisik" subtitle="Informasi navigasi dan lokasi bagi jamaah">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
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
      </Card>

      {/* Card 3: Takmir & Rekening Infaq */}
      <Card
        title="Takmir & Rekening Infaq / Sedekah"
        subtitle="Penanggung jawab operasional dan kanal donasi transfer bank"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Ketua Takmir / Pengurus Inti *"
            value={takmirLeader}
            onChange={(e) => setTakmirLeader(e.target.value)}
            required
          />
          <Input
            label="Telepon / WhatsApp Takmir"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <div className="sm:col-span-2">
            <Input
              label="Email Resmi"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
            <BankSelectorField
              value={bankName}
              onChange={setBankName}
              label="Pilih Bank Pembayaran (BNI, Mandiri, CIMB Niaga, BRI, BSI)"
            />
            <Input
              label="Nomor Rekening Kas / Infaq"
              value={bankAccount}
              onChange={(e) => setBankAccount(e.target.value)}
              placeholder="Contoh: 7001234567"
              hint="Nomor rekening dan logo bank terpilih akan otomatis ditampilkan di Portal Publik & Portal Jamaah."
            />
          </div>
        </div>
      </Card>

      {/* Card 4: Barcode QRIS Donasi */}
      <Card
        title="Barcode / QRIS Infaq & Sedekah Masjid"
        subtitle="Unggah gambar QRIS masjid agar jamaah dan tamu publik dapat memindai donasi langsung"
        action={
          <div className="flex flex-wrap gap-2">
            {qrisImage && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setQrisImage('')}
                className="text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Hapus Barcode
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={openQrisModal}>
              <QrCode className="h-3.5 w-3.5" />
              {qrisImage ? 'Ubah Barcode QRIS' : 'Unggah Barcode QRIS'}
            </Button>
          </div>
        }
      >
        <QrisDisplayWidget
          mosqueName={name || mosque?.name || 'Masjid'}
          qrisImage={qrisImage}
          bankName={bankName}
          bankAccount={bankAccount}
        />
      </Card>

      {/* Dialog Upload / Kelola Barcode QRIS */}
      <ModalDialog
        open={qrisModalOpen}
        onClose={() => setQrisModalOpen(false)}
        title="Unggah / Atur Barcode QRIS Donasi"
        subtitle="Pilih berkas PNG/JPG dari perangkat Anda, masukkan URL gambar, atau gunakan contoh preset."
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setQrisModalOpen(false)}>
              Batal
            </Button>
            <Button onClick={applyDraftQris}>
              <CheckCircle2 className="h-4 w-4" />
              Terapkan ke Profil
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-dashed border-[#0F6B48]/40 bg-[#E8F4ED]/50 p-5 text-center">
            <QrCode className="mx-auto mb-2 h-8 w-8 text-[#0F6B48]" />
            <p className="text-xs font-semibold text-[#172033]">
              Unggah gambar barcode QRIS resmi masjid (PNG / JPG / WebP)
            </p>
            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0F6B48] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#168354]">
              <Upload className="h-4 w-4" />
              Pilih File dari Komputer / HP
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-end gap-2">
            <Input
              label="Atau Masukkan URL Gambar Barcode QRIS"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://domain.com/qris.png"
            />
            <Button
              variant="secondary"
              onClick={() => {
                if (urlInput.trim()) {
                  setDraftQris(urlInput.trim());
                }
              }}
            >
              Terapkan URL
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setUrlInput(DEMO_QRIS_URL);
                setDraftQris(DEMO_QRIS_URL);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F6B48] hover:underline"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Gunakan Contoh Barcode QRIS Standar (Demo)
            </button>

            {draftQris && (
              <button
                type="button"
                onClick={() => {
                  setDraftQris('');
                  setUrlInput('');
                }}
                className="text-xs font-semibold text-red-600 hover:underline"
              >
                Kosongkan Pratinjau
              </button>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
            <div className="mb-3 text-xs font-bold text-[#64748B]">Pratinjau Barcode / QRIS</div>
            {draftQris ? (
              <img
                src={draftQris}
                alt="Pratinjau QRIS"
                className="mx-auto h-44 w-44 rounded-xl border border-slate-200 bg-white object-contain p-2"
              />
            ) : (
              <p className="py-6 text-xs text-slate-400">Belum ada gambar barcode dipilih</p>
            )}
          </div>
        </div>
      </ModalDialog>
    </form>
  );
};

