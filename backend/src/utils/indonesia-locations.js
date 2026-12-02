/**
 * Katalog Kota/Kabupaten di Seluruh Indonesia beserta Zona Waktu IANA (WIB/WITA/WIT)
 * serta utilitas penentuan zona waktu berbasis batas geografis koordinat & provinsi.
 */

const TIMEZONE_META = {
  'Asia/Jakarta': {
    iana: 'Asia/Jakarta',
    code: 'WIB',
    utcOffset: '+07:00',
    utcOffsetHours: 7,
  },
  'Asia/Makassar': {
    iana: 'Asia/Makassar',
    code: 'WITA',
    utcOffset: '+08:00',
    utcOffsetHours: 8,
  },
  'Asia/Jayapura': {
    iana: 'Asia/Jayapura',
    code: 'WIT',
    utcOffset: '+09:00',
    utcOffsetHours: 9,
  },
};

// 120+ Kota & Kabupaten Indonesia mencakup 38 provinsi (WIB, WITA, WIT)
const INDONESIAN_CITIES = [
  // === ACEH & SUMATERA (WIB) ===
  { city: 'Kota Banda Aceh', province: 'Aceh', latitude: 5.5483, longitude: 95.3238, timezone: 'Asia/Jakarta' },
  { city: 'Kota Lhokseumawe', province: 'Aceh', latitude: 5.1801, longitude: 97.1507, timezone: 'Asia/Jakarta' },
  { city: 'Kota Sabang', province: 'Aceh', latitude: 5.8933, longitude: 95.3214, timezone: 'Asia/Jakarta' },
  { city: 'Kota Medan', province: 'Sumatera Utara', latitude: 3.5952, longitude: 98.6722, timezone: 'Asia/Jakarta' },
  { city: 'Kota Binjai', province: 'Sumatera Utara', latitude: 3.6001, longitude: 98.4854, timezone: 'Asia/Jakarta' },
  { city: 'Kota Pematangsiantar', province: 'Sumatera Utara', latitude: 2.9595, longitude: 99.0687, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Deli Serdang', province: 'Sumatera Utara', latitude: 3.5567, longitude: 98.8758, timezone: 'Asia/Jakarta' },
  { city: 'Kota Padang', province: 'Sumatera Barat', latitude: -0.9471, longitude: 100.4172, timezone: 'Asia/Jakarta' },
  { city: 'Kota Bukittinggi', province: 'Sumatera Barat', latitude: -0.3056, longitude: 100.3692, timezone: 'Asia/Jakarta' },
  { city: 'Kota Pekanbaru', province: 'Riau', latitude: 0.5071, longitude: 101.4478, timezone: 'Asia/Jakarta' },
  { city: 'Kota Dumai', province: 'Riau', latitude: 1.6671, longitude: 101.4432, timezone: 'Asia/Jakarta' },
  { city: 'Kota Batam', province: 'Kepulauan Riau', latitude: 1.0456, longitude: 104.0305, timezone: 'Asia/Jakarta' },
  { city: 'Kota Tanjungpinang', province: 'Kepulauan Riau', latitude: 0.9168, longitude: 104.4433, timezone: 'Asia/Jakarta' },
  { city: 'Kota Jambi', province: 'Jambi', latitude: -1.6101, longitude: 103.6131, timezone: 'Asia/Jakarta' },
  { city: 'Kota Palembang', province: 'Sumatera Selatan', latitude: -2.9761, longitude: 104.7754, timezone: 'Asia/Jakarta' },
  { city: 'Kota Lubuklinggau', province: 'Sumatera Selatan', latitude: -3.2967, longitude: 102.8617, timezone: 'Asia/Jakarta' },
  { city: 'Kota Pangkalpinang', province: 'Kepulauan Bangka Belitung', latitude: -2.1316, longitude: 106.1169, timezone: 'Asia/Jakarta' },
  { city: 'Kota Bengkulu', province: 'Bengkulu', latitude: -3.7928, longitude: 102.2608, timezone: 'Asia/Jakarta' },
  { city: 'Kota Bandar Lampung', province: 'Lampung', latitude: -5.3971, longitude: 105.2668, timezone: 'Asia/Jakarta' },
  { city: 'Kota Metro', province: 'Lampung', latitude: -5.1131, longitude: 105.3067, timezone: 'Asia/Jakarta' },

  // === JAWA (WIB) ===
  { city: 'Jakarta Pusat', province: 'DKI Jakarta', latitude: -6.1865, longitude: 106.8341, timezone: 'Asia/Jakarta' },
  { city: 'Jakarta Selatan', province: 'DKI Jakarta', latitude: -6.2615, longitude: 106.8106, timezone: 'Asia/Jakarta' },
  { city: 'Jakarta Barat', province: 'DKI Jakarta', latitude: -6.1674, longitude: 106.7637, timezone: 'Asia/Jakarta' },
  { city: 'Jakarta Timur', province: 'DKI Jakarta', latitude: -6.225, longitude: 106.9004, timezone: 'Asia/Jakarta' },
  { city: 'Jakarta Utara', province: 'DKI Jakarta', latitude: -6.1384, longitude: 106.8639, timezone: 'Asia/Jakarta' },
  { city: 'Kota Tangerang', province: 'Banten', latitude: -6.1702, longitude: 106.6403, timezone: 'Asia/Jakarta' },
  { city: 'Kota Tangerang Selatan', province: 'Banten', latitude: -6.2886, longitude: 106.7179, timezone: 'Asia/Jakarta' },
  { city: 'Kota Serang', province: 'Banten', latitude: -6.1104, longitude: 106.164, timezone: 'Asia/Jakarta' },
  { city: 'Kota Cilegon', province: 'Banten', latitude: -6.0023, longitude: 106.0112, timezone: 'Asia/Jakarta' },
  { city: 'Kota Bandung', province: 'Jawa Barat', latitude: -6.9175, longitude: 107.6191, timezone: 'Asia/Jakarta' },
  { city: 'Kota Bogor', province: 'Jawa Barat', latitude: -6.5971, longitude: 106.806, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Bogor', province: 'Jawa Barat', latitude: -6.4797, longitude: 106.8249, timezone: 'Asia/Jakarta' },
  { city: 'Kota Bekasi', province: 'Jawa Barat', latitude: -6.2383, longitude: 106.9756, timezone: 'Asia/Jakarta' },
  { city: 'Kota Depok', province: 'Jawa Barat', latitude: -6.4025, longitude: 106.7942, timezone: 'Asia/Jakarta' },
  { city: 'Kota Cimahi', province: 'Jawa Barat', latitude: -6.8722, longitude: 107.5425, timezone: 'Asia/Jakarta' },
  { city: 'Kota Cirebon', province: 'Jawa Barat', latitude: -6.732, longitude: 108.5523, timezone: 'Asia/Jakarta' },
  { city: 'Kota Tasikmalaya', province: 'Jawa Barat', latitude: -7.3274, longitude: 108.2207, timezone: 'Asia/Jakarta' },
  { city: 'Kota Sukabumi', province: 'Jawa Barat', latitude: -6.9277, longitude: 106.93, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Garut', province: 'Jawa Barat', latitude: -7.2279, longitude: 107.9087, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Karawang', province: 'Jawa Barat', latitude: -6.3227, longitude: 107.3376, timezone: 'Asia/Jakarta' },
  { city: 'Kota Semarang', province: 'Jawa Tengah', latitude: -6.9667, longitude: 110.4167, timezone: 'Asia/Jakarta' },
  { city: 'Kota Surakarta', province: 'Jawa Tengah', latitude: -7.5755, longitude: 110.8243, timezone: 'Asia/Jakarta' },
  { city: 'Kota Magelang', province: 'Jawa Tengah', latitude: -7.4797, longitude: 110.2177, timezone: 'Asia/Jakarta' },
  { city: 'Kota Pekalongan', province: 'Jawa Tengah', latitude: -6.8898, longitude: 109.6746, timezone: 'Asia/Jakarta' },
  { city: 'Kota Tegal', province: 'Jawa Tengah', latitude: -6.8694, longitude: 109.1402, timezone: 'Asia/Jakarta' },
  { city: 'Kota Salatiga', province: 'Jawa Tengah', latitude: -7.3305, longitude: 110.5084, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Banyumas', province: 'Jawa Tengah', latitude: -7.4314, longitude: 109.2478, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Kudus', province: 'Jawa Tengah', latitude: -6.8048, longitude: 110.8405, timezone: 'Asia/Jakarta' },
  { city: 'Kota Yogyakarta', province: 'DI Yogyakarta', latitude: -7.7956, longitude: 110.3695, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Sleman', province: 'DI Yogyakarta', latitude: -7.7161, longitude: 110.3556, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Bantul', province: 'DI Yogyakarta', latitude: -7.8881, longitude: 110.3289, timezone: 'Asia/Jakarta' },
  { city: 'Kota Malang', province: 'Jawa Timur', latitude: -7.9839, longitude: 112.6214, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Malang', province: 'Jawa Timur', latitude: -8.1319, longitude: 112.5734, timezone: 'Asia/Jakarta' },
  { city: 'Kota Batu', province: 'Jawa Timur', latitude: -7.8671, longitude: 112.5239, timezone: 'Asia/Jakarta' },
  { city: 'Kota Surabaya', province: 'Jawa Timur', latitude: -7.2575, longitude: 112.7521, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Sidoarjo', province: 'Jawa Timur', latitude: -7.4478, longitude: 112.7183, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Gresik', province: 'Jawa Timur', latitude: -7.1566, longitude: 112.6555, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Jombang', province: 'Jawa Timur', latitude: -7.5468, longitude: 112.2331, timezone: 'Asia/Jakarta' },
  { city: 'Kota Kediri', province: 'Jawa Timur', latitude: -7.848, longitude: 112.0178, timezone: 'Asia/Jakarta' },
  { city: 'Kota Blitar', province: 'Jawa Timur', latitude: -8.0955, longitude: 112.1609, timezone: 'Asia/Jakarta' },
  { city: 'Kota Madiun', province: 'Jawa Timur', latitude: -7.6298, longitude: 111.5239, timezone: 'Asia/Jakarta' },
  { city: 'Kota Mojokerto', province: 'Jawa Timur', latitude: -7.4722, longitude: 112.4336, timezone: 'Asia/Jakarta' },
  { city: 'Kota Pasuruan', province: 'Jawa Timur', latitude: -7.6453, longitude: 112.9075, timezone: 'Asia/Jakarta' },
  { city: 'Kota Probolinggo', province: 'Jawa Timur', latitude: -7.7543, longitude: 113.2159, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Jember', province: 'Jawa Timur', latitude: -8.1845, longitude: 113.6681, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Banyuwangi', province: 'Jawa Timur', latitude: -8.2192, longitude: 114.3691, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Pamekasan', province: 'Jawa Timur', latitude: -7.1568, longitude: 113.4746, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Sumenep', province: 'Jawa Timur', latitude: -7.0083, longitude: 113.8588, timezone: 'Asia/Jakarta' },

  // === KALIMANTAN BARAT & TENGAH (WIB) ===
  { city: 'Kota Pontianak', province: 'Kalimantan Barat', latitude: -0.0263, longitude: 109.3425, timezone: 'Asia/Jakarta' },
  { city: 'Kota Singkawang', province: 'Kalimantan Barat', latitude: 0.9093, longitude: 108.9844, timezone: 'Asia/Jakarta' },
  { city: 'Kota Palangka Raya', province: 'Kalimantan Tengah', latitude: -2.2136, longitude: 113.9108, timezone: 'Asia/Jakarta' },
  { city: 'Kabupaten Kotawaringin Timur', province: 'Kalimantan Tengah', latitude: -2.5365, longitude: 112.9506, timezone: 'Asia/Jakarta' },

  // === KALIMANTAN SELATAN, TIMUR, UTARA (WITA) ===
  { city: 'Kota Banjarmasin', province: 'Kalimantan Selatan', latitude: -3.3194, longitude: 114.5908, timezone: 'Asia/Makassar' },
  { city: 'Kota Banjarbaru', province: 'Kalimantan Selatan', latitude: -3.4572, longitude: 114.8103, timezone: 'Asia/Makassar' },
  { city: 'Kota Balikpapan', province: 'Kalimantan Timur', latitude: -1.2379, longitude: 116.8529, timezone: 'Asia/Makassar' },
  { city: 'Kota Samarinda', province: 'Kalimantan Timur', latitude: -0.5022, longitude: 117.1536, timezone: 'Asia/Makassar' },
  { city: 'Kota Bontang', province: 'Kalimantan Timur', latitude: 0.1333, longitude: 117.5, timezone: 'Asia/Makassar' },
  { city: 'Ibu Kota Nusantara (Sepaku)', province: 'Kalimantan Timur', latitude: -0.973, longitude: 116.709, timezone: 'Asia/Makassar' },
  { city: 'Kota Tarakan', province: 'Kalimantan Utara', latitude: 3.3274, longitude: 117.5785, timezone: 'Asia/Makassar' },
  { city: 'Kabupaten Bulungan', province: 'Kalimantan Utara', latitude: 2.838, longitude: 117.365, timezone: 'Asia/Makassar' },

  // === BALI, NTB, NTT (WITA) ===
  { city: 'Kota Denpasar', province: 'Bali', latitude: -8.6705, longitude: 115.2126, timezone: 'Asia/Makassar' },
  { city: 'Kabupaten Badung', province: 'Bali', latitude: -8.5819, longitude: 115.1771, timezone: 'Asia/Makassar' },
  { city: 'Kabupaten Gianyar', province: 'Bali', latitude: -8.5449, longitude: 115.3255, timezone: 'Asia/Makassar' },
  { city: 'Kabupaten Buleleng', province: 'Bali', latitude: -8.112, longitude: 115.0882, timezone: 'Asia/Makassar' },
  { city: 'Kota Mataram', province: 'Nusa Tenggara Barat', latitude: -8.5833, longitude: 116.1167, timezone: 'Asia/Makassar' },
  { city: 'Kota Bima', province: 'Nusa Tenggara Barat', latitude: -8.46, longitude: 118.7267, timezone: 'Asia/Makassar' },
  { city: 'Kabupaten Lombok Tengah', province: 'Nusa Tenggara Barat', latitude: -8.7064, longitude: 116.2725, timezone: 'Asia/Makassar' },
  { city: 'Kota Kupang', province: 'Nusa Tenggara Timur', latitude: -10.1772, longitude: 123.607, timezone: 'Asia/Makassar' },
  { city: 'Kabupaten Manggarai Barat (Labuan Bajo)', province: 'Nusa Tenggara Timur', latitude: -8.4964, longitude: 119.8877, timezone: 'Asia/Makassar' },
  { city: 'Kabupaten Ende', province: 'Nusa Tenggara Timur', latitude: -8.8432, longitude: 121.6623, timezone: 'Asia/Makassar' },

  // === SULAWESI (WITA) ===
  { city: 'Kota Makassar', province: 'Sulawesi Selatan', latitude: -5.1477, longitude: 119.4327, timezone: 'Asia/Makassar' },
  { city: 'Kabupaten Gowa', province: 'Sulawesi Selatan', latitude: -5.2073, longitude: 119.4487, timezone: 'Asia/Makassar' },
  { city: 'Kota Parepare', province: 'Sulawesi Selatan', latitude: -4.0135, longitude: 119.6255, timezone: 'Asia/Makassar' },
  { city: 'Kota Palopo', province: 'Sulawesi Selatan', latitude: -2.9925, longitude: 120.1969, timezone: 'Asia/Makassar' },
  { city: 'Kabupaten Bone', province: 'Sulawesi Selatan', latitude: -4.5386, longitude: 120.3279, timezone: 'Asia/Makassar' },
  { city: 'Kota Kendari', province: 'Sulawesi Tenggara', latitude: -3.9985, longitude: 122.513, timezone: 'Asia/Makassar' },
  { city: 'Kota Baubau', province: 'Sulawesi Tenggara', latitude: -5.4633, longitude: 122.602, timezone: 'Asia/Makassar' },
  { city: 'Kota Palu', province: 'Sulawesi Tengah', latitude: -0.9003, longitude: 119.878, timezone: 'Asia/Makassar' },
  { city: 'Kabupaten Mamuju', province: 'Sulawesi Barat', latitude: -2.677, longitude: 118.887, timezone: 'Asia/Makassar' },
  { city: 'Kota Gorontalo', province: 'Gorontalo', latitude: 0.5435, longitude: 123.0568, timezone: 'Asia/Makassar' },
  { city: 'Kota Manado', province: 'Sulawesi Utara', latitude: 1.4748, longitude: 124.8421, timezone: 'Asia/Makassar' },
  { city: 'Kota Bitung', province: 'Sulawesi Utara', latitude: 1.4404, longitude: 125.1217, timezone: 'Asia/Makassar' },
  { city: 'Kota Tomohon', province: 'Sulawesi Utara', latitude: 1.3232, longitude: 124.8407, timezone: 'Asia/Makassar' },

  // === MALUKU & PAPUA (WIT) ===
  { city: 'Kota Ambon', province: 'Maluku', latitude: -3.6954, longitude: 128.1814, timezone: 'Asia/Jayapura' },
  { city: 'Kota Tual', province: 'Maluku', latitude: -5.6317, longitude: 132.7478, timezone: 'Asia/Jayapura' },
  { city: 'Kabupaten Maluku Tengah', province: 'Maluku', latitude: -3.3016, longitude: 128.9675, timezone: 'Asia/Jayapura' },
  { city: 'Kota Ternate', province: 'Maluku Utara', latitude: 0.7893, longitude: 127.3776, timezone: 'Asia/Jayapura' },
  { city: 'Kota Tidore Kepulauan', province: 'Maluku Utara', latitude: 0.6789, longitude: 127.4017, timezone: 'Asia/Jayapura' },
  { city: 'Kabupaten Halmahera Utara', province: 'Maluku Utara', latitude: 1.7278, longitude: 127.9972, timezone: 'Asia/Jayapura' },
  { city: 'Kota Jayapura', province: 'Papua', latitude: -2.5337, longitude: 140.7181, timezone: 'Asia/Jayapura' },
  { city: 'Kabupaten Jayapura', province: 'Papua', latitude: -2.5675, longitude: 140.5174, timezone: 'Asia/Jayapura' },
  { city: 'Kabupaten Biak Numfor', province: 'Papua', latitude: -1.1767, longitude: 136.0825, timezone: 'Asia/Jayapura' },
  { city: 'Kabupaten Merauke', province: 'Papua Selatan', latitude: -8.4932, longitude: 140.4018, timezone: 'Asia/Jayapura' },
  { city: 'Kabupaten Mimika (Timika)', province: 'Papua Tengah', latitude: -4.5468, longitude: 136.887, timezone: 'Asia/Jayapura' },
  { city: 'Kabupaten Nabire', province: 'Papua Tengah', latitude: -3.3667, longitude: 135.4833, timezone: 'Asia/Jayapura' },
  { city: 'Kabupaten Jayawijaya (Wamena)', province: 'Papua Pegunungan', latitude: -4.0983, longitude: 138.9486, timezone: 'Asia/Jayapura' },
  { city: 'Kota Sorong', province: 'Papua Barat Daya', latitude: -0.8762, longitude: 131.2558, timezone: 'Asia/Jayapura' },
  { city: 'Kabupaten Manokwari', province: 'Papua Barat', latitude: -0.8615, longitude: 134.062, timezone: 'Asia/Jayapura' },
  { city: 'Kabupaten Fakfak', province: 'Papua Barat', latitude: -2.9269, longitude: 132.2974, timezone: 'Asia/Jayapura' },
];

const PROVINCE_TIMEZONE_MAP = {
  // WIB (Asia/Jakarta)
  aceh: 'Asia/Jakarta',
  'nanggroe aceh darussalam': 'Asia/Jakarta',
  'sumatera utara': 'Asia/Jakarta',
  'sumatra utara': 'Asia/Jakarta',
  'sumatera barat': 'Asia/Jakarta',
  'sumatra barat': 'Asia/Jakarta',
  riau: 'Asia/Jakarta',
  'kepulauan riau': 'Asia/Jakarta',
  jambi: 'Asia/Jakarta',
  'sumatera selatan': 'Asia/Jakarta',
  'sumatra selatan': 'Asia/Jakarta',
  'kepulauan bangka belitung': 'Asia/Jakarta',
  'bangka belitung': 'Asia/Jakarta',
  bengkulu: 'Asia/Jakarta',
  lampung: 'Asia/Jakarta',
  'dki jakarta': 'Asia/Jakarta',
  jakarta: 'Asia/Jakarta',
  banten: 'Asia/Jakarta',
  'jawa barat': 'Asia/Jakarta',
  'jawa tengah': 'Asia/Jakarta',
  'di yogyakarta': 'Asia/Jakarta',
  'daerah istimewa yogyakarta': 'Asia/Jakarta',
  yogyakarta: 'Asia/Jakarta',
  'jawa timur': 'Asia/Jakarta',
  'kalimantan barat': 'Asia/Jakarta',
  'kalimantan tengah': 'Asia/Jakarta',

  // WITA (Asia/Makassar)
  'kalimantan selatan': 'Asia/Makassar',
  'kalimantan timur': 'Asia/Makassar',
  'kalimantan utara': 'Asia/Makassar',
  bali: 'Asia/Makassar',
  'nusa tenggara barat': 'Asia/Makassar',
  ntb: 'Asia/Makassar',
  'nusa tenggara timur': 'Asia/Makassar',
  ntt: 'Asia/Makassar',
  'sulawesi utara': 'Asia/Makassar',
  gorontalo: 'Asia/Makassar',
  'sulawesi tengah': 'Asia/Makassar',
  'sulawesi barat': 'Asia/Makassar',
  'sulawesi selatan': 'Asia/Makassar',
  'sulawesi tenggara': 'Asia/Makassar',

  // WIT (Asia/Jayapura)
  maluku: 'Asia/Jayapura',
  'maluku utara': 'Asia/Jayapura',
  papua: 'Asia/Jayapura',
  'papua barat': 'Asia/Jayapura',
  'papua barat daya': 'Asia/Jayapura',
  'papua selatan': 'Asia/Jayapura',
  'papua tengah': 'Asia/Jayapura',
  'papua pegunungan': 'Asia/Jayapura',
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Menentukan zona waktu IANA Indonesia (WIB / WITA / WIT) berbasis koordinat geografis,
 * kemudian nama provinsi, kemudian fallback eksplisit jika tersedia.
 */
function resolveIndonesiaTimezone({ latitude, longitude, province, explicitTimezone } = {}) {
  const lat = typeof latitude === 'number' ? latitude : Number(latitude);
  const lng = typeof longitude === 'number' ? longitude : Number(longitude);
  const hasCoords =
    latitude !== null &&
    latitude !== undefined &&
    longitude !== null &&
    longitude !== undefined &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180;

  if (hasCoords) {
    // WIT: Maluku, Maluku Utara, seluruh Pulau Papua
    if (lng >= 127.15 || (lng >= 125.8 && lat >= -8.0 && lat <= -1.0)) {
      return TIMEZONE_META['Asia/Jayapura'];
    }

    // WITA: Kalimantan Timur/Utara/Selatan, Sulawesi, Bali, NTB, NTT
    if (lat < -7.6) {
      // Bali mulai selat Bali ~114.43E ke timur -> WITA; Banyuwangi ~114.37E -> WIB
      if (lng >= 114.42) {
        return TIMEZONE_META['Asia/Makassar'];
      }
      return TIMEZONE_META['Asia/Jakarta'];
    }

    // Pulau Madura & Kangean (-7.6.. -6.4, lng < 116.3) tetap WIB (Jawa Timur)
    if (lat >= -7.6 && lat <= -6.4 && lng < 116.3) {
      return TIMEZONE_META['Asia/Jakarta'];
    }

    // Sulawesi, Kaltim, Kaltara (>= 115.8E) serta Kalsel (-4.2..-1.8, >= 114.35E) -> WITA
    // Palangka Raya (-2.21, 113.91) tetap WIB (< 114.35E)
    if (lng >= 115.8 || (lat >= -4.2 && lat <= -1.8 && lng >= 114.35)) {
      return TIMEZONE_META['Asia/Makassar'];
    }

    return TIMEZONE_META['Asia/Jakarta'];
  }

  if (province && typeof province === 'string') {
    const cleanProv = province.trim().toLowerCase();
    if (PROVINCE_TIMEZONE_MAP[cleanProv]) {
      return TIMEZONE_META[PROVINCE_TIMEZONE_MAP[cleanProv]];
    }
    for (const [key, iana] of Object.entries(PROVINCE_TIMEZONE_MAP)) {
      if (cleanProv.includes(key)) {
        return TIMEZONE_META[iana];
      }
    }
  }

  if (explicitTimezone && TIMEZONE_META[explicitTimezone]) {
    return TIMEZONE_META[explicitTimezone];
  }

  return TIMEZONE_META['Asia/Jakarta'];
}

function searchIndonesianCities(queryText = '', limit = 30) {
  const q = String(queryText || '').trim().toLowerCase();
  const max = Math.max(1, Math.min(200, Number(limit) || 30));
  const filtered = !q
    ? INDONESIAN_CITIES
    : INDONESIAN_CITIES.filter(
        (item) =>
          item.city.toLowerCase().includes(q) ||
          item.province.toLowerCase().includes(q) ||
          (TIMEZONE_META[item.timezone]?.code || '').toLowerCase() === q,
      );

  return filtered.slice(0, max).map((item) => ({
    ...item,
    timezoneCode: TIMEZONE_META[item.timezone].code,
  }));
}

function findNearestIndonesianCity(latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  let nearest = null;
  let bestDist = Infinity;
  for (const item of INDONESIAN_CITIES) {
    const dist = haversineKm(lat, lng, item.latitude, item.longitude);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = item;
    }
  }
  if (!nearest) return null;
  return {
    ...nearest,
    distanceKm: Math.round(bestDist * 10) / 10,
    timezoneMeta: TIMEZONE_META[nearest.timezone],
  };
}

function normalizeCityToken(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/\b(kota|kabupaten|kab\.?|adm\.?)\b/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findIndonesianCityByName(cityName, provinceName) {
  const targetCity = normalizeCityToken(cityName);
  const targetProv = normalizeCityToken(provinceName);
  if (!targetCity && !targetProv) return null;

  if (targetCity) {
    const exactMatch = INDONESIAN_CITIES.find(
      (item) =>
        item.city.toLowerCase() === String(cityName || '').trim().toLowerCase() ||
        normalizeCityToken(item.city) === targetCity,
    );
    if (exactMatch) return exactMatch;

    const partialMatch = INDONESIAN_CITIES.find((item) => {
      const normalizedItem = normalizeCityToken(item.city);
      return normalizedItem.includes(targetCity) || targetCity.includes(normalizedItem);
    });
    if (partialMatch) return partialMatch;
  }

  if (targetProv) {
    const provMatch = INDONESIAN_CITIES.find(
      (item) =>
        normalizeCityToken(item.province) === targetProv ||
        normalizeCityToken(item.province).includes(targetProv),
    );
    if (provMatch) return provMatch;
  }

  return null;
}

module.exports = {
  TIMEZONE_META,
  INDONESIAN_CITIES,
  PROVINCE_TIMEZONE_MAP,
  resolveIndonesiaTimezone,
  searchIndonesianCities,
  findNearestIndonesianCity,
  findIndonesianCityByName,
};

