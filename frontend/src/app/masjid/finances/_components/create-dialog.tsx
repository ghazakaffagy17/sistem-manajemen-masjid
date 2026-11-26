import React, { useEffect, useState } from 'react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { financesApi } from '@/lib/api/finances-api';
import { financeFormSchema, toCreateFinancePayload } from '@/lib/schemas/finances.schema';
import type { FinanceType } from '@/lib/types/finances';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, toInputDateValue } from '@/utils/formatters';

interface CreateFinanceDialogProps {
  isOpen: boolean;
  mosqueId: string;
  defaultRecordedBy: string;
  initialType?: FinanceType;
  onClose: () => void;
  onSuccess: () => void;
}

interface FinanceFormState {
  type: FinanceType;
  category: string;
  amount: string;
  date: string;
  recorded_by: string;
  receipt_number: string;
  description: string;
}

type FinanceFieldErrors = Partial<
  Record<'category' | 'amount' | 'date' | 'recorded_by' | 'description', string>
>;

function createInitialFormState(
  initialType: FinanceType,
  defaultRecordedBy: string,
): FinanceFormState {
  return {
    type: initialType,
    category: initialType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
    amount: '',
    date: toInputDateValue(null),
    recorded_by: defaultRecordedBy,
    receipt_number: '',
    description: '',
  };
}

export const CreateDialog: React.FC<CreateFinanceDialogProps> = ({
  isOpen,
  mosqueId,
  defaultRecordedBy,
  initialType = 'income',
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [form, setForm] = useState<FinanceFormState>(() =>
    createInitialFormState(initialType, defaultRecordedBy),
  );
  const [errors, setErrors] = useState<FinanceFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(createInitialFormState(initialType, defaultRecordedBy));
      setErrors({});
    }
  }, [isOpen, initialType, defaultRecordedBy]);

  const categoriesForType = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeSwitch = (nextType: FinanceType) => {
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: nextType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
    }));
    setErrors((prev) => ({ ...prev, category: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = financeFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: FinanceFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          key === 'category' ||
          key === 'amount' ||
          key === 'date' ||
          key === 'recorded_by' ||
          key === 'description'
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      pushToast(
        parsed.error.issues[0]?.message ??
          'Nominal valid (> 0) dan keterangan transaksi wajib diisi.',
        'error',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = toCreateFinancePayload(parsed.data, defaultRecordedBy);
      await financesApi.create(mosqueId, payload);
      pushToast('Transaksi kas berhasil dicatat.', 'success');
      onSuccess();
      onClose();
    } catch (err: unknown) {
      pushToast(extractErrorMessage(err, 'Gagal mencatat transaksi kas.'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title="Catat Transaksi Keuangan Baru"
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" form="create-finance-form" isLoading={isSubmitting}>
            Simpan Transaksi
          </Button>
        </>
      }
    >
      <form id="create-finance-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => handleTypeSwitch('income')}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              form.type === 'income' ? 'bg-[#0F6B48] text-white' : 'text-[#64748B]'
            }`}
          >
            Pemasukan (+)
          </button>
          <button
            type="button"
            onClick={() => handleTypeSwitch('expense')}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              form.type === 'expense' ? 'bg-red-600 text-white' : 'text-[#64748B]'
            }`}
          >
            Pengeluaran (-)
          </button>
        </div>

        <Select
          label="Kategori *"
          value={form.category}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, category: e.target.value }));
            setErrors((prev) => ({ ...prev, category: undefined }));
          }}
          error={errors.category}
        >
          {categoriesForType.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Nominal (Rp) *"
            type="number"
            min="1"
            value={form.amount}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, amount: e.target.value }));
              setErrors((prev) => ({ ...prev, amount: undefined }));
            }}
            placeholder="Contoh: 500000"
            required
            error={errors.amount}
          />
          <Input
            label="Tanggal Transaksi *"
            type="date"
            value={form.date}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, date: e.target.value }));
              setErrors((prev) => ({ ...prev, date: undefined }));
            }}
            required
            error={errors.date}
          />
          <Input
            label="Dicatat Oleh"
            value={form.recorded_by}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, recorded_by: e.target.value }));
              setErrors((prev) => ({ ...prev, recorded_by: undefined }));
            }}
            error={errors.recorded_by}
          />
          <Input
            label="No. Kwitansi / Bukti (Opsional)"
            value={form.receipt_number}
            onChange={(e) => setForm((prev) => ({ ...prev, receipt_number: e.target.value }))}
            placeholder="IN-202611-001"
          />
        </div>

        <Textarea
          label="Keterangan / Rincian *"
          rows={3}
          value={form.description}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, description: e.target.value }));
            setErrors((prev) => ({ ...prev, description: undefined }));
          }}
          required
          error={errors.description}
        />
      </form>
    </ModalDialog>
  );
};
