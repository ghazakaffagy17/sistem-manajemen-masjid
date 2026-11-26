import React, { useEffect, useState } from 'react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { articlesApi } from '@/lib/api/articles-api';
import {
  articleFormSchema,
  toArticlePayload,
  type ArticleFormSchemaValues,
} from '@/lib/schemas/articles.schema';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { ARTICLE_CATEGORIES } from '@/utils/formatters';
import { FormFields, type ArticleFormFieldErrors } from './form-fields';

interface CreateArticleDialogProps {
  isOpen: boolean;
  mosqueId: string;
  defaultAuthorName: string;
  onClose: () => void;
  onSuccess: () => void;
}

function createInitialValues(defaultAuthorName: string): ArticleFormSchemaValues {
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

export const CreateDialog: React.FC<CreateArticleDialogProps> = ({
  isOpen,
  mosqueId,
  defaultAuthorName,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [values, setValues] = useState<ArticleFormSchemaValues>(() =>
    createInitialValues(defaultAuthorName),
  );
  const [errors, setErrors] = useState<ArticleFormFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPhotoProcessing, setIsPhotoProcessing] = useState(false);
  const [formSession, setFormSession] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setValues(createInitialValues(defaultAuthorName));
      setErrors({});
      setIsPhotoProcessing(false);
      setFormSession((s) => s + 1);
    }
  }, [isOpen, defaultAuthorName]);

  const handleFieldChange = <K extends keyof ArticleFormSchemaValues>(
    field: K,
    value: ArticleFormSchemaValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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
      await articlesApi.create(mosqueId, payload);
      pushToast('Berita / nasihat baru berhasil diterbitkan.', 'success');
      onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(extractErrorMessage(err, 'Gagal menyimpan artikel.'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title="Tulis Berita, Nasihat, atau Ceramah Baru"
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            type="submit"
            form="create-article-form"
            isLoading={isSubmitting}
            disabled={isSubmitting || isPhotoProcessing}
          >
            {values.is_published ? 'Terbitkan Artikel' : 'Simpan sebagai Draf'}
          </Button>
        </>
      }
    >
      <form id="create-article-form" onSubmit={handleSubmit} noValidate>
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
