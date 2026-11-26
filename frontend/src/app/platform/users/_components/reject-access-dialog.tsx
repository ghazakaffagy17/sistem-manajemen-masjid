import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { usersApi } from '@/lib/api/users-api';
import type { MosqueAccessRequest } from '@/lib/types/users';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';

interface RejectAccessDialogProps {
  isOpen: boolean;
  request: MosqueAccessRequest | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const RejectAccessDialog: React.FC<RejectAccessDialogProps> = ({
  isOpen,
  request,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);

  const mutation = useMutation({
    mutationFn: (requestId: string) => usersApi.rejectAccessRequest(requestId),
    onSuccess: () => {
      pushToast('Permohonan akses telah ditolak.', 'info');
      onSuccess();
      onClose();
    },
    onError: (err: unknown) => {
      pushToast(extractErrorMessage(err, 'Gagal menolak permohonan akses.'), 'error');
    },
  });

  return (
    <ConfirmationDialog
      open={isOpen}
      onClose={onClose}
      onConfirm={() => {
        if (request) {
          mutation.mutate(request.id);
        }
      }}
      title="Tolak Permohonan Akses?"
      message={`Permohonan akses dari "${request?.applicant_name ?? ''}" untuk ${request?.mosque_name ?? ''} akan ditolak.`}
      confirmLabel="Ya, Tolak"
      cancelLabel="Batal"
      variant="danger"
      isLoading={mutation.isPending}
    />
  );
};

