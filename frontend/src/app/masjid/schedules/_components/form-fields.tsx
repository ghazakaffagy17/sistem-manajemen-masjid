import type React from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import type { ScheduleFormInput } from '@/lib/schemas/schedules.schema';
import type {
  OfficerType,
  PrayerTime,
  ScheduleStatus,
} from '@/lib/types/schedules';
import { PRAYER_TIME_LABELS } from '@/utils/formatters';

export type ScheduleFormErrors = Partial<Record<keyof ScheduleFormInput, string>>;

interface ScheduleFormFieldsProps {
  values: ScheduleFormInput;
  errors: ScheduleFormErrors;
  onChange: <K extends keyof ScheduleFormInput>(
    field: K,
    value: ScheduleFormInput[K],
  ) => void;
}

export const ScheduleFormFields: React.FC<ScheduleFormFieldsProps> = ({
  values,
  errors,
  onChange,
}) => {
  return (
    <>
      <Input
        label="Nama Petugas *"
        value={values.officerName}
        onChange={(e) => onChange('officerName', e.target.value)}
        placeholder="Contoh: Ust. Ahmad Fauzi"
        required
        error={errors.officerName}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Peran Petugas *"
          value={values.officerType}
          onChange={(e) =>
            onChange('officerType', e.target.value as OfficerType)
          }
          error={errors.officerType}
        >
          <option value="imam">Imam</option>
          <option value="muazin">Muazin</option>
        </Select>

        <Select
          label="Waktu Sholat *"
          value={values.prayerTime}
          onChange={(e) => onChange('prayerTime', e.target.value as PrayerTime)}
          error={errors.prayerTime}
        >
          {Object.entries(PRAYER_TIME_LABELS).map(([val, label]) => (
            <option key={val} value={val}>
              {label}
            </option>
          ))}
        </Select>

        <Input
          label="Tanggal *"
          type="date"
          value={values.scheduleDate}
          onChange={(e) => onChange('scheduleDate', e.target.value)}
          required
          error={errors.scheduleDate}
        />

        <Input
          label="Jam Mulai (Contoh: 04:30)"
          value={values.timeStart}
          onChange={(e) => onChange('timeStart', e.target.value)}
          placeholder="04:30"
          error={errors.timeStart}
        />
      </div>

      <Select
        label="Status"
        value={values.status}
        onChange={(e) => onChange('status', e.target.value as ScheduleStatus)}
        error={errors.status}
      >
        <option value="terjadwal">Terjadwal</option>
        <option value="selesai">Selesai</option>
        <option value="diganti">Diganti</option>
        <option value="dibatalkan">Dibatalkan</option>
      </Select>

      <Textarea
        label="Catatan (Opsional)"
        rows={2}
        value={values.notes}
        onChange={(e) => onChange('notes', e.target.value)}
        error={errors.notes}
      />
    </>
  );
};
