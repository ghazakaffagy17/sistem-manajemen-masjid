import React, { useMemo, useRef, useState } from 'react';
import { ExternalLink, MapPin, Minus, Plus } from 'lucide-react';

interface InteractiveOsmMapProps {
  latitude: number | null;
  longitude: number | null;
  fallbackCenter?: { latitude: number; longitude: number };
  mosqueLabel?: string;
  onSelectCoordinates?: (lat: number, lng: number) => void;
  readOnly?: boolean;
  heightClassName?: string;
}

const TILE_SIZE = 256;
const DEFAULT_CENTER = { latitude: -2.5489, longitude: 118.0149 }; // Tengah Nusantara

function lngToWorldX(lng: number, zoom: number): number {
  return ((lng + 180) / 360) * Math.pow(2, zoom) * TILE_SIZE;
}

function latToWorldY(lat: number, zoom: number): number {
  const clampedLat = Math.max(-85, Math.min(85, lat));
  const rad = (clampedLat * Math.PI) / 180;
  const mercN = Math.log(Math.tan(Math.PI / 4 + rad / 2));
  return ((1 - mercN / Math.PI) / 2) * Math.pow(2, zoom) * TILE_SIZE;
}

function worldXToLng(worldX: number, zoom: number): number {
  const lng = (worldX / (Math.pow(2, zoom) * TILE_SIZE)) * 360 - 180;
  return Math.max(-180, Math.min(180, lng));
}

function worldYToLat(worldY: number, zoom: number): number {
  const n = Math.PI - (2 * Math.PI * worldY) / (Math.pow(2, zoom) * TILE_SIZE);
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return Math.max(-85, Math.min(85, lat));
}

export const InteractiveOsmMap: React.FC<InteractiveOsmMapProps> = ({
  latitude,
  longitude,
  fallbackCenter,
  mosqueLabel = 'Titik Lokasi Masjid',
  onSelectCoordinates,
  readOnly = false,
  heightClassName = 'h-64',
}) => {
  const hasPin =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);

  const initialCenter = hasPin
    ? { latitude: latitude as number, longitude: longitude as number }
    : fallbackCenter ?? DEFAULT_CENTER;

  const [zoom, setZoom] = useState<number>(hasPin ? 17 : fallbackCenter ? 12 : 5);
  const [viewCenter, setViewCenter] = useState<{ latitude: number; longitude: number }>(initialCenter);
  const [tileLoadError, setTileLoadError] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startCenter: { latitude: number; longitude: number };
    moved: boolean;
  } | null>(null);

  // Sinkronkan viewCenter jika pin baru datang dari link Google Maps
  const fallbackLat = fallbackCenter?.latitude;
  const fallbackLng = fallbackCenter?.longitude;

  React.useEffect(() => {
    if (hasPin) {
      setViewCenter({ latitude: latitude as number, longitude: longitude as number });
      setZoom((prev) => (prev < 16 ? 17 : prev));
    } else if (fallbackLat !== undefined && fallbackLng !== undefined) {
      setViewCenter({ latitude: fallbackLat, longitude: fallbackLng });
    }
  }, [hasPin, latitude, longitude, fallbackLat, fallbackLng]);

  const centerWorldX = lngToWorldX(viewCenter.longitude, zoom);
  const centerWorldY = latToWorldY(viewCenter.latitude, zoom);

  const tiles = useMemo(() => {
    const centerTileX = Math.floor(centerWorldX / TILE_SIZE);
    const centerTileY = Math.floor(centerWorldY / TILE_SIZE);
    const maxTile = Math.pow(2, zoom);
    const list: Array<{ key: string; url: string; offsetX: number; offsetY: number }> = [];

    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const tx = ((centerTileX + dx) % maxTile + maxTile) % maxTile;
        const ty = centerTileY + dy;
        if (ty < 0 || ty >= maxTile) continue;
        list.push({
          key: `${zoom}-${tx}-${ty}`,
          url: `https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`,
          offsetX: (centerTileX + dx) * TILE_SIZE - centerWorldX,
          offsetY: (centerTileY + dy) * TILE_SIZE - centerWorldY,
        });
      }
    }
    return list;
  }, [centerWorldX, centerWorldY, zoom]);

  const pinOffset = useMemo(() => {
    if (!hasPin) return null;
    return {
      dx: lngToWorldX(longitude as number, zoom) - centerWorldX,
      dy: latToWorldY(latitude as number, zoom) - centerWorldY,
    };
  }, [hasPin, latitude, longitude, zoom, centerWorldX, centerWorldY]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (readOnly) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startCenter: viewCenter,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag?.active) return;
    const deltaX = e.clientX - drag.startX;
    const deltaY = e.clientY - drag.startY;
    if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
      drag.moved = true;
      const nextLng = worldXToLng(lngToWorldX(drag.startCenter.longitude, zoom) - deltaX, zoom);
      const nextLat = worldYToLat(latToWorldY(drag.startCenter.latitude, zoom) - deltaY, zoom);
      setViewCenter({ latitude: nextLat, longitude: nextLng });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    dragStateRef.current = null;
    if (readOnly || !onSelectCoordinates) return;
    if (drag?.moved) return;

    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);

    const clickedLng = Number(worldXToLng(centerWorldX + relX, zoom).toFixed(6));
    const clickedLat = Number(worldYToLat(centerWorldY + relY, zoom).toFixed(6));
    onSelectCoordinates(clickedLat, clickedLng);
  };

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        role={readOnly ? 'img' : 'application'}
        aria-label={
          readOnly
            ? `Pratinjau peta lokasi ${mosqueLabel}`
            : 'Peta interaktif — klik area peta untuk menempatkan pin masjid'
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          dragStateRef.current = null;
        }}
        className={`relative w-full select-none overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${heightClassName} ${
          readOnly ? 'cursor-default' : 'cursor-crosshair'
        }`}
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(11, 81, 55, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(11, 81, 55, 0.08) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      >
        {/* Tile Layer */}
        {!tileLoadError &&
          tiles.map((tile) => (
            <img
              key={tile.key}
              src={tile.url}
              alt=""
              draggable={false}
              onError={() => setTileLoadError(true)}
              className="pointer-events-none absolute h-[256px] w-[256px] max-w-none"
              style={{
                left: `calc(50% + ${tile.offsetX}px)`,
                top: `calc(50% + ${tile.offsetY}px)`,
              }}
            />
          ))}

        {/* Pin Lokasi Masjid */}
        {pinOffset && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full"
            style={{
              left: `calc(50% + ${pinOffset.dx}px)`,
              top: `calc(50% + ${pinOffset.dy}px)`,
            }}
          >
            <div className="flex flex-col items-center">
              <div className="mb-1 whitespace-nowrap rounded-lg bg-[#0B5137] px-2.5 py-1 text-[11px] font-bold text-white shadow-md">
                {mosqueLabel}
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#0B5137] text-white shadow-lg">
                <MapPin className="h-5 w-5" />
              </div>
            </div>
          </div>
        )}

        {/* Kontrol Zoom */}
        <div
          className="absolute right-3 top-3 z-20 flex flex-col gap-1 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-sm backdrop-blur-sm"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            aria-label="Perbesar peta"
            onClick={() => setZoom((z) => Math.min(18, z + 1))}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#172033] hover:bg-slate-100"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Perkecil peta"
            onClick={() => setZoom((z) => Math.max(4, z - 1))}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#172033] hover:bg-slate-100"
          >
            <Minus className="h-4 w-4" />
          </button>
        </div>

        {/* Badge Petunjuk / Atribusi OSM */}
        <div className="pointer-events-none absolute bottom-2 left-2 right-2 z-20 flex flex-wrap items-center justify-between gap-2">
          {!readOnly && (
            <span className="rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#172033] shadow-sm backdrop-blur-sm">
              Klik pada peta untuk memindahkan pin lokasi masjid
            </span>
          )}
          <span className="ml-auto rounded-md bg-white/85 px-2 py-0.5 text-[10px] font-medium text-[#64748B]">
            © OpenStreetMap
          </span>
        </div>
      </div>

      {hasPin && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <span className="font-mono font-semibold text-[#172033]">
            Koordinat Pin: {(latitude as number).toFixed(6)}, {(longitude as number).toFixed(6)}
          </span>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-[#0B5137] hover:underline"
          >
            <span>Buka di Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}
    </div>
  );
};

