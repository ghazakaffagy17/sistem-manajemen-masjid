import type React from 'react';
import { useEffect, useState } from 'react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { schedulesApi } from '@/lib/api/schedules-api';
import {
  buildSchedulePayload,
  scheduleFormSchema,
  type ScheduleFormInput,
} from '@/lib/schemas/schedules.schema';
import type { PrayerSchedule } from '@/lib/types/schedules';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import {
  ScheduleFormFields,
  type ScheduleFormErrors,
} from './form-fields';
import {
  createDefaultScheduleFormValues,
  scheduleToFormValues,
} from './formatters';

interface EditDialogProps {
  isOpen: boolean;
  target: PrayerSchedule | null;
  mosqueId: string;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

export const EditDialog: React.FC<EditDialogProps> = ({
  isOpen,
  target,
  mosqueId,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [values, setValues] = useState<ScheduleFormInput>(() =>
    createDefaultScheduleFormValues(),
  );
  const [errors, setErrors] = useState<ScheduleFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && target) {
      setValues(scheduleToFormValues(target));
      setErrors({});
    }
  }, [isOpen, target]);

  const handleFieldChange = <K extends keyof ScheduleFormInput>(
    field: K,
    value: ScheduleFormInput[K],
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
    if (isSubmitting || !mosqueId || !target) return;

    const parsed = scheduleFormSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: ScheduleFormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ScheduleFormInput | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      pushToast('Nama petugas dan tanggal wajib diisi.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildSchedulePayload(parsed.data);
      await schedulesApi.update(mosqueId, target.id, payload);
      pushToast('Jadwal petugas berhasil diperbarui.', 'success');
      await onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(
        extractErrorMessage(
          err,
          'Gagal menyimpan jadwal (periksa bentrok waktu sholat/peran pada tanggal yang sama).',
        ),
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
      title="Edit Jadwal Petugas"
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            type="submit"
            form="edit-schedule-form"
            isLoading={isSubmitting}
          >
            Simpan Jadwal
          </Button>
        </>
      }
    >
      <form
        id="edit-schedule-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <ScheduleFormFields
          values={values}
          errors={errors}
          onChange={handleFieldChange}
        />
      </form>
    </ModalDialog>
  );
};
