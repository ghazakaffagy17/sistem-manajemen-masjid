import React, { useState } from 'react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { inventoryApi } from '@/lib/api/inventory-api';
import type { InventoryReport } from '@/lib/types/inventory';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { formatDateID } from '@/utils/formatters';

interface DeleteInventoryDialogProps {
  isOpen: boolean;
  mosqueId: string;
  report: InventoryReport | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const DeleteDialog: React.FC<DeleteInventoryDialogProps> = ({
  isOpen,
  mosqueId,
  report,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!report) return;

    setIsDeleting(true);
    try {
      await inventoryApi.remove(mosqueId, report.id);
      pushToast('Laporan inventaris berhasil dihapus.', 'success');
      onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(extractErrorMessage(err, 'Gagal menghapus laporan inventaris.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ConfirmationDialog
      open={isOpen}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Hapus Laporan Inventaris?"
      message={`Laporan inventaris di "${report?.location ?? ''}" tanggal ${formatDateID(report?.inspection_date ?? '')} beserta seluruh daftar barangnya akan dihapus.`}
      confirmLabel="Ya, Hapus Laporan"
      cancelLabel="Batal"
      isLoading={isDeleting}
    />
  );
};
