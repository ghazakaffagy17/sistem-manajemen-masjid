import React, { useState } from 'react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { zakatApi } from '@/lib/api/zakat-api';
import type { ZakatRecord } from '@/lib/types/zakat';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';

interface DeleteZakatDialogProps {
  target: ZakatRecord | null;
  mosqueId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const DeleteDialog: React.FC<DeleteZakatDialogProps> = ({
  target,
  mosqueId,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!target) return;
    setIsDeleting(true);
    try {
      await zakatApi.remove(mosqueId, target.id);
      pushToast('Transaksi zakat berhasil dihapus.', 'success');
      onClose();
      onSuccess();
    } catch (error) {
      pushToast(`Gagal menghapus transaksi zakat: ${extractErrorMessage(error)}`, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ConfirmationDialog
      open={Boolean(target)}
      onClose={() => !isDeleting && onClose()}
      onConfirm={handleConfirm}
      title="Hapus Transaksi Zakat?"
      message={
        target
          ? `Data transaksi zakat atas nama "${target.person_name}" akan dihapus permanen dari pembukuan UPZ.`
          : ''
      }
      confirmLabel="Ya, Hapus Data"
      variant="danger"
      isLoading={isDeleting}
    />
  );
};
