import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Crosshair,
  Link2,
  Loader2,
  MapPin,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { InteractiveOsmMap } from '@/components/common/InteractiveOsmMap';
import {
  isValidGeoCoordinates,
  parseCoordinatesFromGoogleMapsUrl,
  validateGoogleMapsUrlClient,
} from '@/features/prayer-times/googleMapsParser';
import {
  findCityByMosqueProfile,
  resolveIndonesiaTimezone,
} from '@/features/prayer-times/indonesiaCities';
import { prayerApi } from '@/features/prayer-times/prayerApi';
import type { IndonesiaIanaTimezone } from '@/features/prayer-times/types';
import { extractErrorMessage } from '@/services/api/axiosClient';

export interface MosqueLocationChangePayload {
  google_maps_url: string;
  latitude: number | null;
  longitude: number | null;
  timezone: IndonesiaIanaTimezone | null;
}

interface MosqueLocationPickerProps {
  googleMapsUrl: string;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
  cityHint?: string;
  provinceHint?: string;
  mosqueLabel?: string;
  confirmed?: boolean;
  requireConfirmation?: boolean;
  onConfirmedChange?: (confirmed: boolean) => void;
  onChange: (next: MosqueLocationChangePayload) => void;
}

export const MosqueLocationPicker: React.FC<MosqueLocationPickerProps> = ({
  googleMapsUrl,
  latitude,
  longitude,
  timezone,
  cityHint,
  provinceHint,
  mosqueLabel = 'Lokasi Masjid',
  confirmed = false,
  requireConfirmation = false,
  onConfirmedChange,
  onChange,
}) => {
  const [inputMode, setInputMode] = useState<'map' | 'manual'>('map');
  const [isResolving, setIsResolving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [manualLatInput, setManualLatInput] = useState(
    latitude !== null && latitude !== undefined ? String(latitude) : '',
  );
  const [manualLngInput, setManualLngInput] = useState(
    longitude !== null && longitude !== undefined ? String(longitude) : '',
  );

  React.useEffect(() => {
    if (latitude !== null && latitude !== undefined) {
      setManualLatInput(String(latitude));
    }
    if (longitude !== null && longitude !== undefined) {
      setManualLngInput(String(longitude));
    }
  }, [latitude, longitude]);

  const fallbackCityCenter = useMemo(() => {
    const cityMatch = findCityByMosqueProfile(cityHint, provinceHint);
    return cityMatch
      ? { latitude: cityMatch.latitude, longitude: cityMatch.longitude }
      : { latitude: -7.9839, longitude: 112.6214 };
  }, [cityHint, provinceHint]);

  const resolvedTz = useMemo(
    () =>
      resolveIndonesiaTimezone({
        latitude,
        longitude,
        province: provinceHint,
        explicitTimezone: timezone,
      }),
    [latitude, longitude, provinceHint, timezone],
  );

  const hasValidCoords =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    isValidGeoCoordinates(latitude, longitude);

  const applyCoordinates = (
    lat: number,
    lng: number,
    urlOverride?: string,
    message?: string,
  ) => {
    const tz = resolveIndonesiaTimezone({
      latitude: lat,
      longitude: lng,
      province: provinceHint,
    });
    const cleanLat = Number(lat.toFixed(6));
    const cleanLng = Number(lng.toFixed(6));
    setManualLatInput(String(cleanLat));
    setManualLngInput(String(cleanLng));
    onChange({
      google_maps_url: urlOverride !== undefined ? urlOverride : googleMapsUrl,
      latitude: cleanLat,
      longitude: cleanLng,
      timezone: tz.iana,
    });
    onConfirmedChange?.(false);
    setStatusMessage({
      type: 'success',
      text:
        message ??
        `Koordinat (${cleanLat}, ${cleanLng}) ditetapkan • Zona Waktu: ${tz.code} (${tz.iana}).`,
    });
  };

  const handleExtractGoogleMaps = async () => {
    const trimmed = googleMapsUrl.trim();
    const check = validateGoogleMapsUrlClient(trimmed);
    if (!check.valid) {
      setStatusMessage({
        type: 'error',
        text: check.error || 'Tautan Google Maps tidak valid.',
      });
      return;
    }

    // 1. Coba parse langsung di client terlebih dahulu (cepat & offline-safe)
    const inlineParsed = parseCoordinatesFromGoogleMapsUrl(trimmed);
    if (inlineParsed) {
      applyCoordinates(
        inlineParsed.latitude,
        inlineParsed.longitude,
        trimmed,
        `Koordinat berhasil diambil dari tautan Google Maps (${inlineParsed.latitude}, ${inlineParsed.longitude}). Silakan periksa pin peta & konfirmasi.`,
      );
      return;
    }

    // 2. Untuk short link (maps.app.goo.gl / goo.gl) atau URL tempat tanpa koordinat eksplisit, resolve aman lewat backend
    setIsResolving(true);
    setStatusMessage(null);
    try {
      const resolved = await prayerApi.resolveGoogleMapsLink(trimmed);
      const placeNote = resolved.place_name ? `Lokasi: ${resolved.place_name} • ` : '';
      applyCoordinates(
        resolved.latitude,
        resolved.longitude,
        trimmed,
        `Short link Google Maps berhasil di-resolve (${resolved.latitude}, ${resolved.longitude}) • ${placeNote}Zona Waktu: ${resolved.timezone_code}.`,
      );
    } catch (err: unknown) {
      const errorText = extractErrorMessage(
        err,
        'Koordinat tidak dapat diekstrak dari tautan tersebut. Silakan pilih pin di peta interaktif atau isi koordinat manual.',
      );
      setStatusMessage({
        type: 'error',
        text: errorText,
      });
    } finally {
      setIsResolving(false);
    }
  };

  const handleApplyManualCoords = () => {
    const parsedLat = Number(manualLatInput.trim().replace(',', '.'));
    const parsedLng = Number(manualLngInput.trim().replace(',', '.'));
    if (!isValidGeoCoordinates(parsedLat, parsedLng)) {
      setStatusMessage({
        type: 'error',
        text: 'Koordinat manual tidak valid. Contoh Indonesia: Latitude -7.952546, Longitude 112.614090.',
      });
      return;
    }
    applyCoordinates(parsedLat, parsedLng);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-emerald-900/15 bg-slate-50/75 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#0B5137]">
            <MapPin className="h-4 w-4 text-[#0B5137]" />
            <span>Titik Lokasi Google Maps &amp; Zona Waktu Masjid</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Jadwal salat masjid di Portal Publik &amp; Dasbor akan mengikuti koordinat serta zona
            waktu masjid ini.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0B5137] px-3 py-1 text-xs font-extrabold text-white">
          <Clock className="h-3.5 w-3.5 text-[#C5A15A]" />
          <span>
            {resolvedTz.code} • {resolvedTz.iana}
          </span>
        </div>
      </div>

      {/* Input Link Google Maps */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            label="Link Lokasi Google Maps"
            value={googleMapsUrl}
            onChange={(e) =>
              onChange({
                google_maps_url: e.target.value,
                latitude,
                longitude,
                timezone: resolvedTz.iana,
              })
            }
            placeholder="Tempel link Google Maps masjid (cth: https://maps.app.goo.gl/... atau https://www.google.com/maps/@-7.952,112.614,17z)"
          />
        </div>
        <Button
          type="button"
          variant="primary"
          onClick={() => void handleExtractGoogleMaps()}
          disabled={isResolving || !googleMapsUrl.trim()}
          className="shrink-0 sm:mb-0.5"
        >
          {isResolving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Link2 className="h-4 w-4" />
          )}
          <span>Ambil Koordinat</span>
        </Button>
      </div>

      {statusMessage && (
        <div
          role={statusMessage.type === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
            statusMessage.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-[#0B5137]'
          }`}
        >
          {statusMessage.type === 'error' ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Alternatif Mode Input: Peta Interaktif vs Koordinat Manual */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setInputMode('map')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              inputMode === 'map'
                ? 'bg-[#0B5137] text-white'
                : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            Pilih Pin di Peta Interaktif
          </button>
          <button
            type="button"
            onClick={() => setInputMode('manual')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              inputMode === 'manual'
                ? 'bg-[#0B5137] text-white'
                : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            Isi Koordinat Manual
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            applyCoordinates(
              fallbackCityCenter.latitude,
              fallbackCityCenter.longitude,
              googleMapsUrl,
              `Pin ditempatkan di pusat ${cityHint || 'wilayah terpilih'}. Anda dapat mengklik peta untuk presisi lokasi masjid.`,
            )
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0B5137] hover:bg-[#E8F4ED]"
        >
          <Crosshair className="h-3.5 w-3.5" />
          <span>Pusatkan Pin ke {cityHint || 'Kota'}</span>
        </button>
      </div>

      {inputMode === 'map' ? (
        <InteractiveOsmMap
          latitude={hasValidCoords ? latitude : null}
          longitude={hasValidCoords ? longitude : null}
          fallbackCenter={fallbackCityCenter}
          mosqueLabel={mosqueLabel}
          onSelectCoordinates={(lat, lng) => applyCoordinates(lat, lng)}
          heightClassName="h-60"
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3 sm:items-end">
          <Input
            label="Latitude"
            value={manualLatInput}
            onChange={(e) => setManualLatInput(e.target.value)}
            placeholder="Contoh: -7.952546"
          />
          <Input
            label="Longitude"
            value={manualLngInput}
            onChange={(e) => setManualLngInput(e.target.value)}
            placeholder="Contoh: 112.614090"
          />
          <Button type="button" variant="secondary" onClick={handleApplyManualCoords}>
            Terapkan Koordinat
          </Button>
        </div>
      )}

      {/* Konfirmasi Pengurus Masjid */}
      {requireConfirmation && (
        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-emerald-200/80 bg-white p-3.5 text-xs text-[#172033]">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => onConfirmedChange?.(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B5137] focus:ring-[#0B5137]"
          />
          <span>
            <strong>Konfirmasi Pengurus:</strong> Saya memverifikasi bahwa titik koordinat{' '}
            {hasValidCoords ? (
              <span className="font-mono font-bold text-[#0B5137]">
                ({(latitude as number).toFixed(5)}, {(longitude as number).toFixed(5)})
              </span>
            ) : (
              <span>dan zona waktu masjid</span>
            )}{' '}
            dengan zona waktu{' '}
            <strong className="text-[#0B5137]">
              {resolvedTz.code} ({resolvedTz.iana})
            </strong>{' '}
            sudah sesuai lokasi fisik masjid.
          </span>
        </label>
      )}
    </div>
  );
};

