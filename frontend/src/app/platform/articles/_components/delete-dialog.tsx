import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { platformArticlesApi } from '@/lib/api/platform-articles-api';
import { deletePlatformArticleSchema } from '@/lib/schemas/platform-articles.schema';
import type { MosqueArticle } from '@/lib/types/platform-articles';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';

interface DeleteDialogProps {
  isOpen: boolean;
  article: MosqueArticle | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const DeleteDialog: React.FC<DeleteDialogProps> = ({
  isOpen,
  article,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);

  const mutation = useMutation({
    mutationFn: (articleId: string) => platformArticlesApi.removeAsPlatform(articleId),
    onSuccess: () => {
      pushToast('Artikel berhasil dihapus dari rekap platform.', 'success');
      onSuccess();
      onClose();
    },
    onError: (err: unknown) => {
      pushToast(extractErrorMessage(err, 'Gagal menghapus artikel.'), 'error');
    },
  });

  const handleConfirm = () => {
    if (!article) return;
    const parsed = deletePlatformArticleSchema.safeParse({ articleId: article.id });
    if (!parsed.success) {
      pushToast(parsed.error.issues[0]?.message ?? 'Artikel tidak valid.', 'error');
      return;
    }
    mutation.mutate(parsed.data.articleId);
  };

  return (
    <ConfirmationDialog
      open={isOpen}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Hapus Artikel?"
      message={`Artikel "${article?.title ?? ''}" dari ${article?.mosque_name ?? 'masjid'} akan dihapus.`}
      confirmLabel="Ya, Hapus"
      cancelLabel="Batal"
      isLoading={mutation.isPending}
    />
  );
};

