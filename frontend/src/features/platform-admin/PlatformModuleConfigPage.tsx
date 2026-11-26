import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, SlidersHorizontal } from 'lucide-react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Switch } from '@/components/ui/Switch';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { mosqueService } from '@/services/endpoints/mosqueService';
import { useAppStore } from '@/stores/useAppStore';
import type { MosqueModuleConfig } from '@/types';
import { formatDateTimeID } from '@/utils/formatters';

export const PlatformModuleConfigPage: React.FC = () => {
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const setSelectedMosqueId = useAppStore((s) => s.setSelectedMosqueId);
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();

  const { data: mosques = [] } = useQuery({
    queryKey: ['mosques', 'ADMIN_PLATFORM'],
    queryFn: () => mosqueService.list(),
  });

  const activeMosque = mosques.find((m) => m.id === selectedMosqueId) ?? mosques[0];
  const mosqueId = activeMosque?.id ?? selectedMosqueId;

  const { data: configs = [], isLoading } = useQuery({
    queryKey: ['mosque-modules', mosqueId],
    queryFn: () => mosqueService.getModules(mosqueId),
    enabled: Boolean(mosqueId),
    refetchInterval: 10_000,
  });

  const toggleMutation = useMutation({
    mutationFn: ({ moduleId, is_enabled }: { moduleId: string; is_enabled: boolean }) =>
      mosqueService.toggleModule(mosqueId, moduleId, is_enabled),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['mosque-modules', mosqueId] });
      queryClient.invalidateQueries({ queryKey: ['public-articles'] });
      pushToast(
        `Modul berhasil ${variables.is_enabled ? 'diaktifkan' : 'dinonaktifkan'}.`,
        'success',
      );
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal mengubah status modul.'), 'error');
    },
  });

  const enabledCount = configs.filter((c) => c.is_enabled).length;

  const columns: DataTableColumn<MosqueModuleConfig>[] = [
    {
      key: 'module',
      header: 'Nama Modul',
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
      render: (item) => <StatusBadge label={item.category} tone="neutral" />,
    },
    {
      key: 'core',
      header: 'Sifat',
      render: (item) => (
        <StatusBadge
          label={item.is_system_core ? 'Core Sistem' : 'Opsional'}
          tone={item.is_system_core ? 'info' : 'neutral'}
        />
      ),
    },
    {
      key: 'updated',
      header: 'Terakhir Diubah',
      render: (item) => (
        <div className="text-xs text-[#64748B]">
          <div>{formatDateTimeID(item.updated_at)}</div>
          <div>oleh {item.updated_by}</div>
        </div>
      ),
    },
    {
      key: 'toggle',
      header: 'Status Aktif',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (item) => (
        <div className="inline-flex items-center justify-end gap-3">
          <StatusBadge
            label={item.is_enabled ? 'Aktif' : 'Nonaktif'}
            tone={item.is_enabled ? 'success' : 'danger'}
          />
          <Switch
            checked={item.is_enabled}
            disabled={toggleMutation.isPending}
            onChange={(next) =>
              toggleMutation.mutate({ moduleId: item.module_id, is_enabled: next })
            }
            label={`Aktifkan modul ${item.name}`}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="w-full space-y-5">
      <div className="flex w-full flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0F6B48]">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#172033]">
              Konfigurasi Modul Lintas Masjid
            </h2>
            <p className="text-xs text-[#64748B]">
              Aktifkan atau nonaktifkan fitur secara fleksibel untuk masing-masing entitas masjid.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            <Building2 className="h-4 w-4 text-[#0F6B48]" />
            <select
              value={mosqueId}
              onChange={(e) => setSelectedMosqueId(e.target.value)}
              aria-label="Pilih masjid untuk konfigurasi modul"
              className="bg-transparent text-xs font-bold text-[#172033] focus:outline-none"
            >
              {mosques.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <StatusBadge label={`${enabledCount} / ${configs.length} Modul Aktif`} tone="success" />
        </div>
      </div>

      <DataTableWrapper
        caption="Konfigurasi Modul per Masjid"
        data={configs}
        columns={columns}
        keyExtractor={(item) => item.module_id}
        isLoading={isLoading}
      />
    </div>
  );
};

