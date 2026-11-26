import React, { useState } from 'react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { articlesApi } from '@/lib/api/articles-api';
import type { MosqueArticle } from '@/lib/types/articles';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';

interface DeleteArticleDialogProps {
  isOpen: boolean;
  mosqueId: string;
  article: MosqueArticle | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const DeleteDialog: React.FC<DeleteArticleDialogProps> = ({
  isOpen,
  mosqueId,
  article,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!article) return;

    setIsDeleting(true);
    try {
      await articlesApi.remove(mosqueId, article.id);
      pushToast('Artikel berhasil dihapus.', 'success');
      onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(extractErrorMessage(err, 'Gagal menghapus artikel.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ConfirmationDialog
      open={isOpen}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Hapus Artikel?"
      message={`Artikel "${article?.title ?? ''}" akan dihapus dari portal jamaah dan rekap platform.`}
      confirmLabel="Ya, Hapus"
      cancelLabel="Batal"
      isLoading={isDeleting}
    />
  );
};
