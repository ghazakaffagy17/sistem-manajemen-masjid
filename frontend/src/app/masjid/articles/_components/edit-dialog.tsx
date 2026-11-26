import React, { useEffect, useState } from 'react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { articlesApi } from '@/lib/api/articles-api';
import {
  articleFormSchema,
  CUSTOM_ARTICLE_CATEGORY_VALUE,
  toArticlePayload,
  type ArticleFormSchemaValues,
} from '@/lib/schemas/articles.schema';
import type { MosqueArticle } from '@/lib/types/articles';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { ARTICLE_CATEGORIES } from '@/utils/formatters';
import { isPredefinedArticleCategory } from './formatters';
import { FormFields, type ArticleFormFieldErrors } from './form-fields';

interface EditArticleDialogProps {
  isOpen: boolean;
  mosqueId: string;
  article: MosqueArticle | null;
  defaultAuthorName: string;
  onClose: () => void;
  onSuccess: () => void;
}

function mapArticleToFormValues(
  article: MosqueArticle | null,
  defaultAuthorName: string,
): ArticleFormSchemaValues {
  if (!article) {
    return {
      title: '',
      category: ARTICLE_CATEGORIES[0],
      is_custom_category: false,
      custom_category: '',
      author_name: defaultAuthorName,
      content: '',
      image_url: null,
      is_published: true,
    };
  }

  const predefined = isPredefinedArticleCategory(article.category);
  return {
    title: article.title,
    category: predefined ? article.category : CUSTOM_ARTICLE_CATEGORY_VALUE,
    is_custom_category: !predefined,
    custom_category: predefined ? '' : article.category,
    author_name: article.author_name,
    content: article.content,
    image_url: article.image_url ?? null,
    is_published: article.is_published,
  };
}

export const EditDialog: React.FC<EditArticleDialogProps> = ({
  isOpen,
  mosqueId,
  article,
  defaultAuthorName,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [values, setValues] = useState<ArticleFormSchemaValues>(() =>
    mapArticleToFormValues(article, defaultAuthorName),
  );
  const [errors, setErrors] = useState<ArticleFormFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPhotoProcessing, setIsPhotoProcessing] = useState(false);
  const [formSession, setFormSession] = useState(0);

  useEffect(() => {
    if (isOpen && article) {
      setValues(mapArticleToFormValues(article, defaultAuthorName));
      setErrors({});
      setIsPhotoProcessing(false);
      setFormSession((s) => s + 1);
    }
  }, [isOpen, article, defaultAuthorName]);

  const handleFieldChange = <K extends keyof ArticleFormSchemaValues>(
    field: K,
    value: ArticleFormSchemaValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!article) return;

    const parsed = articleFormSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: ArticleFormFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          key === 'title' ||
          key === 'category' ||
          key === 'custom_category' ||
          key === 'author_name' ||
          key === 'content'
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      pushToast(parsed.error.issues[0]?.message ?? 'Periksa kembali isian formulir.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = toArticlePayload(parsed.data, defaultAuthorName);
      await articlesApi.update(mosqueId, article.id, payload);
      pushToast('Artikel berita & dakwah berhasil diperbarui.', 'success');
      onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(extractErrorMessage(err, 'Gagal memperbarui artikel.'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title="Edit Berita & Dakwah"
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            type="submit"
            form="edit-article-form"
            isLoading={isSubmitting}
            disabled={isSubmitting || isPhotoProcessing}
          >
            {values.is_published ? 'Terbitkan Artikel' : 'Simpan sebagai Draf'}
          </Button>
        </>
      }
    >
      <form id="edit-article-form" onSubmit={handleSubmit} noValidate>
        <FormFields
          values={values}
          errors={errors}
          onChange={handleFieldChange}
          onPhotoValidationError={(message) => pushToast(message, 'error')}
          onPhotoProcessingChange={setIsPhotoProcessing}
          resetKey={formSession}
        />
      </form>
    </ModalDialog>
  );
};
