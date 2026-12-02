import { z } from 'zod';
import { MOSQUE_TYPES } from '@/utils/formatters';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const mosqueFormSchema = z.object({
  name: z.string().trim().min(1, 'Nama masjid wajib diisi'),
  type: z.string().trim().min(1, 'Tipe masjid wajib dipilih').default(MOSQUE_TYPES[0]),
  address: z.string().trim().min(1, 'Alamat wajib diisi'),
  city: z.string().trim().min(1, 'Kota wajib diisi'),
  district: z.string().trim().optional().default(''),
  province: z.string().trim().min(1, 'Provinsi wajib diisi'),
  postal_code: z.string().trim().default(''),
  phone: z.string().trim().default(''),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || emailPattern.test(value),
      'Format email resmi tidak valid',
    )
    .default(''),
  website: z.string().trim().default(''),
  google_maps_url: z.string().trim().optional().default(''),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  timezone: z.string().trim().nullable().optional(),
  takmir_leader: z.string().trim().default(''),
  bank_name: z.string().trim().default('Bank Syariah Indonesia (BSI)'),
  bank_account: z.string().trim().default(''),
  qris_image: z.string().trim().default(''),
  description: z.string().trim().default(''),
  is_active: z.boolean().default(true),
});

export const rejectRegistrationSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(500, 'Alasan penolakan maksimal 500 karakter')
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
});

export type MosqueFormSchemaInput = z.input<typeof mosqueFormSchema>;
export type MosqueFormSchemaOutput = z.output<typeof mosqueFormSchema>;
export type RejectRegistrationInput = z.input<typeof rejectRegistrationSchema>;
export type RejectRegistrationOutput = z.output<typeof rejectRegistrationSchema>;

