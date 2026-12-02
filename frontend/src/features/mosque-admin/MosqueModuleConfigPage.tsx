import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Clock, MessageSquarePlus, SlidersHorizontal } from 'lucide-react';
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
import { useAuthStore } from '@/stores/useAuthStore';
import type { MosqueModuleConfig } from '@/types';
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

export const MosqueModuleConfigPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const mosqueId = user?.mosque_id || selectedMosqueId || '';
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();

  const [modules, setModules] = useState<MosqueModuleConfig[]>([]);
  const [requests, setRequests] = useState<MosqueModuleRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [moduleName, setModuleName] = useState('');
  const [category, setCategory] = useState(MODULE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  const loadModules = useCallback(async () => {
    if (!mosqueId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await mosqueService.getModules(mosqueId);
      setModules(data);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, [mosqueId]);

  const loadRequests = useCallback(async () => {
    setIsLoadingRequests(true);
    try {
      const res = await moduleService.listRequests();
      setRequests(res.items);
    } catch (error) {
      pushToast(`Gagal memuat riwayat permohonan modul: ${extractErrorMessage(error)}`, 'error');
    } finally {
      setIsLoadingRequests(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void loadModules();
    void loadRequests();
  }, [loadModules, loadRequests]);

  const handleToggle = async (item: MosqueModuleConfig, nextEnabled: boolean) => {
    setTogglingId(item.module_id);
    try {
      await mosqueService.toggleModule(mosqueId, item.module_id, nextEnabled);
      setModules((prev) =>
        prev.map((m) =>
          m.module_id === item.module_id
            ? {
                ...m,
                is_enabled: nextEnabled,
                updated_by: user?.name || 'Admin Masjid',
                updated_at: new Date().toISOString(),
              }
            : m,
        ),
      );
      void queryClient.invalidateQueries({ queryKey: ['mosque-modules', mosqueId] });
      pushToast(
        `Modul ${item.name} ${nextEnabled ? 'diaktifkan' : 'dinonaktifkan'}.`,
        'success',
      );
    } catch (error) {
      pushToast(`Gagal mengubah status modul: ${extractErrorMessage(error)}`, 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleOpenRequestModal = () => {
    setModuleName('');
    setCategory(MODULE_CATEGORIES[0]);
    setDescription('');
    setFormError(null);
    setIsRequestOpen(true);
  };

  const handleSubmitRequest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = moduleName.trim();
    const trimmedDesc = description.trim();
    if (trimmedName.length < 3) {
      setFormError('Nama usulan modul wajib diisi minimal 3 karakter.');
      return;
    }
    if (trimmedDesc.length < 10) {
      setFormError('Jelaskan kebutuhan modul secara tertulis minimal 10 karakter.');
      return;
    }

    setIsSubmittingRequest(true);
    setFormError(null);
    try {
      await moduleService.createRequest({
        module_name: trimmedName,
        category,
        description: trimmedDesc,
        mosque_id: mosqueId,
      });
      pushToast(
        'Permohonan tambahan modul berhasil dikirim ke Admin Platform.',
        'success',
      );
      setIsRequestOpen(false);
      await loadRequests();
      window.dispatchEvent(new CustomEvent('imaruna:module-requests-changed'));
    } catch (error) {
      setFormError(extractErrorMessage(error));
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const activeCount = useMemo(() => modules.filter((m) => m.is_enabled).length, [modules]);

  const columns: DataTableColumn<MosqueModuleConfig>[] = [
    {
      key: 'name',
      header: 'Modul Operasional',
      render: (item) => (
        <div>
          <div className="font-bold text-[#172033]">{item.name}</div>
          <div className="text-xs text-[#64748B]">{item.description}</div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Kategori',
      render: (item) => <StatusBadge label={item.category || 'Operasional'} tone="neutral" />,
    },
    {
      key: 'updated',
      header: 'Pembaruan Terakhir',
      render: (item) => (
        <span className="text-xs text-[#64748B]">
          {formatDateID(item.updated_at)} • {item.updated_by || 'Sistem'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status Aktivasi',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (item) => (
        <div className="flex items-center justify-end gap-3">
          <StatusBadge
            label={item.is_enabled ? 'Aktif' : 'Nonaktif'}
            tone={item.is_enabled ? 'success' : 'danger'}
          />
          <Switch
            checked={item.is_enabled}
            disabled={togglingId === item.module_id}
            onChange={(val) => handleToggle(item, val)}
            label={`Aktifkan modul ${item.name}`}
          />
        </div>
      ),
    },
  ];

  const requestColumns: DataTableColumn<MosqueModuleRequest>[] = [
    {
      key: 'module_name',
      header: 'Usulan Modul & Kebutuhan Tertulis',
      render: (req) => (
        <div className="space-y-1">
          <div className="font-bold text-[#172033]">{req.module_name}</div>
          <p className="text-xs leading-relaxed text-[#64748B]">{req.description}</p>
          {req.admin_note && (
            <p className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
              <span className="font-semibold">Catatan Admin Platform:</span> {req.admin_note}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Kategori',
      render: (req) => <StatusBadge label={req.category} tone="info" />,
    },
    {
      key: 'created_at',
      header: 'Tanggal Pengajuan',
      render: (req) => (
        <span className="text-xs text-[#64748B]">{formatDateID(req.created_at)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status Peninjauan',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (req) => (
        <StatusBadge
          label={getRequestStatusLabel(req.status)}
          tone={getRequestStatusTone(req.status)}
        />
      ),
    },
  ];

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#172033]">Konfigurasi Modul Masjid</h2>
            <p className="text-xs text-[#64748B]">
              Aktifkan fitur sesuai kebutuhan masjid, atau ajukan tambahan modul baru ke Admin Platform.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge label={`${activeCount} / ${modules.length} Modul Aktif`} tone="success" />
          <Button type="button" variant="primary" onClick={handleOpenRequestModal}>
            <MessageSquarePlus className="h-4 w-4" />
            Ajukan Tambahan Modul
          </Button>
        </div>
      </div>

      <DataTableWrapper
        data={modules}
        columns={columns}
        keyExtractor={(m) => m.module_id}
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={loadModules}
      />

      {/* Riwayat Pengajuan Tambahan Modul */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 text-[#0B5137]" />
            <div>
              <h3 className="text-sm font-extrabold text-[#172033]">
                Riwayat Permohonan Tambahan Modul
              </h3>
              <p className="text-xs text-[#64748B]">
                Pantau status pengajuan fitur/modul khusus yang telah dikirimkan ke Admin Platform.
              </p>
            </div>
          </div>
          <StatusBadge
            label={`${requests.length} Permohonan`}
            tone={requests.some((r) => r.status === 'PENDING') ? 'warning' : 'neutral'}
          />
        </div>

        <DataTableWrapper
          data={requests}
          columns={requestColumns}
          keyExtractor={(r) => r.id}
          isLoading={isLoadingRequests}
          emptyTitle="Belum ada permohonan tambahan modul"
          emptyDescription="Jika masjid membutuhkan fitur khusus yang belum tersedia, klik tombol Ajukan Tambahan Modul di atas."
        />
      </div>

      <ModalDialog
        open={isRequestOpen}
        onClose={() => !isSubmittingRequest && setIsRequestOpen(false)}
        title="Ajukan Tambahan Modul Baru"
        subtitle="Sampaikan kebutuhan fitur/modul masjid secara tertulis untuk ditinjau dan dibuatkan oleh Admin Platform."
        size="md"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsRequestOpen(false)}
              disabled={isSubmittingRequest}
            >
              Batal
            </Button>
            <Button
              type="submit"
              form="request-module-form"
              variant="primary"
              isLoading={isSubmittingRequest}
            >
              Kirim Permohonan Modul
            </Button>
          </>
        }
      >
        <form id="request-module-form" onSubmit={handleSubmitRequest} className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {formError}
            </div>
          )}

          <Input
            label="Nama Usulan Modul *"
            placeholder="Contoh: Manajemen Kurban Idul Adha / Layanan Ambulans Masjid"
            value={moduleName}
            onChange={(e) => setModuleName(e.target.value)}
            required
          />

          <Select
            label="Kategori Modul *"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {MODULE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>

          <Textarea
            label="Penjelasan Kebutuhan Modul Secara Tertulis *"
            placeholder="Jelaskan alur kerja, data yang perlu dicatat, dan tujuan modul tersebut bagi takmir maupun jamaah..."
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </form>
      </ModalDialog>
    </div>
  );
};
