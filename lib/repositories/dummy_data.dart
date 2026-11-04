import 'package:flutter/material.dart';
import '../models/mosque_model.dart';
import '../models/user_model.dart';
import '../models/system_module_model.dart';
import '../models/activity_model.dart';
import '../models/finance_model.dart';
import '../models/announcement_model.dart';

/// Data Awal Dummy untuk Demonstrasi Sistem Manajemen Multi-Masjid
class DummyData {
  // 1. Data 3 Masjid dengan Tipe Berbeda (Umum, Kampus, Pesantren)
  static List<MosqueModel> initialMosques = [
    MosqueModel(
      id: 'msq_01',
      name: 'Masjid Raya Al-Falah',
      type: 'Masjid Umum',
      address: 'Jl. Raya Darmo No. 137, Wonokromo',
      city: 'Kota Surabaya',
      province: 'Jawa Timur',
      postalCode: '60241',
      phone: '031-5678901',
      email: 'sekretariat@alfalah-sby.org',
      website: 'www.alfalah-sby.id',
      foundedYear: 1973,
      takmirLeader: 'H. Bambang Sulistyo, M.M.',
      bankAccount: '7001234567',
      bankName: 'Bank Syariah Indonesia (BSI)',
      description:
          'Masjid agung pusat kegiatan ibadah, kajian keislaman tematik, santunan sosial kaum dhuafa, serta pemberdayaan ekonomi umat di pusat Kota Surabaya.',
      isActive: true,
      createdAt: DateTime(2023, 1, 10),
    ),
    MosqueModel(
      id: 'msq_02',
      name: 'Masjid Kampus Ulul Albab',
      type: 'Masjid Kampus',
      address: 'Kompleks Kampus Terpadu, Jl. Gajayana No. 50',
      city: 'Kota Malang',
      province: 'Jawa Timur',
      postalCode: '65144',
      phone: '0341-551234',
      email: 'takmir@ululalbab-campus.ac.id',
      website: 'www.ululalbab-campus.ac.id',
      foundedYear: 2004,
      takmirLeader: 'Prof. Dr. Ir. H. Ahmad Muhibbin, M.T.',
      bankAccount: '7119876543',
      bankName: 'Bank Syariah Indonesia (BSI)',
      description:
          'Pusat pembinaan spiritual sivitas akademika, kajian integrasi sains dan Islam, pembinaan tahsin mahasiswa, serta bimbingan keagamaan generasi muda.',
      isActive: true,
      createdAt: DateTime(2023, 3, 15),
    ),
    MosqueModel(
      id: 'msq_03',
      name: 'Masjid Pesantren Darul Huda',
      type: 'Masjid Pesantren',
      address: 'Jl. KH. Hasyim Asy\'ari No. 12, Tebuireng',
      city: 'Kabupaten Jombang',
      province: 'Jawa Timur',
      postalCode: '61471',
      phone: '0321-861234',
      email: 'pesantren@darulhuda-jombang.sch.id',
      website: 'www.darulhuda-jombang.sch.id',
      foundedYear: 1988,
      takmirLeader: 'KH. Muhammad Ridwan Al-Hafidz',
      bankAccount: '7223456789',
      bankName: 'Bank Syariah Indonesia (BSI)',
      description:
          'Masjid utama santri untuk shalat berjamaah 5 waktu, pengajian kitab kuning bersanad, halaqah tahfidz 30 juz, dan pembiasaan adab thalabul ilmi.',
      isActive: true,
      createdAt: DateTime(2023, 6, 20),
    ),
  ];

  // 2. Daftar Modul Sistem (Platform Wide - Bebas diaktifkan tanpa Tier)
  static List<SystemModuleModel> systemModules = [
    const SystemModuleModel(
      id: 'mod_finance',
      code: 'FINANCE',
      name: 'Manajemen Keuangan & Kas',
      description:
          'Pencatatan kas masuk dan keluar, laporan saldo real-time, kategori infaq/sedekah/operasional, serta rekapitulasi transparansi.',
      category: 'Core Operasional',
      icon: Icons.account_balance_wallet_outlined,
      featuresIncluded: [
        'Pencatatan kas pemasukan & pengeluaran berseri',
        'Kategorisasi otomatis (Infaq, Sedekah, Operasional, Pembangunan)',
        'Ringkasan saldo & grafik pergerakan kas',
        'Validasi nomor bukti transaksi',
        'Export rekapitulasi format standar',
      ],
      isSystemCore: true,
    ),
    const SystemModuleModel(
      id: 'mod_activities',
      code: 'ACTIVITIES',
      name: 'Manajemen Kegiatan & Dakwah',
      description:
          'Pengelolaan jadwal pengajian rutin, tabligh akbar, pelatihan remaja, penetapan narasumber/penceramah, dan pemantauan status acara.',
      category: 'Dakwah & Jamaah',
      icon: Icons.event_note_outlined,
      featuresIncluded: [
        'Agenda kajian harian, mingguan, dan peringatan PHBI',
        'Database data ustadz / penceramah',
        'Status progres (Terencana, Berlangsung, Selesai, Dibatalkan)',
        'Opsi publikasi langsung ke portal web publik',
        'Target jemaah spesifik (Umum, Ikhwan, Akhwat, Remaja)',
      ],
      isSystemCore: true,
    ),
    const SystemModuleModel(
      id: 'mod_public_info',
      code: 'PUBLIC_INFO',
      name: 'Portal Informasi Publik',
      description:
          'Publikasi profil masjid, papan pengumuman jemaah, informasi kontak, transparansi donasi, dan jadwal shalat bagi publik tanpa login.',
      category: 'Dakwah & Jamaah',
      icon: Icons.campaign_outlined,
      featuresIncluded: [
        'Portal web publik responsif untuk jemaah umum',
        'Papan pengumuman & berita duka / kegiatan',
        'Informasi rekening infaq & kontak takmir',
        'Jadwal shalat harian',
        'Pratinjau sebelum publikasi resmi',
      ],
      isSystemCore: true,
    ),
    const SystemModuleModel(
      id: 'mod_zakat',
      code: 'ZAKAT',
      name: 'Pengelolaan Zakat & Infaq Tematik',
      description:
          'Pencatatan amil zakat fitrah, zakat maal, fidyah, pendataan mustahik 8 asnaf, serta dokumentasi distribusi penyaluran.',
      category: 'Keuangan & Sosial',
      icon: Icons.volunteer_activism_outlined,
      featuresIncluded: [
        'Pencatatan muzakki & mustahik terdata',
        'Klasifikasi 8 asnaf penerima zakat',
        'Kalkulator zakat maal & fitrah otomatis',
        'Tanda terima digital muzakki',
        'Laporan pertanggungjawaban amil zakat',
      ],
      isSystemCore: false,
    ),
    const SystemModuleModel(
      id: 'mod_inventory',
      code: 'INVENTORY',
      name: 'Inventaris Sarana & Prasarana',
      description:
          'Pendataan aset fisik masjid, jadwal perawatan sound system, pendingin ruangan, karpet, genset, serta status peminjaman sarana.',
      category: 'Core Operasional',
      icon: Icons.inventory_2_outlined,
      featuresIncluded: [
        'Katalog barang & inventaris masjid',
        'Pencatatan riwayat servis berkala',
        'Manajemen peminjaman sarana (tenda, sound system)',
        'Penetapan kondisi fisik aset (Baik, Rusak Ringan, Rusak Berat)',
      ],
      isSystemCore: false,
    ),
    const SystemModuleModel(
      id: 'mod_quran_school',
      code: 'TPQ_QURAN',
      name: 'Pendidikan Al-Qur\'an / TPQ',
      description:
          'Manajemen santri TPQ, absensi santri & ustadz pengajar, pencatatan jilid jilid Tilawati/Iqra\', serta rekap SPP syahriah.',
      category: 'Edukasi',
      icon: Icons.school_outlined,
      featuresIncluded: [
        'Database biodata santri dan wali santri',
        'Pencatatan kemajuan hafalan & tilawah harian',
        'Jadwal kelas pengajar & materi',
        'Laporan raport semester santri',
      ],
      isSystemCore: false,
    ),
    const SystemModuleModel(
      id: 'mod_library',
      code: 'LIBRARY',
      name: 'Perpustakaan & Kitab Klasik',
      description:
          'Katalogisasi buku bacaan islami, naskah kitab kuning santri, riwayat peminjaman buku jemaah, dan barcode inventaris buku.',
      category: 'Edukasi',
      icon: Icons.menu_book_outlined,
      featuresIncluded: [
        'Katalog judul buku, pengarang, dan nomor rak',
        'Sirkulasi peminjaman & pengembalian buku jemaah',
        'Notifikasi keterlambatan pengembalian buku',
        'Daftar kitab referensi taklim',
      ],
      isSystemCore: false,
    ),
  ];

  // 3. Konfigurasi Modul per Masjid (Tiap masjid punya konfigurasi modul berbeda)
  static List<MosqueModuleConfigModel> initialModuleConfigs = [
    // Masjid Raya Al-Falah (Semua modul aktif kecuali TPQ santri pesantren)
    MosqueModuleConfigModel(
      mosqueId: 'msq_01',
      moduleId: 'mod_finance',
      isEnabled: true,
      updatedAt: DateTime(2026, 1, 10),
      updatedBy: 'Admin Al-Falah',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_01',
      moduleId: 'mod_activities',
      isEnabled: true,
      updatedAt: DateTime(2026, 1, 10),
      updatedBy: 'Admin Al-Falah',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_01',
      moduleId: 'mod_public_info',
      isEnabled: true,
      updatedAt: DateTime(2026, 1, 10),
      updatedBy: 'Admin Al-Falah',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_01',
      moduleId: 'mod_zakat',
      isEnabled: true,
      updatedAt: DateTime(2026, 1, 10),
      updatedBy: 'Admin Al-Falah',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_01',
      moduleId: 'mod_inventory',
      isEnabled: true,
      updatedAt: DateTime(2026, 1, 10),
      updatedBy: 'Admin Al-Falah',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_01',
      moduleId: 'mod_quran_school',
      isEnabled: true,
      updatedAt: DateTime(2026, 1, 10),
      updatedBy: 'Admin Al-Falah',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_01',
      moduleId: 'mod_library',
      isEnabled: true,
      updatedAt: DateTime(2026, 1, 10),
      updatedBy: 'Admin Al-Falah',
    ),

    // Masjid Kampus Ulul Albab (Fokus: Keuangan, Kegiatan, Publikasi, Perpustakaan - Zakat & TPQ nonaktif)
    MosqueModuleConfigModel(
      mosqueId: 'msq_02',
      moduleId: 'mod_finance',
      isEnabled: true,
      updatedAt: DateTime(2026, 2, 1),
      updatedBy: 'Admin Ulul Albab',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_02',
      moduleId: 'mod_activities',
      isEnabled: true,
      updatedAt: DateTime(2026, 2, 1),
      updatedBy: 'Admin Ulul Albab',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_02',
      moduleId: 'mod_public_info',
      isEnabled: true,
      updatedAt: DateTime(2026, 2, 1),
      updatedBy: 'Admin Ulul Albab',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_02',
      moduleId: 'mod_zakat',
      isEnabled: false,
      updatedAt: DateTime(2026, 2, 1),
      updatedBy: 'Admin Ulul Albab',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_02',
      moduleId: 'mod_inventory',
      isEnabled: true,
      updatedAt: DateTime(2026, 2, 1),
      updatedBy: 'Admin Ulul Albab',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_02',
      moduleId: 'mod_quran_school',
      isEnabled: false,
      updatedAt: DateTime(2026, 2, 1),
      updatedBy: 'Admin Ulul Albab',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_02',
      moduleId: 'mod_library',
      isEnabled: true,
      updatedAt: DateTime(2026, 2, 1),
      updatedBy: 'Admin Ulul Albab',
    ),

    // Masjid Pesantren Darul Huda (Fokus: Keuangan, Kegiatan, TPQ/Tahfidz, Perpustakaan Kitab Kuning - Zakat nonaktif)
    MosqueModuleConfigModel(
      mosqueId: 'msq_03',
      moduleId: 'mod_finance',
      isEnabled: true,
      updatedAt: DateTime(2026, 2, 15),
      updatedBy: 'Admin Darul Huda',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_03',
      moduleId: 'mod_activities',
      isEnabled: true,
      updatedAt: DateTime(2026, 2, 15),
      updatedBy: 'Admin Darul Huda',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_03',
      moduleId: 'mod_public_info',
      isEnabled: true,
      updatedAt: DateTime(2026, 2, 15),
      updatedBy: 'Admin Darul Huda',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_03',
      moduleId: 'mod_zakat',
      isEnabled: false,
      updatedAt: DateTime(2026, 2, 15),
      updatedBy: 'Admin Darul Huda',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_03',
      moduleId: 'mod_inventory',
      isEnabled: false,
      updatedAt: DateTime(2026, 2, 15),
      updatedBy: 'Admin Darul Huda',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_03',
      moduleId: 'mod_quran_school',
      isEnabled: true,
      updatedAt: DateTime(2026, 2, 15),
      updatedBy: 'Admin Darul Huda',
    ),
    MosqueModuleConfigModel(
      mosqueId: 'msq_03',
      moduleId: 'mod_library',
      isEnabled: true,
      updatedAt: DateTime(2026, 2, 15),
      updatedBy: 'Admin Darul Huda',
    ),
  ];

  // 4. Data Pengguna Demonstrasi
  static List<UserModel> initialUsers = [
    UserModel(
      id: 'usr_01',
      name: 'Ahmad Fauzi, S.Kom. (Platform Master)',
      email: 'admin.platform@masjidhub.id',
      role: UserRole.adminPlatform,
      phone: '0812-3456-7890',
      isActive: true,
      lastLogin: DateTime(2026, 10, 22, 14, 30),
    ),
    UserModel(
      id: 'usr_02',
      name: 'Ust. H. Bambang Sulistyo (Takmir Al-Falah)',
      email: 'takmir.alfalah@gmail.com',
      role: UserRole.adminMasjid,
      mosqueId: 'msq_01',
      mosqueName: 'Masjid Raya Al-Falah',
      phone: '0813-9876-5432',
      isActive: true,
      lastLogin: DateTime(2026, 10, 22, 16, 45),
    ),
    UserModel(
      id: 'usr_03',
      name: 'Muhammad Rifqi, M.T. (Takmir Kampus)',
      email: 'takmir.kampus@ululalbab.ac.id',
      role: UserRole.adminMasjid,
      mosqueId: 'msq_02',
      mosqueName: 'Masjid Kampus Ulul Albab',
      phone: '0815-5555-4321',
      isActive: true,
      lastLogin: DateTime(2026, 10, 21, 20, 10),
    ),
    UserModel(
      id: 'usr_04',
      name: 'Gus Zaimuddin (Pengurus Pesantren)',
      email: 'zaim@darulhuda.sch.id',
      role: UserRole.adminMasjid,
      mosqueId: 'msq_03',
      mosqueName: 'Masjid Pesantren Darul Huda',
      phone: '0817-7788-9900',
      isActive: true,
      lastLogin: DateTime(2026, 10, 20, 09, 15),
    ),
    UserModel(
      id: 'usr_05',
      name: 'Farhan Ramadhan (Jemaah Terdaftar)',
      email: 'jemaah@masjidhub.id',
      password: 'demo123',
      role: UserRole.jemaah,
      mosqueId: 'msq_01',
      mosqueName: 'Masjid Raya Al-Falah',
      membershipNumber: 'JM-2026-00189',
      phone: '0819-0000-1111',
      registeredActivityIds: ['act_01', 'act_03'],
      isActive: true,
      lastLogin: DateTime(2026, 10, 22, 18, 00),
    ),
  ];

  // 5. Data Kegiatan Masjid
  static List<ActivityModel> initialActivities = [
    // Al-Falah
    ActivityModel(
      id: 'act_01',
      mosqueId: 'msq_01',
      title: 'Kajian Rutin Tafsir Al-Qur\'an Juz \'Amma',
      category: 'Kajian Rutin',
      date: DateTime(2026, 10, 24),
      time: 'Ba\'da Maghrib - Isya WIB',
      location: 'Ruang Utama Masjid Al-Falah',
      speaker: 'Prof. Dr. KH. Ridwan Basalamah, M.A.',
      description:
          'Pembahasan mendalam makna filosofis dan tuntunan praktis surat-surat pendek dalam Juz 30 untuk implementasi akhlak sehari-hari.',
      targetAudience: 'Umum',
      isPublic: true,
      status: ActivityStatus.terencana,
    ),
    ActivityModel(
      id: 'act_02',
      mosqueId: 'msq_01',
      title: 'Tabligh Akbar: Membangun Generasi Emas Islami',
      category: 'Tabligh Akbar',
      date: DateTime(2026, 10, 28),
      time: '19:30 - 22:00 WIB',
      location: 'Halaman Serbaguna Masjid Al-Falah',
      speaker: 'Ust. Adi Hidayat, Lc., M.A.',
      description:
          'Kajian akbar terbuka menghadirkan ustadz nasional menyongsong tantangan peradaban digital bagi keluarga muslim kontemporer.',
      targetAudience: 'Umum & Remaja',
      isPublic: true,
      status: ActivityStatus.terencana,
    ),
    ActivityModel(
      id: 'act_03',
      mosqueId: 'msq_01',
      title: 'Khitan Massal Berkah & Santunan 100 Anak Yatim',
      category: 'Bakti Sosial',
      date: DateTime(2026, 11, 2),
      time: '07:30 - 13:00 WIB',
      location: 'Aula Sayap Timur Lantai 2',
      speaker: 'Tim Medis RS Islam & Takmir Sosial',
      description:
          'Layanan khitanan gratis dengan metode modern tanpa jarum suntik dilengkapi paket bingkisan tas sekolah dan santunan tunai.',
      targetAudience: 'Anak-anak Dhuafa',
      isPublic: true,
      status: ActivityStatus.terencana,
    ),
    ActivityModel(
      id: 'act_04',
      mosqueId: 'msq_01',
      title: 'Pelatihan Manajemen Keuangan Rumah Tangga Syariah',
      category: 'Remaja Masjid',
      date: DateTime(2026, 10, 18),
      time: '08:30 - 11:30 WIB',
      location: 'Gedung Pertemuan Lt. 1',
      speaker: 'Dr. Hendra Irawan, C.P.A.',
      description:
          'Workshop interaktif perancangan anggaran keluarga sesuai kaidah fiqih muamalah dan bebas jeratan pinjaman online.',
      targetAudience: 'Pemuda & Pengantin Baru',
      isPublic: true,
      status: ActivityStatus.selesai,
    ),

    // Ulul Albab (Kampus)
    ActivityModel(
      id: 'act_05',
      mosqueId: 'msq_02',
      title: 'Simposium: Integrasi AI & Etika Spiritual Islam',
      category: 'Tabligh Akbar',
      date: DateTime(2026, 10, 25),
      time: '15:30 - 17:45 WIB',
      location: 'Auditorium Masjid Ulul Albab',
      speaker: 'Dr. Eng. Ir. Faisal Haris, M.T. & Ust. Luqman Hakim',
      description:
          'Diskusi ilmiah panel mahasiswa dan dosen membahas perkembangan teknologi kecerdasan buatan dalam koridor etika tauhid.',
      targetAudience: 'Mahasiswa & Akademisi',
      isPublic: true,
      status: ActivityStatus.terencana,
    ),
    ActivityModel(
      id: 'act_06',
      mosqueId: 'msq_02',
      title: 'Kelas Tahsin Mahasiswa Pekanan (Level Dasar)',
      category: 'Kajian Rutin',
      date: DateTime(2026, 10, 26),
      time: '16:00 - 17:30 WIB',
      location: 'Serambi Kampus Selatan',
      speaker: 'Ustadz Wildan (Mudir Ma\'had Kampus)',
      description:
          'Perbaikan makharijul huruf dan hukum tajwid dasar bagi mahasiswa semester awal dengan bimbingan privat per kelompok kecil.',
      targetAudience: 'Mahasiswa',
      isPublic: true,
      status: ActivityStatus.terencana,
    ),

    // Darul Huda (Pesantren)
    ActivityModel(
      id: 'act_07',
      mosqueId: 'msq_03',
      title: 'Bedah Kitab Fathul Qorib: Bab Wakaf & Hibah',
      category: 'Kajian Rutin',
      date: DateTime(2026, 10, 23),
      time: '05:30 - 07:00 WIB',
      location: 'Ruang Tengah Masjid Pesantren',
      speaker: 'KH. Muhammad Ridwan Al-Hafidz',
      description:
          'Pengajian bandongan kitab fiqih madzhab Syafi\'i mengurai hukum pengelolaan aset wakaf produktif untuk kemaslahatan pesantren.',
      targetAudience: 'Santri & Asatidz',
      isPublic: false,
      status: ActivityStatus.terencana,
    ),
    ActivityModel(
      id: 'act_08',
      mosqueId: 'msq_03',
      title: 'Halaqah Khotmil Qur\'an Malam Jumat Legi',
      category: 'Kajian Rutin',
      date: DateTime(2026, 10, 29),
      time: '18:00 - 21:00 WIB',
      location: 'Masjid Pesantren Darul Huda',
      speaker: 'Dewan Pengasuh Ma\'had Tahfidz',
      description:
          'Khataman Al-Qur\'an 30 juz berjamaah dilanjutkan doa bersama keselamatan bangsa dan istighotsah qubro.',
      targetAudience: 'Santri & Alumni',
      isPublic: true,
      status: ActivityStatus.terencana,
    ),
  ];

  // 6. Data Transaksi Keuangan Masjid
  static List<FinanceModel> initialFinances = [
    // Al-Falah
    FinanceModel(
      id: 'fin_01',
      mosqueId: 'msq_01',
      type: FinanceType.income,
      category: 'Infaq Kotak Jumat',
      amount: 14750000,
      date: DateTime(2026, 10, 16),
      description:
          'Perolehan infaq dan sedekah kotak amal shalat Jumat pekan ketiga Oktober.',
      recordedBy: 'H. Bambang S.',
      receiptNumber: 'IN-202610-001',
    ),
    FinanceModel(
      id: 'fin_02',
      mosqueId: 'msq_01',
      type: FinanceType.income,
      category: 'Donasi Pembangunan',
      amount: 25000000,
      date: DateTime(2026, 10, 18),
      description:
          'Wakaf tunai renovasi perluasan area wudhu dan toilet ramah lansia dari hamba Allah.',
      recordedBy: 'H. Bambang S.',
      receiptNumber: 'IN-202610-002',
    ),
    FinanceModel(
      id: 'fin_03',
      mosqueId: 'msq_01',
      type: FinanceType.expense,
      category: 'Operasional Listrik/Air',
      amount: 4850000,
      date: DateTime(2026, 10, 19),
      description:
          'Pembayaran tagihan listrik PLN daya 33.000 VA dan PDAM bulan Oktober 2026.',
      recordedBy: 'H. Bambang S.',
      receiptNumber: 'OUT-202610-001',
    ),
    FinanceModel(
      id: 'fin_04',
      mosqueId: 'msq_01',
      type: FinanceType.expense,
      category: 'Honor Marbot & Imam',
      amount: 7500000,
      date: DateTime(2026, 10, 20),
      description:
          'Bisyarah bulanan untuk 3 orang marbot tetap dan imam rawatib periode Oktober.',
      recordedBy: 'H. Bambang S.',
      receiptNumber: 'OUT-202610-002',
    ),
    FinanceModel(
      id: 'fin_05',
      mosqueId: 'msq_01',
      type: FinanceType.income,
      category: 'Sedekah Subuh',
      amount: 3200000,
      date: DateTime(2026, 10, 21),
      description:
          'Penerimaan kencleng sedekah subuh pejuang shubuh berjamaah.',
      recordedBy: 'H. Bambang S.',
      receiptNumber: 'IN-202610-003',
    ),
    FinanceModel(
      id: 'fin_06',
      mosqueId: 'msq_01',
      type: FinanceType.expense,
      category: 'Kegiatan Dakwah',
      amount: 2800000,
      date: DateTime(2026, 10, 21),
      description:
          'Konsumsi dan akomodasi narasumber kajian dhuha akhir pekan.',
      recordedBy: 'H. Bambang S.',
      receiptNumber: 'OUT-202610-003',
    ),

    // Ulul Albab (Kampus)
    FinanceModel(
      id: 'fin_07',
      mosqueId: 'msq_02',
      type: FinanceType.income,
      category: 'Infaq Kotak Jumat',
      amount: 6800000,
      date: DateTime(2026, 10, 16),
      description: 'Infaq shalat Jumat mahasiswa dan dosen kompleks kampus.',
      recordedBy: 'Muhammad Rifqi',
      receiptNumber: 'UA-IN-010',
    ),
    FinanceModel(
      id: 'fin_08',
      mosqueId: 'msq_02',
      type: FinanceType.expense,
      category: 'Pemeliharaan Fasilitas',
      amount: 1950000,
      date: DateTime(2026, 10, 17),
      description:
          'Servis rutin 4 unit AC ruang shalat utama dan penggantian filter udara.',
      recordedBy: 'Muhammad Rifqi',
      receiptNumber: 'UA-OUT-008',
    ),
    FinanceModel(
      id: 'fin_09',
      mosqueId: 'msq_02',
      type: FinanceType.income,
      category: 'Donasi Pembangunan',
      amount: 8500000,
      date: DateTime(2026, 10, 19),
      description:
          'Donasi alumni teknik untuk digitalisasi sound system dan proyektor masjid.',
      recordedBy: 'Muhammad Rifqi',
      receiptNumber: 'UA-IN-011',
    ),

    // Darul Huda (Pesantren)
    FinanceModel(
      id: 'fin_10',
      mosqueId: 'msq_03',
      type: FinanceType.income,
      category: 'Infaq Kotak Jumat',
      amount: 5200000,
      date: DateTime(2026, 10, 16),
      description:
          'Perolehan sedekah shalat Jumat santri dan warga lingkungan pesantren.',
      recordedBy: 'Gus Zaimuddin',
      receiptNumber: 'DH-IN-05',
    ),
    FinanceModel(
      id: 'fin_11',
      mosqueId: 'msq_03',
      type: FinanceType.expense,
      category: 'Pemeliharaan Fasilitas',
      amount: 2100000,
      date: DateTime(2026, 10, 18),
      description:
          'Penggantian karpet shaf imam dan perbaikan saluran air tempat wudhu santri.',
      recordedBy: 'Gus Zaimuddin',
      receiptNumber: 'DH-OUT-03',
    ),
  ];

  // 7. Data Pengumuman Jemaah
  static List<AnnouncementModel> initialAnnouncements = [
    // Al-Falah
    AnnouncementModel(
      id: 'ann_01',
      mosqueId: 'msq_01',
      title: 'Pemberitahuan: Pelaksanaan Shalat Gerhana Bulan & Khutbah',
      content:
          'Disampaikan kepada seluruh kaum muslimin bahwa takmir akan menyelenggarakan Shalat Khusuf (Gerhana Bulan) berjamaah pada malam Rabu besok pukul 20.30 WIB dilanjutkan dengan khutbah gerhana dan dzikir bersama.',
      date: DateTime(2026, 10, 22),
      author: 'Sekretariat Takmir Al-Falah',
      isPinned: true,
      isPublic: true,
      category: 'Jadwal Khusus',
    ),
    AnnouncementModel(
      id: 'ann_02',
      mosqueId: 'msq_01',
      title: 'Laporan Transparansi Kas & Kotak Infaq Pekan Ketiga Oktober 2026',
      content:
          'Alhamdulillah, total perolehan infaq jumat dan donasi pembangunan pekan ini mencapai Rp 42.950.000 dengan serapan operasional sebesar Rp 15.150.000. Saldo aman tersimpan di BSI atas nama Masjid Al-Falah.',
      date: DateTime(2026, 10, 21),
      author: 'Bendahara Umum',
      isPinned: false,
      isPublic: true,
      category: 'Laporan Transparansi',
    ),
    AnnouncementModel(
      id: 'ann_03',
      mosqueId: 'msq_01',
      title:
          'Pendaftaran Program Magang & Kaderisasi Remaja Masjid Angkatan VIII',
      content:
          'Telah dibuka pendaftaran bagi pemuda dan pemudi usia 16-25 tahun untuk bergabung menjadi relawan multimedia, publikasi, dan koordinator kegiatan sosial masjid. Formulir dapat diambil di kantor sekretariat.',
      date: DateTime(2026, 10, 19),
      author: 'Ketua Remaja Masjid',
      isPinned: false,
      isPublic: true,
      category: 'Informasi Umum',
    ),

    // Ulul Albab (Kampus)
    AnnouncementModel(
      id: 'ann_04',
      mosqueId: 'msq_02',
      title: 'Penyediaan Fasilitas Belajar Malam & Wifi Gratis Menjelang UTS',
      content:
          'Dalam rangka mendukung persiapan Ujian Tengah Semester (UTS) mahasiswa, serambi lantai 2 dibuka 24 jam dengan fasilitas colokan listrik memadai, air mineral gratis, serta akses internet edukasi.',
      date: DateTime(2026, 10, 21),
      author: 'Takmir Kemahasiswaan',
      isPinned: true,
      isPublic: true,
      category: 'Informasi Umum',
    ),

    // Darul Huda (Pesantren)
    AnnouncementModel(
      id: 'ann_05',
      mosqueId: 'msq_03',
      title: 'Kedatangan Rombongan Ulama Hadits dari Tarim, Hadhramaut',
      content:
          'Insya Allah pada Ahad malam mendatang masjid pesantren akan menerima kunjungan silaturahmi ulama dan menggelar ijazah sanad hadits Arba\'in An-Nawawiyyah terbuka bagi para santri dan alumni.',
      date: DateTime(2026, 10, 20),
      author: 'Biro Pondok Pesantren',
      isPinned: true,
      isPublic: true,
      category: 'Jadwal Khusus',
    ),
  ];
}
