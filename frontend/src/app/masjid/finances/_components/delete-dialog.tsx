import React, { useState } from 'react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { financesApi } from '@/lib/api/finances-api';
import type { FinanceRecord } from '@/lib/types/finances';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { formatCurrencyIDR } from '@/utils/formatters';

interface DeleteFinanceDialogProps {
  isOpen: boolean;
  mosqueId: string;
  record: FinanceRecord | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const DeleteDialog: React.FC<DeleteFinanceDialogProps> = ({
  isOpen,
  mosqueId,
  record,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!record) return;

    setIsDeleting(true);
    try {
      await financesApi.remove(mosqueId, record.id);
      pushToast('Catatan transaksi kas berhasil dihapus.', 'success');
      onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(extractErrorMessage(err, 'Gagal menghapus transaksi kas.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ConfirmationDialog
      open={isOpen}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Hapus Transaksi Keuangan?"
      message={`Catatan transaksi "${record?.category ?? ''}" senilai ${formatCurrencyIDR(record?.amount ?? 0)} akan dihapus dari buku kas.`}
      confirmLabel="Ya, Hapus"
      cancelLabel="Batal"
      isLoading={isDeleting}
    />
  );
};
