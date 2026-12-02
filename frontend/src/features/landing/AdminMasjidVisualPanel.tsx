import React from 'react';

export interface AdminMasjidVisualPanelProps {
  /** Tambahan class opsional untuk penyesuaian ukuran/posisi saat diintegrasikan */
  className?: string;
  /** Path gambar lokal default pada folder public/images */
  imageSrc?: string;
  /** Teks alternatif untuk aksesibilitas gambar */
  alt?: string;
}

/**
 * Komponen panel visual sisi kanan untuk pilihan akses Admin Masjid di halaman utama.
 * Mempertahankan foto asli masjid (menara, kubah, bulan sabit, dan langit senja) secara proporsional.
 */
export const AdminMasjidVisualPanel: React.FC<AdminMasjidVisualPanelProps> = ({
  className = '',
  imageSrc = '/images/admin-masjid-panel.jpg',
  alt = 'Arsitektur masjid dengan menara, kubah bercahaya hangat, dan bulan sabit di langit senja',
}) => {
  return (
    <div
      className={`group relative overflow-hidden rounded-xl bg-[#042b33] shadow-sm ring-1 ring-[#0B5137]/15 ${className}`.trim()}
    >
      <img
        src={imageSrc}
        alt={alt}
        loading="eager"
        decoding="async"
        className="h-full w-full object-cover object-[50%_62%] transition-transform duration-500 ease-out group-hover:scale-[1.02]"
      />
      {/* Aksen gradasi bawah halus & bingkai dalam agar menyatu elegan tanpa mengubah identitas foto asli */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-t from-[#03252c]/30 via-transparent to-transparent ring-1 ring-inset ring-white/10"
      />
    </div>
  );
};

