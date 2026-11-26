import React from 'react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import type { MosqueArticle } from '@/lib/types/platform-articles';

interface DetailDialogProps {
  isOpen: boolean;
  article: MosqueArticle | null;
  onClose: () => void;
}

export const DetailDialog: React.FC<DetailDialogProps> = ({
  isOpen,
  article,
  onClose,
}) => {
  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title={article?.title ?? 'Detail Artikel'}
      subtitle={
        article
          ? `${article.mosque_name ?? '-'} • ${article.category} • ${article.author_name}`
          : undefined
      }
      size="lg"
      footer={<Button onClick={onClose}>Tutup</Button>}
    >
      {article && (
        <div className="space-y-4">
          {article.image_url && (
            <img
              src={article.image_url}
              alt={article.title}
              className="max-h-80 w-full rounded-xl border border-slate-200 object-cover"
            />
          )}
          <div className="whitespace-pre-line text-sm leading-relaxed text-[#172033]">
            {article.content}
          </div>
        </div>
      )}
    </ModalDialog>
  );
};

