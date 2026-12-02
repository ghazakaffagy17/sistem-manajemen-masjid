import { z } from 'zod';
import type {
  AsnafCategory,
  CreateZakatPayload,
  ZakatDistributionStatus,
  ZakatPaymentMethod,
  ZakatRecordKind,
  ZakatType,
} from '@/lib/types/zakat';

export const VALID_ASNAF_CATEGORIES: readonly AsnafCategory[] = [
  'FAKIR',
  'MISKIN',
  'AMIL',
  'MUALAF',
  'RIQAB',
  'GHARIMIN',
  'FISABILILLAH',
  'IBNU_SABIL',
] as const;

export const zakatFormSchema = z
  .object({
    record_kind: z.enum(['COLLECTION', 'DISTRIBUTION']),
    zakat_type: z.enum(['FITRAH', 'MAL', 'FIDYAH', 'INFAQ_ZAKAT']),
    period_label: z.string().trim().min(2, 'Label periode wajib diisi.'),
    person_name: z.string().trim().min(2, 'Nama muzakki / mustahik minimal 2 karakter.'),
    family_members: z.string().refine((val) => {
      const n = Number(val);
      return Number.isInteger(n) && n >= 1 && n <= 100;
    }, 'Jumlah jiwa harus bilangan bulat antara 1 sampai 100.'),
    phone: z.string().trim().optional(),
    address: z.string().trim().optional(),
    asnaf_category: z.string().optional(),
    payment_method: z.enum(['BERAS', 'UANG', 'MAKANAN', 'CAMPURAN']),
    amount_idr: z.string().refine((val) => {
      const n = Number(val || '0');
      return Number.isFinite(n) && n >= 0;
    }, 'Nominal uang tidak boleh negatif.'),
    rice_kg: z.string().refine((val) => {
      const n = Number(val || '0');
      return Number.isFinite(n) && n >= 0;
    }, 'Berat beras (kg) tidak boleh negatif.'),
    mal_subtype: z.string().trim().optional(),
    gross_asset_idr: z.string().optional(),
    fidyah_days: z.string().optional(),
    officer_name: z.string().trim().min(2, 'Nama petugas amil wajib diisi.'),
    distribution_status: z.enum(['DITERIMA', 'SIAP_SALUR', 'TERSALURKAN']),
    transaction_date: z.string().min(1, 'Tanggal transaksi wajib diisi.'),
    notes: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    const money = Number(data.amount_idr || '0');
    const rice = Number(data.rice_kg || '0');

    if (money <= 0 && rice <= 0 && data.payment_method !== 'MAKANAN') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['amount_idr'],
        message: 'Isi nominal uang (Rp) atau berat beras (kg) minimal salah satu.',
      });
    }

    if (data.record_kind === 'DISTRIBUTION') {
      if (
        !data.asnaf_category ||
        !VALID_ASNAF_CATEGORIES.includes(data.asnaf_category as AsnafCategory)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['asnaf_category'],
          message: 'Golongan 8 Asnaf penerima wajib dipilih pada data penyaluran.',
        });
      }
    }
  });

export interface ZakatFormValues {
  record_kind: ZakatRecordKind;
  zakat_type: ZakatType;
  period_label: string;
  person_name: string;
  family_members: string;
  phone: string;
  address: string;
  asnaf_category: string;
  payment_method: ZakatPaymentMethod;
  amount_idr: string;
  rice_kg: string;
  mal_subtype: string;
  gross_asset_idr: string;
  fidyah_days: string;
  officer_name: string;
  distribution_status: ZakatDistributionStatus;
  transaction_date: string;
  notes: string;
}

export function calculateFitrahRiceKg(familyMembers: number, ricePerSoulKg = 2.5): number {
  const safeMembers = Math.max(1, Math.floor(familyMembers));
  return Math.round(safeMembers * ricePerSoulKg * 100) / 100;
}

export function calculateFitrahMoneyIdr(familyMembers: number, ratePerSoulIdr = 45000): number {
  const safeMembers = Math.max(1, Math.floor(familyMembers));
  return Math.round(safeMembers * Math.max(0, ratePerSoulIdr));
}

export function calculateZakatMalIdr(grossAssetIdr: number, ratePercent = 2.5): number {
  if (!Number.isFinite(grossAssetIdr) || grossAssetIdr <= 0) return 0;
  return Math.round(grossAssetIdr * (ratePercent / 100));
}

export function calculateFidyahMoneyIdr(days: number, ratePerDayIdr = 45000): number {
  const safeDays = Math.max(0, Math.floor(days));
  return Math.round(safeDays * Math.max(0, ratePerDayIdr));
}

export function toZakatPayload(values: ZakatFormValues): CreateZakatPayload {
  const familyMembers = Math.max(1, parseInt(values.family_members, 10) || 1);
  const amountIdr = Math.max(0, Number(values.amount_idr || '0') || 0);
  const riceKg = Math.max(0, Number(values.rice_kg || '0') || 0);
  const grossAssetIdr = Math.max(0, Number(values.gross_asset_idr || '0') || 0);
  const fidyahDays = Math.max(0, parseInt(values.fidyah_days || '0', 10) || 0);

  return {
    record_kind: values.record_kind,
    zakat_type: values.zakat_type,
    period_label: values.period_label.trim(),
    person_name: values.person_name.trim(),
    family_members: familyMembers,
    phone: values.phone.trim() || null,
    address: values.address.trim() || null,
    asnaf_category:
      values.record_kind === 'DISTRIBUTION' &&
      VALID_ASNAF_CATEGORIES.includes(values.asnaf_category as AsnafCategory)
        ? (values.asnaf_category as AsnafCategory)
        : null,
    payment_method: values.payment_method,
    amount_idr: amountIdr,
    rice_kg: riceKg,
    mal_subtype: values.zakat_type === 'MAL' ? values.mal_subtype.trim() || null : null,
    gross_asset_idr: values.zakat_type === 'MAL' ? grossAssetIdr : 0,
    fidyah_days: values.zakat_type === 'FIDYAH' ? fidyahDays : 0,
    officer_name: values.officer_name.trim(),
    distribution_status: values.distribution_status,
    transaction_date: values.transaction_date,
    notes: values.notes.trim() || null,
  };
}

