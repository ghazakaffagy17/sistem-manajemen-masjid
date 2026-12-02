import React, { useEffect, useState } from 'react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { zakatApi } from '@/lib/api/zakat-api';
import {
  calculateFitrahMoneyIdr,
  toZakatPayload,
  zakatFormSchema,
  type ZakatFormValues,
} from '@/lib/schemas/zakat.schema';
import type { ZakatRecordKind } from '@/lib/types/zakat';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { toInputDateValue } from '@/utils/formatters';
import { DEFAULT_FITRAH_MONEY_IDR, DEFAULT_PERIOD_LABEL } from './formatters';
import { ZakatFormFields, type ZakatFieldErrorMap } from './form-fields';

interface CreateZakatDialogProps {
  isOpen: boolean;
  mosqueId: string;
  initialKind: ZakatRecordKind;
  defaultOfficerName: string;
  onClose: () => void;
  onSuccess: () => void;
}

function buildInitialState(
  initialKind: ZakatRecordKind,
  defaultOfficerName: string,
): ZakatFormValues {
  return {
    record_kind: initialKind,
    zakat_type: 'FITRAH',
    period_label: DEFAULT_PERIOD_LABEL,
    person_name: '',
    family_members: '1',
    phone: '',
    address: '',
    asnaf_category: initialKind === 'DISTRIBUTION' ? 'FAKIR' : '',
    payment_method: 'UANG',
    amount_idr: String(calculateFitrahMoneyIdr(1, DEFAULT_FITRAH_MONEY_IDR)),
    rice_kg: '0',
    mal_subtype: '',
    gross_asset_idr: '',
    fidyah_days: '0',
    officer_name: defaultOfficerName,
    distribution_status: initialKind === 'DISTRIBUTION' ? 'TERSALURKAN' : 'DITERIMA',
    transaction_date: toInputDateValue(null),
    notes: '',
  };
}

export const CreateDialog: React.FC<CreateZakatDialogProps> = ({
  isOpen,
  mosqueId,
  initialKind,
  defaultOfficerName,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [form, setForm] = useState<ZakatFormValues>(() =>
    buildInitialState(initialKind, defaultOfficerName),
  );
  const [errors, setErrors] = useState<ZakatFieldErrorMap>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialState(initialKind, defaultOfficerName));
      setErrors({});
    }
  }, [isOpen, initialKind, defaultOfficerName]);

  const handlePatch = (patch: Partial<ZakatFormValues>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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
      await zakatApi.create(mosqueId, toZakatPayload(form));
      pushToast(
        form.record_kind === 'DISTRIBUTION'
          ? 'Penyaluran mustahik berhasil dicatat.'
          : 'Penerimaan zakat berhasil dicatat.',
        'success',
      );
      onClose();
      onSuccess();
    } catch (error) {
      pushToast(`Gagal menyimpan data zakat: ${extractErrorMessage(error)}`, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={() => !isSubmitting && onClose()}
      title={
        form.record_kind === 'DISTRIBUTION'
          ? 'Catat Penyaluran Zakat ke Mustahik'
          : 'Catat Penerimaan Zakat / Fidyah'
      }
      subtitle="Lengkapi rincian muzakki atau mustahik serta kalkulasi nominal uang/beras."
      size="lg"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" form="create-zakat-form" variant="primary" isLoading={isSubmitting}>
            Simpan Transaksi Zakat
          </Button>
        </>
      }
    >
      <form id="create-zakat-form" onSubmit={handleSubmit}>
        <ZakatFormFields form={form} errors={errors} onChange={handlePatch} />
      </form>
    </ModalDialog>
  );
};
