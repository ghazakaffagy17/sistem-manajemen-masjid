import type React from 'react';
import { useState } from 'react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { activitiesApi } from '@/lib/api/activities-api';
import type { Activity } from '@/lib/types/activities';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';

interface DeleteDialogProps {
  isOpen: boolean;
  target: Activity | null;
  mosqueId: string;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

export const DeleteDialog: React.FC<DeleteDialogProps> = ({
  isOpen,
  target,
  mosqueId,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (!target || !mosqueId || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await activitiesApi.remove(mosqueId, target.id);
      pushToast('Kegiatan berhasil dihapus.', 'success');
      await onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(
        extractErrorMessage(err, 'Gagal menghapus kegiatan.'),
        'error',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ConfirmationDialog
      open={isOpen}
      onClose={onClose}
      onConfirm={() => {
        void handleConfirm();
      }}
      title="Hapus Kegiatan?"
      message={`Kegiatan "${target?.title ?? ''}" akan dihapus dari agenda masjid.`}
      confirmLabel="Ya, Hapus"
      cancelLabel="Batal"
      isLoading={isSubmitting}
    />
  );
};
