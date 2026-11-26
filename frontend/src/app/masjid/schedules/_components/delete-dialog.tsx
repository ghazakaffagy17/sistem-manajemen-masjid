import type React from 'react';
import { useState } from 'react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { schedulesApi } from '@/lib/api/schedules-api';
import type { PrayerSchedule } from '@/lib/types/schedules';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';

interface DeleteDialogProps {
  isOpen: boolean;
  target: PrayerSchedule | null;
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
      await schedulesApi.remove(mosqueId, target.id);
      pushToast('Jadwal berhasil dihapus.', 'success');
      await onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(extractErrorMessage(err, 'Gagal menghapus jadwal.'), 'error');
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
      title="Hapus Jadwal Petugas?"
      message={`Hapus jadwal ${target?.officer_type ?? ''} "${target?.officer_name ?? ''}"?`}
      confirmLabel="Ya, Hapus"
      cancelLabel="Batal"
      isLoading={isSubmitting}
    />
  );
};
