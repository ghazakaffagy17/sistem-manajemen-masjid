import React, { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { BellRing, Building2, CheckCircle2, Plus, SlidersHorizontal, XCircle } from 'lucide-react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { ModalDialog } from '@/components/common/ModalDialog';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { extractErrorMessage } from '@/services/api/axiosClient';
import {
  moduleService,
  type MosqueModuleRequest,
  type ModuleRequestStatus,
} from '@/services/endpoints/moduleService';
import { mosqueService } from '@/services/endpoints/mosqueService';
import { useAppStore } from '@/stores/useAppStore';
import type { Mosque, MosqueModuleConfig } from '@/types';
import { formatDateID } from '@/utils/formatters';

const MODULE_CATEGORIES = [
  'Operasional Masjid',
  'Keuangan & Sosial',
  'Dakwah & Jamaah',
  'Edukasi',
  'Layanan Jamaah',
  'Lainnya',
];

function getRequestStatusLabel(status: ModuleRequestStatus): string {
  if (status === 'APPROVED') return 'Disetujui & Dibuat';
  if (status === 'REJECTED') return 'Ditolak';
  return 'Menunggu Peninjauan';
}

function getRequestStatusTone(status: ModuleRequestStatus): 'success' | 'danger' | 'warning' {
  if (status === 'APPROVED') return 'success';
  if (status === 'REJECTED') return 'danger';
  return 'warning';
}

export const PlatformModuleConfigPage: React.FC = () => {
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();

  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [selectedMosqueId, setSelectedMosqueId] = useState<string>('');
  const [modules, setModules] = useState<MosqueModuleConfig[]>([]);
  const [requests, setRequests] = useState<MosqueModuleRequest[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // Modal Tambah Modul Baru (standalone)
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newCategory, setNewCategory] = useState(MODULE_CATEGORIES[0]);
  const [newDesc, setNewDesc] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Modal Review Permohonan Modul (Approve / Reject)
  const [reviewTarget, setReviewTarget] = useState<{
    req: MosqueModuleRequest;
    action: 'APPROVE' | 'REJECT';
  } | null>(null);
  const [reviewModuleName, setReviewModuleName] = useState('');
  const [reviewModuleCode, setReviewModuleCode] = useState('');
  const [reviewCategory, setReviewCategory] = useState(MODULE_CATEGORIES[0]);
  const [reviewDesc, setReviewDesc] = useState('');
  const [reviewNote, setReviewNote] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [isReviewing, setIsReviewing] = useState(false);

  const loadMosques = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await mosqueService.list();
      setMosques(list);
      if (list.length > 0 && !selectedMosqueId) {
        setSelectedMosqueId(list[0].id);
      }
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, [selectedMosqueId]);

  const loadModules = useCallback(async (mosqueId: string) => {
    if (!mosqueId) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const mods = await mosqueService.getModules(mosqueId);
      setModules(mods);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadRequests = useCallback(async () => {
    setIsLoadingRequests(true);
    try {
      const data = await moduleService.listRequests();
      setRequests(data.items);
      setPendingCount(data.pending_count);
    } catch (error) {
      pushToast(`Gagal memuat daftar permohonan modul: ${extractErrorMessage(error)}`, 'error');
    } finally {
      setIsLoadingRequests(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void loadMosques();
    void loadRequests();
  }, [loadMosques, loadRequests]);

  useEffect(() => {
    if (selectedMosqueId) {
      void loadModules(selectedMosqueId);
    }
  }, [selectedMosqueId, loadModules]);

  const handleToggle = async (mod: MosqueModuleConfig, nextEnabled: boolean) => {
    if (!selectedMosqueId) return;
    setTogglingId(mod.module_id);
    try {
      await mosqueService.toggleModule(selectedMosqueId, mod.module_id, nextEnabled);
      setModules((prev) =>
        prev.map((m) =>
          m.module_id === mod.module_id
            ? { ...m, is_enabled: nextEnabled, updated_at: new Date().toISOString() }
            : m,
        ),
      );
      void queryClient.invalidateQueries({ queryKey: ['mosque-modules', selectedMosqueId] });
      pushToast(
        `Modul ${mod.name} ${nextEnabled ? 'diaktifkan' : 'dinonaktifkan'}.`,
        'success',
      );
    } catch (error) {
      pushToast(`Gagal mengubah modul: ${extractErrorMessage(error)}`, 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const openCreateModule = () => {
    setNewName('');
    setNewCode('');
    setNewCategory(MODULE_CATEGORIES[0]);
    setNewDesc('');
    setCreateError(null);
    setIsCreateOpen(true);
  };

  const handleCreateModule = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newName.trim().length < 3) {
      setCreateError('Nama modul wajib diisi minimal 3 karakter.');
      return;
    }
    setIsCreating(true);
    setCreateError(null);
    try {
      const created = await moduleService.createModule({
        name: newName.trim(),
        code: newCode.trim() || undefined,
        category: newCategory,
        description: newDesc.trim() || `Modul ${newName.trim()} untuk masjid terdaftar.`,
      });
      pushToast(
        `Modul "${created.name}" (${created.code}) berhasil ditambahkan ke katalog sistem.`,
        'success',
      );
      setIsCreateOpen(false);
      if (selectedMosqueId) {
        await loadModules(selectedMosqueId);
        void queryClient.invalidateQueries({ queryKey: ['mosque-modules', selectedMosqueId] });
      }
    } catch (error) {
      setCreateError(extractErrorMessage(error));
    } finally {
      setIsCreating(false);
    }
  };

  const openReviewModal = (req: MosqueModuleRequest, action: 'APPROVE' | 'REJECT') => {
    setReviewTarget({ req, action });
    setReviewModuleName(req.module_name);
    setReviewModuleCode(
      req.module_name
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 24),
    );
    setReviewCategory(req.category || MODULE_CATEGORIES[0]);
    setReviewDesc(req.description);
    setReviewNote('');
    setReviewError(null);
  };

  const handleSubmitReview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!reviewTarget) return;

    if (reviewTarget.action === 'APPROVE' && reviewModuleName.trim().length < 3) {
      setReviewError('Nama modul minimal 3 karakter.');
      return;
    }
    if (reviewTarget.action === 'REJECT' && reviewNote.trim().length < 5) {
      setReviewError('Sertakan alasan penolakan minimal 5 karakter agar Admin Masjid memahami keputusannya.');
      return;
    }

    setIsReviewing(true);
    setReviewError(null);
    try {
      await moduleService.reviewRequest(reviewTarget.req.id, {
        action: reviewTarget.action,
        module_name: reviewModuleName.trim(),
        module_code: reviewModuleCode.trim() || undefined,
        category: reviewCategory,
        description: reviewDesc.trim(),
        admin_note: reviewNote.trim() || undefined,
      });
      pushToast(
        reviewTarget.action === 'APPROVE'
          ? 'Permohonan disetujui dan modul baru berhasil dibuat.'
          : 'Permohonan modul ditolak.',
        'success',
      );
      setReviewTarget(null);
      await loadRequests();
      if (selectedMosqueId) {
        await loadModules(selectedMosqueId);
        void queryClient.invalidateQueries({ queryKey: ['mosque-modules', selectedMosqueId] });
      }
      window.dispatchEvent(new CustomEvent('imaruna:module-requests-changed'));
    } catch (error) {
      setReviewError(extractErrorMessage(error));
    } finally {
      setIsReviewing(false);
    }
  };

  const columns: DataTableColumn<MosqueModuleConfig>[] = [
    {
      key: 'module',
      header: 'Modul Operasional',
      render: (m) => (
        <div>
          <div className="font-bold text-[#172033]">{m.name}</div>
          <div className="text-xs text-[#64748B]">{m.description}</div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Kategori',
      render: (m) => <StatusBadge label={m.category || 'Umum'} tone="neutral" />,
    },
    {
      key: 'updated',
      header: 'Pembaruan Terakhir',
      render: (m) => <span className="text-xs text-[#64748B]">{formatDateID(m.updated_at)}</span>,
    },
    {
      key: 'status',
      header: 'Status Modul',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (m) => (
        <div className="flex items-center justify-end gap-3">
          <StatusBadge label={m.is_enabled ? 'Aktif' : 'Nonaktif'} tone={m.is_enabled ? 'success' : 'danger'} />
          <Switch
            checked={m.is_enabled}
            disabled={togglingId === m.module_id}
            onChange={(val) => handleToggle(m, val)}
            label={`Toggle ${m.name}`}
          />
        </div>
      ),
    },
  ];

  const requestColumns: DataTableColumn<MosqueModuleRequest>[] = [
    {
      key: 'mosque',
      header: 'Masjid Pemohon',
      render: (r) => (
        <div>
          <div className="font-bold text-[#172033]">{r.mosque_name || 'Masjid Terdaftar'}</div>
          <div className="text-xs text-[#64748B]">
            {r.mosque_city || '-'} • Oleh {r.requested_by_name}
          </div>
          <div className="text-[11px] text-slate-400">{formatDateID(r.created_at)}</div>
        </div>
      ),
    },
    {
      key: 'module',
      header: 'Kebutuhan Modul Tertulis',
      render: (r) => (
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-[#172033]">{r.module_name}</span>
            <StatusBadge label={r.category} tone="info" />
          </div>
          <p className="text-xs leading-relaxed text-[#64748B]">{r.description}</p>
          {r.admin_note && (
            <p className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs text-slate-700">
              <span className="font-semibold">Catatan:</span> {r.admin_note}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <StatusBadge label={getRequestStatusLabel(r.status)} tone={getRequestStatusTone(r.status)} />
      ),
    },
    {
      key: 'actions',
      header: 'Tindakan Platform',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (r) =>
        r.status === 'PENDING' ? (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="primary"
              onClick={() => openReviewModal(r, 'APPROVE')}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Setujui & Buat Modul
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => openReviewModal(r, 'REJECT')}
            >
              <XCircle className="h-3.5 w-3.5 text-red-600" />
              Tolak
            </Button>
          </div>
        ) : (
          <span className="text-xs text-[#64748B]">
            Ditinjau oleh {r.reviewed_by || 'Admin Platform'}
          </span>
        ),
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Banner Notifikasi Request Tambahan Modul */}
      {pendingCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-300 bg-amber-50 p-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-amber-950">
                Notifikasi: {pendingCount} Permohonan Tambahan Modul Menunggu Tindak Lanjut
              </h3>
              <p className="mt-0.5 text-xs text-amber-800">
                Admin Masjid telah menyampaikan kebutuhan fitur baru secara tertulis di bawah. Setujui untuk langsung membuat dan mengaktifkan modul bagi masjid terkait.
              </p>
            </div>
          </div>
          <StatusBadge label={`${pendingCount} Request Pending`} tone="warning" />
        </div>
      )}

      {/* Header & Pilih Masjid */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#172033]">Konfigurasi Modul Lintas Masjid</h2>
            <p className="text-xs text-[#64748B]">
              Aktifkan atau nonaktifkan fitur pada masing-masing masjid serta kelola penambahan modul sistem.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#0B5137]" />
            <Select
              value={selectedMosqueId}
              onChange={(e) => setSelectedMosqueId(e.target.value)}
              className="min-w-[240px]"
            >
              {mosques.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.city})
                </option>
              ))}
            </Select>
          </div>
          <Button type="button" variant="primary" onClick={openCreateModule}>
            <Plus className="h-4 w-4" />
            Tambah Modul Baru
          </Button>
        </div>
      </div>

      {/* Daftar Permohonan Tambahan Modul dari Admin Masjid */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#172033]">
              Permohonan Tambahan Modul dari Admin Masjid
            </h3>
            <p className="text-xs text-[#64748B]">
              Aspirasi kebutuhan fitur tertulis dari pengurus masjid agar ditambahkan oleh Admin Platform.
            </p>
          </div>
          <StatusBadge
            label={pendingCount > 0 ? `${pendingCount} Menunggu` : 'Semua Ditinjau'}
            tone={pendingCount > 0 ? 'warning' : 'success'}
          />
        </div>

        <DataTableWrapper
          data={requests}
          columns={requestColumns}
          keyExtractor={(r) => r.id}
          isLoading={isLoadingRequests}
          emptyTitle="Belum ada permohonan tambahan modul"
          emptyDescription="Notifikasi akan muncul otomatis saat Admin Masjid mengajukan usulan modul baru."
        />
      </div>

      {/* Tabel Toggle Modul Per Masjid */}
      <DataTableWrapper
        data={modules}
        columns={columns}
        keyExtractor={(m) => m.module_id}
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={() => loadModules(selectedMosqueId)}
      />

      {/* Modal Tambah Modul Baru (Standalone) */}
      <ModalDialog
        open={isCreateOpen}
        onClose={() => !isCreating && setIsCreateOpen(false)}
        title="Tambah Modul Sistem Baru"
        subtitle="Modul baru akan masuk ke Katalog Modul dan langsung tersedia untuk dikonfigurasi oleh setiap masjid."
        size="md"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateOpen(false)}
              disabled={isCreating}
            >
              Batal
            </Button>
            <Button type="submit" form="create-module-form" variant="primary" isLoading={isCreating}>
              Simpan Modul Baru
            </Button>
          </>
        }
      >
        <form id="create-module-form" onSubmit={handleCreateModule} className="space-y-4">
          {createError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {createError}
            </div>
          )}
          <Input
            label="Nama Modul *"
            placeholder="Contoh: Manajemen Kurban & Aqiqah"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
          <Input
            label="Kode Modul (Opsional)"
            placeholder="Otomatis dari nama jika dikosongkan, misal: QURBAN"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value.toUpperCase())}
          />
          <Select
            label="Kategori Modul *"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          >
            {MODULE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Textarea
            label="Deskripsi Singkat Modul"
            placeholder="Jelaskan manfaat dan ruang lingkup modul ini..."
            rows={3}
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
          />
        </form>
      </ModalDialog>

      {/* Modal Tinjau Permohonan Modul */}
      <ModalDialog
        open={Boolean(reviewTarget)}
        onClose={() => !isReviewing && setReviewTarget(null)}
        title={
          reviewTarget?.action === 'APPROVE'
            ? 'Setujui & Buat Modul Baru'
            : 'Tolak Permohonan Modul'
        }
        subtitle={
          reviewTarget
            ? `Pemohon: ${reviewTarget.req.mosque_name || 'Masjid Terdaftar'} (${reviewTarget.req.requested_by_name})`
            : undefined
        }
        size="md"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setReviewTarget(null)}
              disabled={isReviewing}
            >
              Batal
            </Button>
            <Button
              type="submit"
              form="review-module-request-form"
              variant={reviewTarget?.action === 'REJECT' ? 'danger' : 'primary'}
              isLoading={isReviewing}
            >
              {reviewTarget?.action === 'APPROVE'
                ? 'Buat & Aktifkan untuk Masjid'
                : 'Konfirmasi Penolakan'}
            </Button>
          </>
        }
      >
        <form id="review-module-request-form" onSubmit={handleSubmitReview} className="space-y-4">
          {reviewError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {reviewError}
            </div>
          )}

          {reviewTarget?.action === 'APPROVE' ? (
            <>
              <Input
                label="Nama Resmi Modul *"
                value={reviewModuleName}
                onChange={(e) => setReviewModuleName(e.target.value)}
                required
              />
              <Input
                label="Kode Modul *"
                value={reviewModuleCode}
                onChange={(e) => setReviewModuleCode(e.target.value.toUpperCase())}
              />
              <Select
                label="Kategori"
                value={reviewCategory}
                onChange={(e) => setReviewCategory(e.target.value)}
              >
                {MODULE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
              <Textarea
                label="Deskripsi Modul"
                rows={3}
                value={reviewDesc}
                onChange={(e) => setReviewDesc(e.target.value)}
              />
            </>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              <p className="font-bold text-[#172033]">Usulan: {reviewTarget?.req.module_name}</p>
              <p className="mt-1">{reviewTarget?.req.description}</p>
            </div>
          )}

          <Textarea
            label={
              reviewTarget?.action === 'REJECT'
                ? 'Alasan Penolakan (Wajib) *'
                : 'Catatan untuk Admin Masjid (Opsional)'
            }
            placeholder={
              reviewTarget?.action === 'REJECT'
                ? 'Tuliskan alasan atau alternatif fitur yang sudah tersedia...'
                : 'Contoh: Modul sudah dibuat dan langsung diaktifkan pada portal masjid Anda.'
            }
            rows={2}
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
            required={reviewTarget?.action === 'REJECT'}
          />
        </form>
      </ModalDialog>
    </div>
  );
};
