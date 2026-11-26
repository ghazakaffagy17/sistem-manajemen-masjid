import React from 'react';

export interface JamaahVisualPanelProps {
  /** Tambahan class opsional untuk penyesuaian ukuran/posisi saat diintegrasikan */
  className?: string;
  /** Path gambar lokal default pada folder public/images */
  imageSrc?: string;
  /** Teks alternatif untuk aksesibilitas gambar */
  alt?: string;
}

/**
 * Komponen panel visual sisi kanan untuk pilihan akses Jamaah di halaman utama.
 * Mempertahankan foto asli interior masjid (ornamen plafon, lampu gantung, jendela lengkung, dan karpet biru) secara proporsional.
 */
export const JamaahVisualPanel: React.FC<JamaahVisualPanelProps> = ({
  className = '',
  imageSrc = '/images/jamaah-panel.jpg',
  alt = 'Interior masjid hangat dan tenang dengan ornamen plafon geometris, lampu gantung, jendela lengkung, dan karpet biru',
}) => {
  return (
    <div
      className={`group relative overflow-hidden rounded-xl bg-[#071e36] shadow-sm ring-1 ring-[#0F6B48]/15 ${className}`.trim()}
    >
      <img
        src={imageSrc}
        alt={alt}
        loading="eager"
        decoding="async"
        className="h-full w-full object-cover object-[50%_52%] transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      />
      {/* Aksen gradasi bawah halus & bingkai dalam agar tampil modern dan menyatu tanpa mengubah foto asli */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-t from-[#041426]/25 via-transparent to-transparent ring-1 ring-inset ring-amber-100/15"
      />
    </div>
  );
};

