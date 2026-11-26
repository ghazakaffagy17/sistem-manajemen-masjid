import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { usersApi } from '@/lib/api/users-api';
import type { MosqueAccessRequest } from '@/lib/types/users';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';

interface ApproveAccessDialogProps {
  isOpen: boolean;
  request: MosqueAccessRequest | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ApproveAccessDialog: React.FC<ApproveAccessDialogProps> = ({
  isOpen,
  request,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);

  const mutation = useMutation({
    mutationFn: (requestId: string) => usersApi.approveAccessRequest(requestId),
    onSuccess: () => {
      pushToast(
        'Permohonan akses disetujui! Pemohon sekarang dapat langsung masuk sebagai Admin Masjid.',
        'success',
      );
      onSuccess();
      onClose();
    },
    onError: (err: unknown) => {
      pushToast(extractErrorMessage(err, 'Gagal menyetujui permohonan akses.'), 'error');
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
      title="Setujui Permohonan Akses?"
      message={`Pemohon "${request?.applicant_name ?? ''}" (${request?.applicant_email ?? ''}) akan diaktifkan sebagai Admin Masjid untuk ${request?.mosque_name ?? ''} dan dapat langsung login.`}
      confirmLabel="Ya, Setujui & Aktifkan"
      cancelLabel="Batal"
      variant="primary"
      isLoading={mutation.isPending}
    />
  );
};

