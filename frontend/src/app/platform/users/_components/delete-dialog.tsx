import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { usersApi } from '@/lib/api/users-api';
import type { User } from '@/lib/types/users';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';

interface DeleteDialogProps {
  isOpen: boolean;
  user: User | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const DeleteDialog: React.FC<DeleteDialogProps> = ({
  isOpen,
  user,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);

  const mutation = useMutation({
    mutationFn: (userId: string) => usersApi.remove(userId),
    onSuccess: () => {
      pushToast('Pengguna berhasil dihapus dari sistem.', 'success');
      onSuccess();
      onClose();
    },
    onError: (err: unknown) => {
      pushToast(extractErrorMessage(err, 'Gagal menghapus pengguna.'), 'error');
    },
  });

  return (
    <ConfirmationDialog
      open={isOpen}
      onClose={onClose}
      onConfirm={() => {
        if (user) {
          mutation.mutate(user.id);
        }
      }}
      title="Hapus Pengguna?"
      message={`Pengguna "${user?.name ?? ''}" akan dinonaktifkan tanpa menghapus data entitas masjidnya.`}
      confirmLabel="Ya, Hapus"
      cancelLabel="Batal"
      isLoading={mutation.isPending}
    />
  );
};

