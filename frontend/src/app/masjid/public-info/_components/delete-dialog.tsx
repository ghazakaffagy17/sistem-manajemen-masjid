import type React from 'react';
import { useState } from 'react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { publicInfoApi } from '@/lib/api/public-info-api';
import type { Announcement } from '@/lib/types/public-info';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';

interface DeleteDialogProps {
  isOpen: boolean;
  target: Announcement | null;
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
      await publicInfoApi.remove(mosqueId, target.id);
      pushToast('Pengumuman berhasil dihapus.', 'success');
      await onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(
        extractErrorMessage(err, 'Gagal menghapus pengumuman.'),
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
      title="Hapus Pengumuman?"
      message={`Pengumuman "${target?.title ?? ''}" akan dihapus dari portal jamaah dan tamu.`}
      confirmLabel="Ya, Hapus"
      cancelLabel="Batal"
      isLoading={isSubmitting}
    />
  );
};
