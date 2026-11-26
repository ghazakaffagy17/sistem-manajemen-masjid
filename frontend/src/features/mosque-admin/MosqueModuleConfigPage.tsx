import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Switch } from '@/components/ui/Switch';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { mosqueService } from '@/services/endpoints/mosqueService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import type { MosqueModuleConfig } from '@/types';
import { formatDateTimeID } from '@/utils/formatters';

export const MosqueModuleConfigPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();

  const mosqueId =
    user?.role === 'ADMIN_MASJID'
      ? user.mosque_id || selectedMosqueId
      : selectedMosqueId;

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
      pushToast(extractErrorMessage(err, 'Gagal memperbarui status modul.'), 'error');
    },
  });

  const activeCount = configs.filter((c) => c.is_enabled).length;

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
      render: (item) => <StatusBadge label={item.category} tone="neutral" />,
    },
    {
      key: 'updated',
      header: 'Pembaruan Terakhir',
      render: (item) => (
        <span className="text-xs text-[#64748B]">
          {formatDateTimeID(item.updated_at)} • {item.updated_by}
        </span>
      ),
    },
    {
      key: 'toggle',
      header: 'Status Aktivasi',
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
            label={`Ubah status ${item.name}`}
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
              Konfigurasi Modul Masjid
            </h2>
            <p className="text-xs text-[#64748B]">
              Bebas aktifkan atau nonaktifkan fitur sesuai skala kebutuhan jamaah dan pengurus masjid Anda.
            </p>
          </div>
        </div>
        <StatusBadge label={`${activeCount} / ${configs.length} Modul Aktif`} tone="success" />
      </div>

      <DataTableWrapper
        caption="Konfigurasi Modul Masjid"
        data={configs}
        columns={columns}
        keyExtractor={(item) => item.module_id}
        isLoading={isLoading}
      />
    </div>
  );
};

