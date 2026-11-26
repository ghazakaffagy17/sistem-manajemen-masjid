import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { mosquesApi } from '@/lib/api/mosques-api';
import type { Mosque } from '@/lib/types/mosques';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';

interface DeleteDialogProps {
  isOpen: boolean;
  mosque: Mosque | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const DeleteDialog: React.FC<DeleteDialogProps> = ({
  isOpen,
  mosque,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);

  const mutation = useMutation({
    mutationFn: (mosqueId: string) => mosquesApi.remove(mosqueId),
    onSuccess: () => {
      pushToast('Entitas masjid berhasil dinonaktifkan/dihapus.', 'success');
      onSuccess();
      onClose();
    },
    onError: (err: unknown) => {
      pushToast(extractErrorMessage(err, 'Gagal menghapus entitas masjid.'), 'error');
    },
  });

  return (
    <ConfirmationDialog
      open={isOpen}
      onClose={onClose}
      onConfirm={() => {
        if (mosque) {
          mutation.mutate(mosque.id);
        }
      }}
      title="Hapus Entitas Masjid?"
      message={`Menghapus "${mosque?.name ?? ''}" akan menonaktifkan masjid beserta akun pengelola dan data terkait secara permanen dari tampilan aktif.`}
      confirmLabel="Ya, Hapus Masjid"
      cancelLabel="Batal"
      isLoading={mutation.isPending}
    />
  );
};

