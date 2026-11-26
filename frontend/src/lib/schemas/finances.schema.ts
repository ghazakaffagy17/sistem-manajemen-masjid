import { z } from 'zod';
import type { CreateFinancePayload } from '@/lib/types/finances';

export const financeTypeSchema = z.enum(['income', 'expense']);

export const financeFormSchema = z.object({
  type: financeTypeSchema,
  category: z.string().trim().min(1, 'Kategori transaksi wajib dipilih.'),
  amount: z
    .union([z.number(), z.string()])
    .transform((value) => {
      if (typeof value === 'number') return value;
      const trimmed = value.trim();
      if (!trimmed) return Number.NaN;
      return Number(trimmed);
    })
    .refine((value) => Number.isFinite(value) && value > 0, {
      message: 'Masukkan nominal lebih dari 0.',
    }),
  date: z.string().trim().min(1, 'Tanggal transaksi wajib diisi.'),
  description: z.string().trim().min(1, 'Keterangan wajib diisi.'),
  recorded_by: z.string().trim().min(1, 'Nama pencatat wajib diisi.'),
  receipt_number: z.string().trim().optional(),
});

export type FinanceFormInput = z.input<typeof financeFormSchema>;
export type FinanceFormParsedValues = z.output<typeof financeFormSchema>;

export function toCreateFinancePayload(
  values: FinanceFormParsedValues,
  fallbackRecorder = 'Bendahara',
): CreateFinancePayload {
  const receipt = values.receipt_number?.trim();
  return {
    type: values.type,
    category: values.category.trim(),
    amount: values.amount,
    date: values.date.trim(),
    description: values.description.trim(),
    recorded_by: values.recorded_by.trim() || fallbackRecorder,
    receipt_number: receipt ? receipt : undefined,
  };
}
