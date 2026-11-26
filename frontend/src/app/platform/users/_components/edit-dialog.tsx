import React, { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { usersApi, type UpdateUserPayload } from '@/lib/api/users-api';
import { editUserSchema } from '@/lib/schemas/users.schema';
import type { Mosque } from '@/lib/types/mosques';
import type { User, UserFormValues } from '@/lib/types/users';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import {
  createEmptyUserFormValues,
  userToFormValues,
} from '@/app/platform/users/_components/formatters';
import { UserFormFields } from '@/app/platform/users/_components/form-fields';

interface EditDialogProps {
  isOpen: boolean;
  user: User | null;
  mosques: Mosque[];
  onClose: () => void;
  onSuccess: () => void;
}

export const EditDialog: React.FC<EditDialogProps> = ({
  isOpen,
  user,
  mosques,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [form, setForm] = useState<UserFormValues>(() => createEmptyUserFormValues());
  const [errors, setErrors] = useState<Partial<Record<keyof UserFormValues, string>>>({});

  useEffect(() => {
    if (isOpen && user) {
      setForm(userToFormValues(user));
      setErrors({});
    }
  }, [isOpen, user]);

  const mutation = useMutation({
    mutationFn: ({ userId, payload }: { userId: string; payload: UpdateUserPayload }) =>
      usersApi.update(userId, payload),
    onSuccess: () => {
      pushToast('Data pengguna berhasil diperbarui.', 'success');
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
    if (!user) return;

    const parsed = editUserSchema.safeParse(form);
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
        parsed.error.issues[0]?.message ?? 'Periksa kembali kelengkapan data pengguna.',
        'error',
      );
      return;
    }

    const targetMosqueId =
      parsed.data.role === 'ADMIN_PLATFORM'
        ? null
        : parsed.data.mosque_id || mosques[0]?.id || null;

    const payload: UpdateUserPayload = {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      role: parsed.data.role,
      mosque_id: targetMosqueId,
      is_active: parsed.data.is_active,
      ...(parsed.data.password.trim() ? { password: parsed.data.password } : {}),
    };

    mutation.mutate({ userId: user.id, payload });
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title={user ? `Edit Pengguna — ${user.name}` : 'Edit Pengguna'}
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Batal
          </Button>
          <Button type="submit" form="edit-user-form" isLoading={mutation.isPending}>
            Simpan Pengguna
          </Button>
        </>
      }
    >
      <form id="edit-user-form" onSubmit={handleSubmit} noValidate>
        <UserFormFields
          mode="edit"
          form={form}
          errors={errors}
          mosques={mosques}
          onChange={handleFieldChange}
        />
      </form>
    </ModalDialog>
  );
};

