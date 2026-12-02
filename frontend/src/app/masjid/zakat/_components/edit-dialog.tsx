import React, { useEffect, useState } from 'react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { zakatApi } from '@/lib/api/zakat-api';
import { toZakatPayload, zakatFormSchema, type ZakatFormValues } from '@/lib/schemas/zakat.schema';
import type { ZakatRecord } from '@/lib/types/zakat';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { toInputDateValue } from '@/utils/formatters';
import { ZakatFormFields, type ZakatFieldErrorMap } from './form-fields';

interface EditZakatDialogProps {
  target: ZakatRecord | null;
  mosqueId: string;
  onClose: () => void;
  onSuccess: () => void;
}

function toFormValues(record: ZakatRecord): ZakatFormValues {
  return {
    record_kind: record.record_kind,
    zakat_type: record.zakat_type,
    period_label: record.period_label,
    person_name: record.person_name,
    family_members: String(record.family_members),
    phone: record.phone ?? '',
    address: record.address ?? '',
    asnaf_category: record.asnaf_category ?? '',
    payment_method: record.payment_method,
    amount_idr: String(record.amount_idr),
    rice_kg: String(record.rice_kg),
    mal_subtype: record.mal_subtype ?? '',
    gross_asset_idr: String(record.gross_asset_idr),
    fidyah_days: String(record.fidyah_days),
    officer_name: record.officer_name,
    distribution_status: record.distribution_status,
    transaction_date: toInputDateValue(record.transaction_date),
    notes: record.notes ?? '',
  };
}

export const EditDialog: React.FC<EditZakatDialogProps> = ({
  target,
  mosqueId,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [form, setForm] = useState<ZakatFormValues | null>(null);
  const [errors, setErrors] = useState<ZakatFieldErrorMap>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (target) {
      setForm(toFormValues(target));
      setErrors({});
    } else {
      setForm(null);
    }
  }, [target]);

  const handlePatch = (patch: Partial<ZakatFormValues>) => {
    setForm((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!target || !form) return;

    const parsed = zakatFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: ZakatFieldErrorMap = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string') {
          nextErrors[key as keyof ZakatFieldErrorMap] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await zakatApi.update(mosqueId, target.id, toZakatPayload(form));
      pushToast('Data transaksi zakat berhasil diperbarui.', 'success');
      onClose();
      onSuccess();
    } catch (error) {
      pushToast(`Gagal memperbarui transaksi zakat: ${extractErrorMessage(error)}`, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={Boolean(target && form)}
      onClose={() => !isSubmitting && onClose()}
      title="Edit Transaksi Zakat"
      subtitle={target ? `${target.person_name} • ${target.period_label}` : undefined}
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" form="edit-zakat-form" variant="primary" isLoading={isSubmitting}>
            Simpan Perubahan
          </Button>
        </>
      }
    >
      {form && (
        <form id="edit-zakat-form" onSubmit={handleSubmit}>
          <ZakatFormFields form={form} errors={errors} onChange={handlePatch} />
        </form>
      )}
    </ModalDialog>
  );
};
