import type React from 'react';
import { useState } from 'react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { activitiesApi } from '@/lib/api/activities-api';
import type { Activity } from '@/lib/types/activities';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { toInputDateValue } from '@/utils/formatters';

interface CancelDialogProps {
  isOpen: boolean;
  target: Activity | null;
  mosqueId: string;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

export const CancelDialog: React.FC<CancelDialogProps> = ({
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
      const updated = await activitiesApi.update(mosqueId, target.id, {
        title: target.title,
        category: target.category,
        date: toInputDateValue(target.date),
        time: target.time,
        location: target.location,
        speaker: target.speaker || '-',
        target_audience: target.target_audience || 'Umum',
        status: 'dibatalkan',
        is_public: target.is_public,
        auto_announce: target.auto_announce !== false,
        description: target.description || '',
      });
      pushToast(`Kegiatan "${updated.title}" telah dibatalkan.`, 'info');
      await onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(
        extractErrorMessage(err, 'Gagal mengubah status kegiatan.'),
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
      title="Batalkan Kegiatan?"
      message={`Kegiatan "${target?.title ?? ''}" akan dipindahkan ke kategori Dibatalkan dan dapat dipulihkan kembali kapan saja.`}
      confirmLabel="Ya, Batalkan"
      cancelLabel="Kembali"
      isLoading={isSubmitting}
    />
  );
};
