/**
 * Seed Runner — Mengisi data awal untuk pengujian
 * Jalankan: node seeds/run_seeds.js
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'IMARUNA_db',
  multipleStatements: true,
};

async function seed() {
  const conn = await mysql.createConnection(DB_CONFIG);
  console.log('🌱 Memulai proses seeding...\n');

  try {
    // ── MASJID ────────────────────────────────────────────────
    const msq01 = 'msq-01-' + uuidv4().substring(0, 8);
    const msq02 = 'msq-02-' + uuidv4().substring(0, 8);
    const msq03 = 'msq-03-' + uuidv4().substring(0, 8);

    // Gunakan ID tetap agar seed idempoten
    const MOSQUE_IDS = {
      alFalah: 'seed-mosque-alfalah-0001',
      ululAlbab: 'seed-mosque-ululalbab-02',
      darulHuda: 'seed-mosque-darulhuda-03',
    };

    await conn.execute(`
      INSERT INTO mosques (id,name,type,address,city,province,postal_code,phone,email,website,founded_year,takmir_leader,bank_account,bank_name,description,is_active,is_verified,deleted_at)
      VALUES
      (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,1,NULL),
      (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,1,NULL),
      (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,1,NULL)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        type = VALUES(type),
        address = VALUES(address),
        city = VALUES(city),
        province = VALUES(province),
        postal_code = VALUES(postal_code),
        phone = VALUES(phone),
        email = VALUES(email),
        website = VALUES(website),
        founded_year = VALUES(founded_year),
        takmir_leader = VALUES(takmir_leader),
        bank_account = VALUES(bank_account),
        bank_name = VALUES(bank_name),
        description = VALUES(description),
        is_active = 1,
        is_verified = 1,
        deleted_at = NULL
    `, [
      MOSQUE_IDS.alFalah, 'Masjid Raya Al-Falah', 'Masjid Umum',
      'Jl. Raya Darmo No. 137, Wonokromo', 'Kota Surabaya', 'Jawa Timur', '60241',
      '031-5678901', 'sekretariat@alfalah-sby.org', 'www.alfalah-sby.id',
      1973, 'Ust. H. Bambang Sulistyo', '7001234567', 'Bank Syariah Indonesia (BSI)',
      'Masjid agung pusat kegiatan ibadah, kajian keislaman, dan pemberdayaan ekonomi umat.',

      MOSQUE_IDS.ululAlbab, 'Masjid Kampus Ulul Albab', 'Masjid Kampus',
      'Kompleks Kampus Terpadu, Jl. Gajayana No. 50', 'Kota Malang', 'Jawa Timur', '65144',
      '0341-551234', 'takmir@ululalbab-campus.ac.id', 'www.ululalbab-campus.ac.id',
      2004, 'Prof. Dr. Ir. H. Ahmad Muhibbin, M.T.', '7119876543', 'Bank Syariah Indonesia (BSI)',
      'Pusat pembinaan spiritual sivitas akademika dan kajian integrasi sains dan Islam.',

      MOSQUE_IDS.darulHuda, 'Masjid Pesantren Darul Huda', 'Masjid Pesantren',
      "Jl. KH. Hasyim Asy'ari No. 12, Tebuireng", 'Kabupaten Jombang', 'Jawa Timur', '61471',
      '0321-861234', 'pesantren@darulhuda-jombang.sch.id', 'www.darulhuda-jombang.sch.id',
      1988, 'KH. Muhammad Ridwan Al-Hafidz', '7223456789', 'Bank Syariah Indonesia (BSI)',
      'Masjid utama santri untuk shalat berjamaah dan pengajian kitab kuning bersanad.',
    ]);
    console.log('✅ Masjid seed selesai');

    // ── USERS ────────────────────────────────────────────────
    const hash = await bcrypt.hash('Demo@12345', 12);

    const USER_IDS = {
      adminPlatform: 'seed-user-admin-platform-01',
      adminAlFalah: 'seed-user-admin-alfalah-02',
      adminUlulAlbab: 'seed-user-admin-ululalbab-03',
      adminDarulHuda: 'seed-user-admin-darulhuda-04',
      jamaah1: 'seed-user-jamaah-farhan-0005',
      jamaah2: 'seed-user-jamaah-siti-00006',
    };

    // Bersihkan email bentrok jika ada record seed lama yang ter-soft-delete
    await conn.query(`
      UPDATE users SET email = 'takmir.alfalah.old@gmail.com' WHERE email = 'takmir.alfalah@gmail.com' AND id != ?;
      UPDATE users SET email = 'takmir.kampus.old@ululalbab.ac.id' WHERE email = 'takmir.kampus@ululalbab.ac.id' AND id != ?;
      UPDATE users SET email = 'zaim.old@darulhuda.sch.id' WHERE email = 'zaim@darulhuda.sch.id' AND id != ?;
      UPDATE users SET email = 'jamaah.old@masjidhub.id' WHERE email = 'jamaah@masjidhub.id' AND id != ?;
      UPDATE users SET email = 'siti.old@masjidhub.id' WHERE email = 'siti@masjidhub.id' AND id != ?;
    `, [
      USER_IDS.adminAlFalah,
      USER_IDS.adminUlulAlbab,
      USER_IDS.adminDarulHuda,
      USER_IDS.jamaah1,
      USER_IDS.jamaah2,
    ]);

    await conn.execute(`
      INSERT INTO users (id,name,email,password_hash,role,mosque_id,phone,membership_number,is_active,deleted_at)
      VALUES
      (?,?,?,?,?,NULL,?,NULL,1,NULL),
      (?,?,?,?,?,?,?,NULL,1,NULL),
      (?,?,?,?,?,?,?,NULL,1,NULL),
      (?,?,?,?,?,?,?,NULL,1,NULL),
      (?,?,?,?,?,?,?,?,1,NULL),
      (?,?,?,?,?,?,?,?,1,NULL)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        email = VALUES(email),
        password_hash = VALUES(password_hash),
        role = VALUES(role),
        mosque_id = VALUES(mosque_id),
        phone = VALUES(phone),
        is_active = 1,
        deleted_at = NULL
    `, [
      USER_IDS.adminPlatform, 'Abdulloh Ghaza Kaffagy', 'admin.platform@masjidhub.id', hash, 'ADMIN_PLATFORM', '0812-3456-7890',
      USER_IDS.adminAlFalah, 'Ust. H. Bambang Sulistyo', 'takmir.alfalah@gmail.com', hash, 'ADMIN_MASJID', MOSQUE_IDS.alFalah, '0813-9876-5432',
      USER_IDS.adminUlulAlbab, 'Muhammad Rifqi, M.T.', 'takmir.kampus@ululalbab.ac.id', hash, 'ADMIN_MASJID', MOSQUE_IDS.ululAlbab, '0815-5555-4321',
      USER_IDS.adminDarulHuda, 'Gus Zaimuddin', 'zaim@darulhuda.sch.id', hash, 'ADMIN_MASJID', MOSQUE_IDS.darulHuda, '0817-7788-9900',
      USER_IDS.jamaah1, 'Farhan Ramadhan', 'jamaah@masjidhub.id', hash, 'JAMAAH', MOSQUE_IDS.alFalah, '0819-0000-1111', 'JM-2026-00189',
      USER_IDS.jamaah2, 'Siti Nurhaliza', 'siti@masjidhub.id', hash, 'JAMAAH', MOSQUE_IDS.ululAlbab, '0821-1111-2222', 'JM-2026-00190',
    ]);
    console.log('✅ Users seed selesai');

    // ── SYSTEM MODULES ───────────────────────────────────────
    await conn.execute(`
      INSERT IGNORE INTO system_modules (id,code,name,description,category,icon_name,is_system_core,sort_order)
      VALUES
      ('mod_finance',     'FINANCE',     'Manajemen Keuangan & Kas',          'Pencatatan kas masuk dan keluar, laporan saldo real-time.',    'Core Operasional',    'account_balance_wallet_outlined', 1, 1),
      ('mod_activities',  'ACTIVITIES',  'Manajemen Kegiatan & Dakwah',       'Pengelolaan jadwal pengajian, tabligh akbar, dan acara.',      'Dakwah & Jamaah',     'event_note_outlined',             1, 2),
      ('mod_public_info', 'PUBLIC_INFO', 'Portal Informasi Publik',           'Publikasi profil, pengumuman, dan jadwal bagi publik.',         'Dakwah & Jamaah',     'campaign_outlined',               1, 3),
      ('mod_schedules',   'SCHEDULES',   'Jadwal Imam & Muazin',              'Manajemen petugas shalat 5 waktu.',                           'Core Operasional',    'schedule_outlined',               1, 4),
      ('mod_study',       'STUDY',       'Jadwal Kajian & Pengisi Materi',    'Manajemen ustaz, jadwal kajian, dan materi.',                  'Dakwah & Jamaah',     'menu_book_outlined',              1, 5),
      ('mod_zakat',       'ZAKAT',       'Pengelolaan Zakat & Infaq Tematik', 'Pencatatan amil zakat fitrah, zakat maal, fidyah.',            'Keuangan & Sosial',   'volunteer_activism_outlined',     0, 6),
      ('mod_inventory',   'INVENTORY',   'Inventaris Sarana & Prasarana',     'Pendataan aset fisik masjid dan jadwal perawatan.',           'Core Operasional',    'inventory_2_outlined',            0, 7),
      ('mod_quran_school','TPQ_QURAN',   'Pendidikan Al-Quran / TPQ',         'Manajemen santri TPQ, absensi, dan rekap SPP.',               'Edukasi',             'school_outlined',                 0, 8),
      ('mod_library',     'LIBRARY',     'Perpustakaan & Kitab Klasik',       'Katalogisasi buku bacaan islami dan kitab kuning.',           'Edukasi',             'menu_book_outlined',              0, 9)
    `);
    console.log('✅ System modules seed selesai');

    // ── MODULE CONFIGS ────────────────────────────────────────
    const moduleIds = ['mod_finance', 'mod_activities', 'mod_public_info', 'mod_schedules', 'mod_study', 'mod_zakat', 'mod_inventory', 'mod_quran_school', 'mod_library'];
    // Al-Falah: semua aktif
    for (const modId of moduleIds) {
      await conn.execute(`INSERT IGNORE INTO mosque_module_configs (mosque_id,module_id,is_enabled,updated_by) VALUES (?,?,1,'Seed')`,
        [MOSQUE_IDS.alFalah, modId]);
    }
    // Ulul Albab: zakat & quran_school nonaktif
    for (const modId of moduleIds) {
      const enabled = !['mod_zakat', 'mod_quran_school'].includes(modId) ? 1 : 0;
      await conn.execute(`INSERT IGNORE INTO mosque_module_configs (mosque_id,module_id,is_enabled,updated_by) VALUES (?,?,?,'Seed')`,
        [MOSQUE_IDS.ululAlbab, modId, enabled]);
    }
    // Darul Huda: inventory nonaktif
    for (const modId of moduleIds) {
      const enabled = !['mod_zakat', 'mod_inventory'].includes(modId) ? 1 : 0;
      await conn.execute(`INSERT IGNORE INTO mosque_module_configs (mosque_id,module_id,is_enabled,updated_by) VALUES (?,?,?,'Seed')`,
        [MOSQUE_IDS.darulHuda, modId, enabled]);
    }
    console.log('✅ Module configs seed selesai');

    // ── KEGIATAN ──────────────────────────────────────────────
    const today = new Date();
    const addDays = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r.toISOString().split('T')[0]; };

    const activityRows = [
      [uuidv4(), MOSQUE_IDS.alFalah, "Kajian Rutin Tafsir Al-Qur'an Juz 'Amma", 'Kajian Rutin', addDays(today, 2), '18:30', '20:00', "Ba'da Maghrib - Isya WIB", 'Ruang Utama Masjid Al-Falah', "Prof. Dr. KH. Ridwan Basalamah, M.A.", 'Pembahasan mendalam makna surat-surat pendek Juz 30.', 'Umum', 1, 'terencana'],
      [uuidv4(), MOSQUE_IDS.alFalah, 'Tabligh Akbar: Membangun Generasi Emas Islami', 'Tabligh Akbar', addDays(today, 6), '19:30', '22:00', '19:30 - 22:00 WIB', 'Halaman Serbaguna Masjid', 'Ust. Adi Hidayat, Lc., M.A.', 'Kajian akbar terbuka untuk keluarga muslim.', 'Umum', 1, 'terencana'],
      [uuidv4(), MOSQUE_IDS.ululAlbab, 'Simposium: Integrasi AI & Etika Islam', 'Tabligh Akbar', addDays(today, 3), '15:30', '17:45', '15:30 - 17:45 WIB', 'Auditorium Kampus', 'Dr. Eng. Ir. Faisal Haris, M.T.', 'Diskusi AI dalam koridor etika tauhid.', 'Mahasiswa', 1, 'terencana'],
      [uuidv4(), MOSQUE_IDS.darulHuda, "Bedah Kitab Fathul Qorib: Bab Wakaf", 'Kajian Rutin', addDays(today, 1), '05:30', '07:00', '05:30 - 07:00 WIB', 'Ruang Tengah Masjid Pesantren', 'KH. Muhammad Ridwan Al-Hafidz', 'Pengajian bandongan kitab fiqih.', 'Santri', 0, 'terencana'],
    ];

    for (const row of activityRows) {
      await conn.execute(`
        INSERT IGNORE INTO activities (id,mosque_id,title,category,date,time_start,time_end,time_label,location,speaker,description,target_audience,is_public,status)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      `, row);
    }
    console.log('✅ Kegiatan seed selesai');

    // ── KEUANGAN ──────────────────────────────────────────────
    const finRows = [
      [uuidv4(), MOSQUE_IDS.alFalah, 'income', 'Infaq Kotak Jumat', 14750000, addDays(today, -14), 'Perolehan infaq shalat Jumat pekan ketiga Oktober.', 'H. Bambang S.', 'IN-202610-001'],
      [uuidv4(), MOSQUE_IDS.alFalah, 'income', 'Donasi Pembangunan', 25000000, addDays(today, -12), 'Wakaf tunai renovasi area wudhu.', 'H. Bambang S.', 'IN-202610-002'],
      [uuidv4(), MOSQUE_IDS.alFalah, 'expense', 'Operasional Listrik', 4850000, addDays(today, -11), 'Tagihan listrik PLN dan PDAM bulan ini.', 'H. Bambang S.', 'OUT-202610-001'],
      [uuidv4(), MOSQUE_IDS.alFalah, 'expense', 'Honor Marbot & Imam', 7500000, addDays(today, -10), 'Bisyarah bulanan untuk 3 marbot dan imam rawatib.', 'H. Bambang S.', 'OUT-202610-002'],
      [uuidv4(), MOSQUE_IDS.ululAlbab, 'income', 'Infaq Kotak Jumat', 6800000, addDays(today, -14), 'Infaq shalat Jumat mahasiswa dan dosen.', 'Muhammad Rifqi', 'UA-IN-010'],
      [uuidv4(), MOSQUE_IDS.darulHuda, 'income', 'Infaq Kotak Jumat', 5200000, addDays(today, -14), 'Sedekah shalat Jumat santri dan warga pesantren.', 'Gus Zaimuddin', 'DH-IN-05'],
    ];

    for (const row of finRows) {
      await conn.execute(`
        INSERT IGNORE INTO finances (id,mosque_id,type,category,amount,date,description,recorded_by,receipt_number)
        VALUES (?,?,?,?,?,?,?,?,?)
      `, row);
    }
    console.log('✅ Keuangan seed selesai');

    // ── PENGUMUMAN ────────────────────────────────────────────
    const annRows = [
      [uuidv4(), MOSQUE_IDS.alFalah, 'Pemberitahuan: Pelaksanaan Shalat Gerhana Bulan', 'Takmir akan menyelenggarakan Shalat Khusuf berjamaah malam ini pukul 20.30 WIB.', 'Sekretariat Takmir Al-Falah', 'Jadwal Khusus', 1, 1],
      [uuidv4(), MOSQUE_IDS.alFalah, 'Laporan Transparansi Kas Pekan Ketiga Oktober 2026', 'Total perolehan infaq pekan ini mencapai Rp 42.950.000 dengan serapan Rp 15.150.000.', 'Bendahara Umum', 'Laporan Transparansi', 0, 1],
      [uuidv4(), MOSQUE_IDS.ululAlbab, 'Fasilitas Belajar Malam & Wifi Gratis Menjelang UTS', 'Serambi lantai 2 dibuka 24 jam dengan fasilitas colokan dan internet gratis.', 'Takmir Kemahasiswaan', 'Informasi Umum', 1, 1],
      [uuidv4(), MOSQUE_IDS.darulHuda, 'Kedatangan Rombongan Ulama Hadits dari Tarim', "Ahad malam masjid akan menerima kunjungan ulama dan menggelar ijazah sanad hadits.", 'Biro Pondok Pesantren', 'Jadwal Khusus', 1, 1],
    ];

    for (const row of annRows) {
      await conn.execute(`
        INSERT IGNORE INTO announcements (id,mosque_id,title,content,author,category,is_pinned,is_public)
        VALUES (?,?,?,?,?,?,?,?)
      `, row);
    }
    console.log('✅ Pengumuman seed selesai');

    // ── JADWAL IMAM/MUAZIN ────────────────────────────────────
    const psRows = [
      [uuidv4(), MOSQUE_IDS.alFalah, 'Ust. H. Bambang Sulistyo', 'imam', 'subuh', addDays(today, 0), '05:00', 'Imam rawatib harian'],
      [uuidv4(), MOSQUE_IDS.alFalah, 'Pak Dullah', 'muazin', 'subuh', addDays(today, 0), '04:45', 'Muazin tetap'],
      [uuidv4(), MOSQUE_IDS.alFalah, 'Ust. H. Bambang Sulistyo', 'imam', 'zuhur', addDays(today, 0), '12:00', ''],
      [uuidv4(), MOSQUE_IDS.alFalah, 'Ust. Fathurrohman', 'imam', 'subuh', addDays(today, 1), '05:00', 'Imam pengganti'],
      [uuidv4(), MOSQUE_IDS.ululAlbab, 'Ust. Wildan', 'imam', 'subuh', addDays(today, 0), '05:00', ''],
    ];

    for (const row of psRows) {
      await conn.execute(`
        INSERT IGNORE INTO prayer_schedules (id,mosque_id,officer_name,officer_type,prayer_time,schedule_date,time_start,notes)
        VALUES (?,?,?,?,?,?,?,?)
      `, row);
    }
    console.log('✅ Jadwal imam/muazin seed selesai');

    // ── KAJIAN / STUDY SESSIONS ───────────────────────────────
    const ssRows = [
      [uuidv4(), MOSQUE_IDS.alFalah, 'Prof. Dr. KH. Ridwan Basalamah, M.A.', "Tafsir Al-Qur'an: Surat Al-Mulk", 'Tafsir Al-Quran', addDays(today, 2), '18:30', '20:00', 'Ruang Utama', 'Pembahasan mendalam surat Al-Mulk ayat 1-10.', 1, 'terjadwal'],
      [uuidv4(), MOSQUE_IDS.ululAlbab, 'Dr. Ustadz Hanan Attaki', 'Fiqih Kontemporer: Hukum Medsos', 'Fiqih Kontemporer', addDays(today, 5), '15:00', '17:00', 'Aula Kampus', 'Hukum penggunaan media sosial dalam Islam.', 1, 'terjadwal'],
    ];

    for (const row of ssRows) {
      await conn.execute(`
        INSERT IGNORE INTO study_sessions (id,mosque_id,ustaz_name,title,category,session_date,time_start,time_end,location,description,is_public,status)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
      `, row);
    }
    console.log('✅ Study sessions seed selesai');

    // ── FOLLOWS ────────────────────────────────────────────────
    await conn.execute(`INSERT IGNORE INTO mosque_follows (user_id,mosque_id) VALUES (?,?)`, [USER_IDS.jamaah1, MOSQUE_IDS.alFalah]);
    await conn.execute(`INSERT IGNORE INTO mosque_follows (user_id,mosque_id) VALUES (?,?)`, [USER_IDS.jamaah1, MOSQUE_IDS.ululAlbab]);
    await conn.execute(`INSERT IGNORE INTO mosque_follows (user_id,mosque_id) VALUES (?,?)`, [USER_IDS.jamaah2, MOSQUE_IDS.ululAlbab]);
    console.log('✅ Follows seed selesai');

    console.log('\n🎉 Seeding selesai! Database siap digunakan.\n');
    console.log('📋 Akun Demo:');
    console.log('  Admin Platform : admin.platform@masjidhub.id / Demo@12345');
    console.log('  Admin Al-Falah : takmir.alfalah@gmail.com   / Demo@12345');
    console.log('  Admin Ulul Albab: takmir.kampus@ululalbab.ac.id / Demo@12345');
    console.log('  Admin Darul Huda: zaim@darulhuda.sch.id     / Demo@12345');
    console.log('  Jamaah (Farhan) : jamaah@masjidhub.id       / Demo@12345');
    console.log('  Jamaah (Siti)   : siti@masjidhub.id         / Demo@12345');

  } finally {
    await conn.end();
  }
}

seed().catch((err) => {
  console.error('❌ Seeding gagal:', err.message);
  process.exit(1);
});

