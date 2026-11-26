import React, { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { usersApi, type CreateUserPayload } from '@/lib/api/users-api';
import { createUserSchema } from '@/lib/schemas/users.schema';
import type { Mosque } from '@/lib/types/mosques';
import type { UserFormValues } from '@/lib/types/users';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { createEmptyUserFormValues } from '@/app/platform/users/_components/formatters';
import { UserFormFields } from '@/app/platform/users/_components/form-fields';

interface CreateDialogProps {
  isOpen: boolean;
  mosques: Mosque[];
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateDialog: React.FC<CreateDialogProps> = ({
  isOpen,
  mosques,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [form, setForm] = useState<UserFormValues>(() =>
    createEmptyUserFormValues(mosques[0]?.id ?? ''),
  );
  const [errors, setErrors] = useState<Partial<Record<keyof UserFormValues, string>>>({});

  useEffect(() => {
    if (isOpen) {
      setForm(createEmptyUserFormValues(mosques[0]?.id ?? ''));
      setErrors({});
    }
  }, [isOpen, mosques]);

  const mutation = useMutation({
    mutationFn: (payload: CreateUserPayload) => usersApi.create(payload),
    onSuccess: () => {
      pushToast('Pengguna baru berhasil dibuat.', 'success');
      onSuccess();
      onClose();
    },
    onError: (err: unknown) => {
      pushToast(extractErrorMessage(err, 'Gagal menyimpan data pengguna.'), 'error');
    },
  });

  const handleFieldChange = <K extends keyof UserFormValues>(
    field: K,
    value: UserFormValues[K],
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
    const parsed = createUserSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof UserFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const fieldName = issue.path[0];
        if (typeof fieldName === 'string' && !(fieldName in nextErrors)) {
          nextErrors[fieldName as keyof UserFormValues] = issue.message;
        }
      }
      setErrors(nextErrors);
      pushToast(
        parsed.error.issues[0]?.message ??
          'Lengkapi nama, email, dan kata sandi (minimal 6 karakter untuk akun baru).',
        'error',
      );
      return;
    }

    const targetMosqueId =
      parsed.data.role === 'ADMIN_PLATFORM'
        ? null
        : parsed.data.mosque_id || mosques[0]?.id || null;

    mutation.mutate({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      password: parsed.data.password,
      role: parsed.data.role,
      mosque_id: targetMosqueId,
      is_active: parsed.data.is_active,
    });
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title="Tambah Pengguna Baru"
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Batal
          </Button>
          <Button type="submit" form="create-user-form" isLoading={mutation.isPending}>
            Simpan Pengguna
          </Button>
        </>
      }
    >
      <form id="create-user-form" onSubmit={handleSubmit} noValidate>
        <UserFormFields
          mode="create"
          form={form}
          errors={errors}
          mosques={mosques}
          onChange={handleFieldChange}
        />
      </form>
    </ModalDialog>
  );
};

