import React, { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { mosquesApi } from '@/lib/api/mosques-api';
import { mosqueFormSchema } from '@/lib/schemas/mosques.schema';
import type { Mosque, MosqueFormValues } from '@/lib/types/mosques';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { EMPTY_MOSQUE_FORM_VALUES } from '@/app/platform/mosques/_components/formatters';
import { MosqueFormFields } from '@/app/platform/mosques/_components/form-fields';

interface CreateDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateDialog: React.FC<CreateDialogProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [form, setForm] = useState<MosqueFormValues>(EMPTY_MOSQUE_FORM_VALUES);
  const [errors, setErrors] = useState<Partial<Record<keyof MosqueFormValues, string>>>({});

  useEffect(() => {
    if (isOpen) {
      setForm(EMPTY_MOSQUE_FORM_VALUES);
      setErrors({});
    }
  }, [isOpen]);

  const mutation = useMutation({
    mutationFn: (payload: Partial<Mosque>) => mosquesApi.create(payload),
    onSuccess: () => {
      pushToast('Entitas masjid baru berhasil ditambahkan.', 'success');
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
    mutation.mutate(payload);
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title="Tambah Entitas Masjid Baru"
      subtitle="Lengkapi informasi resmi masjid beserta saluran rekening donasi."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Batal
          </Button>
          <Button type="submit" form="create-mosque-form" isLoading={mutation.isPending}>
            Simpan Data Masjid
          </Button>
        </>
      }
    >
      <form id="create-mosque-form" onSubmit={handleSubmit} noValidate>
        <MosqueFormFields form={form} errors={errors} onChange={handleFieldChange} />
      </form>
    </ModalDialog>
  );
};

