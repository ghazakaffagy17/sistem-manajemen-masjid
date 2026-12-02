import React, { useMemo, useState } from 'react';
import { Check, Compass, Globe2, Loader2, MapPin, Navigation, Search } from 'lucide-react';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { searchIndonesianCities } from './indonesiaCities';
import type { IndonesianCityOption, VisitorLocation, VisitorPermissionState } from './types';

interface VisitorLocationModalProps {
  open: boolean;
  onClose: () => void;
  currentLocation: VisitorLocation | null;
  permissionState: VisitorPermissionState;
  errorReason: string | null;
  onSelectCity: (city: IndonesianCityOption) => void;
  onRequestGps: () => void;
}

const TIMEZONE_FILTERS: Array<{ id: 'ALL' | 'WIB' | 'WITA' | 'WIT'; label: string }> = [
  { id: 'ALL', label: 'Semua Zona' },
  { id: 'WIB', label: 'WIB (UTC+7)' },
  { id: 'WITA', label: 'WITA (UTC+8)' },
  { id: 'WIT', label: 'WIT (UTC+9)' },
];

export const VisitorLocationModal: React.FC<VisitorLocationModalProps> = ({
  open,
  onClose,
  currentLocation,
  permissionState,
  errorReason,
  onSelectCity,
  onRequestGps,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [tzFilter, setTzFilter] = useState<'ALL' | 'WIB' | 'WITA' | 'WIT'>('ALL');

  const filteredCities = useMemo(
    () => searchIndonesianCities(searchQuery, tzFilter),
    [searchQuery, tzFilter],
  );

  const handleChooseCity = (city: IndonesianCityOption) => {
    onSelectCity(city);
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Pilih Lokasi Jadwal Salat Anda"
      subtitle="Cari kabupaten/kota di Indonesia atau aktifkan kembali deteksi lokasi GPS browser Anda."
      size="lg"
      footer={
        <Button variant="outline" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Status Lokasi Saat Ini & Tombol GPS */}
        <div className="flex flex-col gap-3 rounded-xl border border-emerald-200/80 bg-[#E8F4ED]/65 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0B5137]">
              Lokasi Aktif Saat Ini
            </div>
            {currentLocation ? (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm font-bold text-[#172033]">
                <MapPin className="h-4 w-4 shrink-0 text-[#0B5137]" />
                <span>
                  {currentLocation.city}, {currentLocation.province}
                </span>
                <span className="rounded-full bg-[#0B5137] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {currentLocation.timezoneCode} • {currentLocation.timezone}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0B5137] ring-1 ring-[#0B5137]/20">
                  {currentLocation.source === 'gps' ? 'GPS Otomatis' : 'Pilihan Manual'}
                </span>
              </div>
            ) : (
              <p className="mt-1 text-xs font-medium text-[#64748B]">
                Belum ada lokasi terpilih. Pilih salah satu kota di bawah ini atau izinkan GPS.
              </p>
            )}
          </div>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              onRequestGps();
              onClose();
            }}
            disabled={permissionState === 'requesting_gps'}
            className="shrink-0"
          >
            {permissionState === 'requesting_gps' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Navigation className="h-4 w-4" />
            )}
            <span>Gunakan Lokasi GPS Saya</span>
          </Button>
        </div>

        {errorReason && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs font-medium text-amber-900">
            {errorReason}
          </div>
        )}

        {/* Pencarian & Filter Zona Waktu */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kota, kabupaten, atau provinsi (cth: Malang, Makassar, Jayapura)..."
              aria-label="Cari kota atau kabupaten di Indonesia"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-[#172033] transition focus:border-[#0B5137] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B5137]/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {TIMEZONE_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTzFilter(item.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                  tzFilter === item.id
                    ? 'bg-[#0B5137] text-white shadow-sm'
                    : 'bg-slate-100 text-[#64748B] hover:bg-slate-200 hover:text-[#172033]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Daftar Kota & Kabupaten Indonesia */}
        <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/40 p-2">
          {filteredCities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Compass className="h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-[#172033]">
                Kota atau kabupaten tidak ditemukan
              </p>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Coba kata kunci lain atau hapus filter zona waktu.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filteredCities.map((item) => {
                const isSelected =
                  currentLocation?.city.toLowerCase() === item.city.toLowerCase() &&
                  currentLocation?.province.toLowerCase() === item.province.toLowerCase();

                return (
                  <button
                    key={`${item.city}-${item.province}`}
                    type="button"
                    onClick={() => handleChooseCity(item)}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition ${
                      isSelected
                        ? 'border-[#0B5137] bg-[#E8F4ED] text-[#0B5137] shadow-sm'
                        : 'border-slate-200/80 bg-white text-[#172033] hover:border-[#0B5137]/40 hover:bg-[#E8F4ED]/35'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-bold">
                        <span className="truncate">{item.city}</span>
                        {isSelected && <Check className="h-4 w-4 shrink-0 text-[#0B5137]" />}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#64748B]">
                        <Globe2 className="h-3 w-3 shrink-0" />
                        <span className="truncate">{item.province}</span>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-lg px-2 py-1 text-[11px] font-extrabold ${
                        item.timezoneCode === 'WIB'
                          ? 'bg-emerald-100 text-[#0B5137]'
                          : item.timezoneCode === 'WITA'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {item.timezoneCode}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </ModalDialog>
  );
};

