import React from 'react';
import { Share2 } from 'lucide-react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import type { MosqueArticle } from '@/lib/types/articles';
import { formatDateTimeID } from '@/utils/formatters';

interface DetailArticleDialogProps {
  isOpen: boolean;
  article: MosqueArticle | null;
  onClose: () => void;
  onShare?: (article: MosqueArticle) => void;
}

export const DetailDialog: React.FC<DetailArticleDialogProps> = ({
  isOpen,
  article,
  onClose,
  onShare,
}) => {
  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title={article?.title ?? 'Pratinjau Artikel'}
      subtitle={
        article
          ? `${article.category} • ${article.author_name} • ${formatDateTimeID(article.created_at)}`
          : undefined
      }
      size="lg"
      footer={
        <>
          {article?.is_published && onShare && (
            <Button variant="secondary" onClick={() => onShare(article)}>
              <Share2 className="h-4 w-4" /> Bagikan Artikel
            </Button>
          )}
          <Button onClick={onClose}>Tutup</Button>
        </>
      }
    >
      {article && (
        <div className="space-y-4">
          {article.image_url && (
            <img
              src={article.image_url}
              alt={article.title}
              className="max-h-72 w-full rounded-xl border border-slate-200 object-cover"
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
