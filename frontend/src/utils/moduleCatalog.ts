import type { SystemModule } from '@/types';

const MODULE_FEATURES_CATALOG: Record<string, string[]> = {
  FINANCE: [
    'Pencatatan kas pemasukan infaq, sedekah & zakat',
    'Pencatatan pengeluaran operasional & santunan',
    'Ringkasan saldo real-time & transparansi kas',
  ],
  ACTIVITIES: [
    'Kalender, manajemen kegiatan & jadwal kajian masjid terpadu',
    'Penetapan pemateri/ustadz, kategori kajian/acara, lokasi & target audiens',
    'Status otomatis sesuai jadwal jam, fitur pembatalan & pendaftaran online Jamaah',
  ],
  PUBLIC_INFO: [
    'Publikasi profil resmi masjid beserta QRIS donasi',
    'Penerbitan pengumuman & berita prioritas (Pinned)',
    'Akses informasi terbuka tanpa login melalui Portal Tamu',
  ],
  SCHEDULES: [
    'Penjadwalan petugas Imam & Muazin per waktu sholat',
    'Pencegahan otomatis bentrok jadwal pada tanggal sama',
    'Status kehadiran & riwayat pergantian petugas',
  ],
  STUDY: [
    'Jadwal kajian tematik, tafsir & pembinaan umat',
    'Manajemen Ustadz/narasumber, jam & lokasi ruang',
    'Pemicu notifikasi otomatis ke Jamaah pengikut',
  ],
  ZAKAT: [
    'Pencatatan penerimaan amil zakat fitrah & zakat maal',
    'Rekap distribusi fidyah, infaq & mustahik terarah',
    'Laporan tematik akuntabilitas sosial masjid',
  ],
  INVENTORY: [
    'Pendataan aset fisik & sarana prasarana masjid',
    'Pemantauan kondisi inventaris & jadwal perawatan',
    'Pelacakan penanggung jawab penggunaan barang',
  ],
  NEWS: [
    'Publikasi artikel nasihat Islami & ringkasan ceramah dengan dukungan foto',
    'Berita seputar dunia masjid & keislaman untuk jamaah terdaftar',
    'Monitoring & rekap konten lintas masjid pada panel Admin Platform',
  ],
};

export function enrichSystemModule(raw: Record<string, unknown>): SystemModule {
  const code = String(raw.code ?? '').toUpperCase();
  const id = String(raw.id ?? '');
  const features = Array.isArray(raw.features_included)
    ? (raw.features_included as string[])
    : MODULE_FEATURES_CATALOG[code] ?? [
        String(raw.description ?? 'Fitur operasional modul terpadu'),
      ];

  return {
    id,
    code,
    name: String(raw.name ?? 'Modul Sistem'),
    description: String(raw.description ?? ''),
    category: String(raw.category ?? 'Core Operasional'),
    icon_name: String(raw.icon_name ?? raw.icon ?? 'widgets'),
    features_included: features,
    is_system_core:
      raw.is_system_core === true ||
      raw.is_system_core === 1 ||
      raw.is_system_core === '1',
    sort_order: typeof raw.sort_order === 'number' ? raw.sort_order : 0,
  };
}
