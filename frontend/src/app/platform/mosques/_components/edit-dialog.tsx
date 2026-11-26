import React, { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { mosquesApi } from '@/lib/api/mosques-api';
import { mosqueFormSchema } from '@/lib/schemas/mosques.schema';
import type { Mosque, MosqueFormValues } from '@/lib/types/mosques';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import {
  EMPTY_MOSQUE_FORM_VALUES,
  mosqueToFormValues,
} from '@/app/platform/mosques/_components/formatters';
import { MosqueFormFields } from '@/app/platform/mosques/_components/form-fields';

interface EditDialogProps {
  isOpen: boolean;
  mosque: Mosque | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const EditDialog: React.FC<EditDialogProps> = ({
  isOpen,
  mosque,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [form, setForm] = useState<MosqueFormValues>(EMPTY_MOSQUE_FORM_VALUES);
  const [errors, setErrors] = useState<Partial<Record<keyof MosqueFormValues, string>>>({});

  useEffect(() => {
    if (isOpen && mosque) {
      setForm(mosqueToFormValues(mosque));
      setErrors({});
    }
  }, [isOpen, mosque]);

  const mutation = useMutation({
    mutationFn: ({ mosqueId, payload }: { mosqueId: string; payload: Partial<Mosque> }) =>
      mosquesApi.update(mosqueId, payload),
    onSuccess: () => {
      pushToast('Data entitas masjid berhasil diperbarui.', 'success');
      onSuccess();
      onClose();
    },
    onError: (err: unknown) => {
      pushToast(extractErrorMessage(err, 'Gagal menyimpan data masjid.'), 'error');
    },
  });

  const handleFieldChange = <K extends keyof MosqueFormValues>(
    field: K,
    value: MosqueFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mosque) return;

    const parsed = mosqueFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof MosqueFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const fieldName = issue.path[0];
        if (typeof fieldName === 'string' && !(fieldName in nextErrors)) {
          nextErrors[fieldName as keyof MosqueFormValues] = issue.message;
        }
      }
      setErrors(nextErrors);
      pushToast(
        parsed.error.issues[0]?.message ??
          'Nama masjid, alamat, kota, dan provinsi wajib diisi.',
        'error',
      );
      return;
    }

    const payload: Partial<Mosque> = {
      ...parsed.data,
      qris_image: parsed.data.qris_image.trim() || null,
    };
    mutation.mutate({ mosqueId: mosque.id, payload });
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title={mosque ? `Edit ${mosque.name}` : 'Edit Entitas Masjid'}
      subtitle="Lengkapi informasi resmi masjid beserta saluran rekening donasi."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Batal
          </Button>
          <Button type="submit" form="edit-mosque-form" isLoading={mutation.isPending}>
            Simpan Data Masjid
          </Button>
        </>
      }
    >
      <form id="edit-mosque-form" onSubmit={handleSubmit} noValidate>
        <MosqueFormFields form={form} errors={errors} onChange={handleFieldChange} />
      </form>
    </ModalDialog>
  );
};

