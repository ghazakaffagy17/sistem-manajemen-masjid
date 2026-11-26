import type React from 'react';
import { useEffect, useState } from 'react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { publicInfoApi } from '@/lib/api/public-info-api';
import {
  buildAnnouncementPayload,
  publicInfoFormSchema,
  type PublicInfoFormInput,
} from '@/lib/schemas/public-info.schema';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import {
  PublicInfoFormFields,
  type PublicInfoFormErrors,
} from './form-fields';
import { createDefaultPublicInfoFormValues } from './formatters';

interface CreateDialogProps {
  isOpen: boolean;
  mosqueId: string;
  defaultAuthor: string;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

export const CreateDialog: React.FC<CreateDialogProps> = ({
  isOpen,
  mosqueId,
  defaultAuthor,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [values, setValues] = useState<PublicInfoFormInput>(() =>
    createDefaultPublicInfoFormValues(defaultAuthor),
  );
  const [errors, setErrors] = useState<PublicInfoFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setValues(createDefaultPublicInfoFormValues(defaultAuthor));
      setErrors({});
    }
  }, [isOpen, defaultAuthor]);

  const handleFieldChange = <K extends keyof PublicInfoFormInput>(
    field: K,
    value: PublicInfoFormInput[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || !mosqueId) return;

    const parsed = publicInfoFormSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: PublicInfoFormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof PublicInfoFormInput | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      const firstMessage =
        nextErrors.customCategory ||
        'Judul dan isi pengumuman wajib diisi.';
      pushToast(firstMessage, 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildAnnouncementPayload(parsed.data);
      await publicInfoApi.create(mosqueId, payload);
      pushToast('Pengumuman baru berhasil diterbitkan.', 'success');
      await onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(
        extractErrorMessage(err, 'Gagal menyimpan pengumuman.'),
        'error',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title="Buat Pengumuman Baru"
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            type="submit"
            form="create-announcement-form"
            isLoading={isSubmitting}
          >
            Simpan &amp; Publikasikan
          </Button>
        </>
      }
    >
      <form
        id="create-announcement-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <PublicInfoFormFields
          values={values}
          errors={errors}
          onChange={handleFieldChange}
        />
      </form>
    </ModalDialog>
  );
};
