import type React from 'react';
import { Plus } from 'lucide-react';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Button } from '@/components/ui/Button';
import type {
  ScheduleOfficerFilter,
  SchedulePrayerFilter,
} from '@/lib/types/schedules';
import { PRAYER_TIME_LABELS } from '@/utils/formatters';

interface ToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  prayerFilter: SchedulePrayerFilter;
  onPrayerFilterChange: (value: SchedulePrayerFilter) => void;
  officerFilter: ScheduleOfficerFilter;
  onOfficerFilterChange: (value: ScheduleOfficerFilter) => void;
  onCreateClick: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  searchQuery,
  onSearchChange,
  prayerFilter,
  onPrayerFilterChange,
  officerFilter,
  onOfficerFilterChange,
  onCreateClick,
}) => {
  return (
    <SearchFilterBar
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Cari nama imam, muazin, atau catatan..."
      filters={
        <>
          <select
            value={prayerFilter}
            onChange={(e) =>
              onPrayerFilterChange(e.target.value as SchedulePrayerFilter)
            }
            aria-label="Filter waktu sholat"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033]"
          >
            <option value="all">Semua Waktu Sholat</option>
            {Object.entries(PRAYER_TIME_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={officerFilter}
            onChange={(e) =>
              onOfficerFilterChange(e.target.value as ScheduleOfficerFilter)
            }
            aria-label="Filter peran petugas"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033]"
          >
            <option value="all">Semua Peran</option>
            <option value="imam">Imam</option>
            <option value="muazin">Muazin</option>
          </select>
        </>
      }
      actions={
        <Button onClick={onCreateClick}>
          <Plus className="h-4 w-4" /> Tambah Jadwal
        </Button>
      }
    />
  );
};
