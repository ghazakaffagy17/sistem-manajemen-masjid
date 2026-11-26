import type React from 'react';
import { useEffect, useState } from 'react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { activitiesApi } from '@/lib/api/activities-api';
import {
  activityFormSchema,
  buildActivityPayload,
  type ActivityFormInput,
} from '@/lib/schemas/activities.schema';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import {
  ActivityFormFields,
  type ActivityFormErrors,
} from './form-fields';
import { createDefaultActivityFormValues } from './formatters';

interface CreateDialogProps {
  isOpen: boolean;
  mosqueId: string;
  categoryOptions: string[];
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

export const CreateDialog: React.FC<CreateDialogProps> = ({
  isOpen,
  mosqueId,
  categoryOptions,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [values, setValues] = useState<ActivityFormInput>(() =>
    createDefaultActivityFormValues(),
  );
  const [errors, setErrors] = useState<ActivityFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setValues(createDefaultActivityFormValues());
      setErrors({});
    }
  }, [isOpen]);

  const handleFieldChange = <K extends keyof ActivityFormInput>(
    field: K,
    value: ActivityFormInput[K],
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

    const parsed = activityFormSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: ActivityFormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ActivityFormInput | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      pushToast(
        'Judul, kategori kegiatan, tanggal, waktu, dan lokasi wajib diisi.',
        'error',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildActivityPayload(parsed.data);
      await activitiesApi.create(mosqueId, payload);
      pushToast('Kegiatan baru berhasil ditambahkan.', 'success');
      await onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(
        extractErrorMessage(err, 'Gagal menyimpan kegiatan.'),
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
      title="Tambah Kegiatan Baru"
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            type="submit"
            form="create-activity-form"
            isLoading={isSubmitting}
          >
            Simpan Kegiatan
          </Button>
        </>
      }
    >
      <form
        id="create-activity-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <ActivityFormFields
          values={values}
          errors={errors}
          categoryOptions={categoryOptions}
          onChange={handleFieldChange}
        />
      </form>
    </ModalDialog>
  );
};
