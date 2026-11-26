import { z } from 'zod';

export const userRoleSchema = z.enum(['ADMIN_PLATFORM', 'ADMIN_MASJID', 'JEMAAH']);

const baseUserSchema = z.object({
  name: z.string().trim().min(1, 'Nama lengkap wajib diisi'),
  email: z
    .string()
    .trim()
    .min(1, 'Email wajib diisi')
    .email('Format email tidak valid'),
  phone: z.string().trim().default(''),
  role: userRoleSchema,
  mosque_id: z.string().nullable().optional().default(''),
  is_active: z.boolean().default(true),
});

export const createUserSchema = baseUserSchema.extend({
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
});

export const editUserSchema = baseUserSchema.extend({
  password: z
    .string()
    .refine(
      (value) => value.trim() === '' || value.length >= 6,
      'Kata sandi minimal 6 karakter',
    )
    .optional()
    .default(''),
});

export type CreateUserSchemaInput = z.input<typeof createUserSchema>;
export type CreateUserSchemaOutput = z.output<typeof createUserSchema>;
export type EditUserSchemaInput = z.input<typeof editUserSchema>;
export type EditUserSchemaOutput = z.output<typeof editUserSchema>;

