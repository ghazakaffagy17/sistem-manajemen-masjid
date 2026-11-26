import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { mosquesApi } from '@/lib/api/mosques-api';
import type { MosqueRegistrationRequest } from '@/lib/types/mosques';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';

interface ApproveRequestDialogProps {
  isOpen: boolean;
  request: MosqueRegistrationRequest | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ApproveRequestDialog: React.FC<ApproveRequestDialogProps> = ({
  isOpen,
  request,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);

  const mutation = useMutation({
    mutationFn: (requestId: string) => mosquesApi.approveRegistrationRequest(requestId),
    onSuccess: () => {
      pushToast(
        'Pendaftaran masjid disetujui! Entitas masjid dan akun Admin Takmir kini telah aktif.',
        'success',
      );
      onSuccess();
      onClose();
    },
    onError: (err: unknown) => {
      pushToast(extractErrorMessage(err, 'Gagal menyetujui pendaftaran masjid.'), 'error');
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
      title="Setujui Pendaftaran Masjid Ini?"
      message={`Menyetujui pendaftaran "${request?.mosque_name ?? ''}" akan membuat entitas masjid baru aktif di sistem dan mengaktifkan akun calon Admin Takmir (${request?.admin_email ?? ''}) agar dapat langsung login.`}
      confirmLabel="Ya, Setujui & Aktifkan"
      cancelLabel="Batal"
      variant="primary"
      isLoading={mutation.isPending}
    />
  );
};

