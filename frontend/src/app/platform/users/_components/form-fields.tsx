import React from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import type { Mosque } from '@/lib/types/mosques';
import type { UserFormValues, UserRole } from '@/lib/types/users';

interface UserFormFieldsProps {
  mode: 'create' | 'edit';
  form: UserFormValues;
  errors: Partial<Record<keyof UserFormValues, string>>;
  mosques: Mosque[];
  onChange: <K extends keyof UserFormValues>(field: K, value: UserFormValues[K]) => void;
}

export const UserFormFields: React.FC<UserFormFieldsProps> = ({
  mode,
  form,
  errors,
  mosques,
  onChange,
}) => {
  const isEdit = mode === 'edit';

  return (
    <div className="space-y-4">
      <Input
        label="Nama Lengkap *"
        value={form.name}
        onChange={(e) => onChange('name', e.target.value)}
        required
        error={errors.name}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Email *"
          type="email"
          value={form.email}
          onChange={(e) => onChange('email', e.target.value)}
          required
          error={errors.email}
        />
        <Input
          label="No. Telepon"
          value={form.phone}
          onChange={(e) => onChange('phone', e.target.value)}
          error={errors.phone}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Peran Pengguna *"
          value={form.role}
          onChange={(e) => onChange('role', e.target.value as UserRole)}
          error={errors.role}
        >
          <option value="ADMIN_PLATFORM">Admin Platform</option>
          <option value="ADMIN_MASJID">Admin Masjid</option>
          <option value="JEMAAH">Jamaah</option>
        </Select>

        {form.role !== 'ADMIN_PLATFORM' && (
          <Select
            label="Masjid Terkait"
            value={form.mosque_id}
            onChange={(e) => onChange('mosque_id', e.target.value)}
            error={errors.mosque_id}
          >
            {mosques.length === 0 && <option value="">Belum ada masjid terdaftar</option>}
            {mosques.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </Select>
        )}
      </div>

      <Input
        label={isEdit ? 'Kata Sandi Baru (Kosongkan jika tetap)' : 'Kata Sandi *'}
        type="password"
        hint={isEdit ? 'Isi hanya jika ingin mereset sandi pengguna.' : 'Minimal 6 karakter.'}
        value={form.password}
        onChange={(e) => onChange('password', e.target.value)}
        error={errors.password}
      />

      <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5">
        <span className="text-xs font-bold text-[#172033]">Status Akun Aktif</span>
        <Switch
          checked={form.is_active}
          onChange={(checked) => onChange('is_active', checked)}
          label="Aktifkan akun"
        />
      </div>
    </div>
  );
};

