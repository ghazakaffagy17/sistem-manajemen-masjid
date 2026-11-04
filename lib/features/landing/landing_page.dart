import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import '../../core/utils/responsive_layout.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/status_badge.dart';
import '../../services/app_state.dart';

/// Halaman Pintu Masuk Utama (Landing Page) MasjidHub
/// Menyediakan 3 Jalur Akses Pengguna Profesional dan Ringkasan Arsitektur Modular
class LandingPage extends StatefulWidget {
  final AppState appState;

  const LandingPage({super.key, required this.appState});

  @override
  State<LandingPage> createState() => _LandingPageState();
}

class _LandingPageState extends State<LandingPage> {
  final ScrollController _scrollController = ScrollController();

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isDesktop = ResponsiveLayout.isDesktop(context);
    final isMobile = ResponsiveLayout.isMobile(context);

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      body: SingleChildScrollView(
        controller: _scrollController,
        child: Column(
          children: [
            // Header / Navbar Landing Page
            _buildNavbar(context, isDesktop),

            // Hero Section
            _buildHeroSection(context, isDesktop, isMobile),

            // Tiga Pintu Akses Pengguna Utama
            _buildAccessSection(context, isDesktop),

            // Keunggulan Sistem & Arsitektur Modular (Menggantikan Bagian Sampel Evaluasi)
            _buildPlatformPillarsSection(context, isDesktop),

            // Arsitektur Modular Bebas Tier Highlight
            _buildModularHighlightSection(context, isDesktop),

            // Footer
            _buildFooter(context),
          ],
        ),
      ),
    );
  }

  // --- Navbar ---
  Widget _buildNavbar(BuildContext context, bool isDesktop) {
    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: isDesktop ? 48 : 20,
        vertical: 16,
      ),
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(bottom: BorderSide(color: AppColors.border, width: 1)),
      ),
      child: Row(
        children: [
          // Logo & Nama
          InkWell(
            onTap: () => widget.appState.navigateTo(AppView.landing),
            borderRadius: BorderRadius.circular(10),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: AppColors.primary,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const Icon(
                    Icons.mosque,
                    color: Colors.white,
                    size: 22,
                  ),
                ),
                const SizedBox(width: 12),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      AppConstants.appShortName,
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                        color: AppColors.primary,
                        letterSpacing: 0.5,
                      ),
                    ),
                    const Text(
                      'Sistem Manajemen Masjid Terpadu',
                      style: TextStyle(
                        fontSize: 11,
                        color: AppColors.textSecondary,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),

          const Spacer(),

          // Akses Cepat Tamu
          TextButton.icon(
            onPressed: () => widget.appState.enterAsGuest(),
            icon: const Icon(
              Icons.explore_outlined,
              size: 16,
              color: AppColors.textSecondary,
            ),
            label: const Text(
              'Portal Tamu',
              style: TextStyle(color: AppColors.textSecondary, fontSize: 13),
            ),
          ),
          const SizedBox(width: 10),

          // Tombol Masuk Jemaah
          OutlinedButton.icon(
            onPressed: () => widget.appState.openJemaahLogin(),
            icon: const Icon(Icons.badge_outlined, size: 16),
            label: const Text('KTA Jemaah', style: TextStyle(fontSize: 13)),
            style: OutlinedButton.styleFrom(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            ),
          ),
          const SizedBox(width: 10),

          // Tombol Masuk Admin Masjid
          ElevatedButton.icon(
            onPressed: () => widget.appState.openMosqueAdminLogin(),
            icon: const Icon(Icons.lock_outline, size: 16),
            label: const Text('Admin Masjid', style: TextStyle(fontSize: 13)),
            style: ElevatedButton.styleFrom(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            ),
          ),
        ],
      ),
    );
  }

  // --- Hero Section ---
  Widget _buildHeroSection(
    BuildContext context,
    bool isDesktop,
    bool isMobile,
  ) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.symmetric(
        horizontal: isDesktop ? 48 : 20,
        vertical: isDesktop ? 64 : 40,
      ),
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          colors: [Color(0xFF0F3E29), Color(0xFF135D3B), Color(0xFF1B7A4E)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1100),
          child: Column(
            children: [
              // Badge Profesional MasjidHub
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 6,
                ),
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(
                    color: Colors.white.withValues(alpha: 0.25),
                  ),
                ),
                child: const Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      Icons.verified_outlined,
                      color: AppColors.secondary,
                      size: 16,
                    ),
                    SizedBox(width: 8),
                    Text(
                      'Platform Tata Kelola Ekosistem Masjid Digital Terpadu',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 24),

              // Judul Utama
              Text(
                'Dari Masjid, Tumbuh Kebaikan untuk Umat',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: isMobile ? 28 : 42,
                  fontWeight: FontWeight.w800,
                  color: Colors.white,
                  height: 1.25,
                  letterSpacing: -0.5,
                ),
              ),

              const SizedBox(height: 16),

              // Deskripsi
              ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 720),
                child: Text(
                  'Setiap masjid memiliki amanah dan perjuangan dalam melayani umat. MasjidHub hadir untuk mendampingi para pengurus dalam mengelola kegiatan dan pelayanan masjid agar semakin tertata dan membawa manfaat bagi jamaah.',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: isMobile ? 14 : 16,
                    color: Colors.white.withValues(alpha: 0.9),
                    height: 1.6,
                  ),
                ),
              ),

              const SizedBox(height: 36),

              // Quick Action Buttons
              Wrap(
                spacing: 14,
                runSpacing: 12,
                alignment: WrapAlignment.center,
                children: [
                  ElevatedButton.icon(
                    onPressed: () => widget.appState.enterAsGuest(),
                    icon: const Icon(Icons.public, color: AppColors.primary),
                    label: const Text('Eksplorasi Portal Tamu'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.white,
                      foregroundColor: AppColors.primary,
                      elevation: 3,
                      padding: const EdgeInsets.symmetric(
                        horizontal: 22,
                        vertical: 15,
                      ),
                      textStyle: const TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 13.5,
                      ),
                    ),
                  ),
                  OutlinedButton.icon(
                    onPressed: () => widget.appState.openMosqueAdminLogin(),
                    icon: const Icon(
                      Icons.manage_accounts_outlined,
                      color: Colors.white,
                    ),
                    label: const Text('Login Admin Masjid'),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.white,
                      side: const BorderSide(color: Colors.white, width: 1.5),
                      padding: const EdgeInsets.symmetric(
                        horizontal: 22,
                        vertical: 15,
                      ),
                      textStyle: const TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 13.5,
                      ),
                    ),
                  ),
                  OutlinedButton.icon(
                    onPressed: () => widget.appState.openPlatformAdminLogin(),
                    icon: const Icon(
                      Icons.admin_panel_settings_outlined,
                      color: Colors.white,
                    ),
                    label: const Text('Admin Platform'),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.white.withValues(alpha: 0.85),
                      side: BorderSide(
                        color: Colors.white.withValues(alpha: 0.4),
                        width: 1,
                      ),
                      padding: const EdgeInsets.symmetric(
                        horizontal: 18,
                        vertical: 15,
                      ),
                      textStyle: const TextStyle(
                        fontWeight: FontWeight.w600,
                        fontSize: 13,
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  // --- 3 Pintu Akses Pengguna Utama ---
  Widget _buildAccessSection(BuildContext context, bool isDesktop) {
    return Padding(
      padding: EdgeInsets.symmetric(
        horizontal: isDesktop ? 48 : 20,
        vertical: 48,
      ),
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 1100),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Center(
              child: Column(
                children: [
                  Text(
                    'SELAMAT DATANG DI MASJIDHUB',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: AppColors.primary,
                      letterSpacing: 1.5,
                    ),
                  ),
                  SizedBox(height: 8),
                  Text(
                    'Pilih Jalur Akses Sesuai Peran Anda',
                    style: TextStyle(
                      fontSize: 26,
                      fontWeight: FontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  SizedBox(height: 8),
                  Text(
                    'Pilih jalur akses Anda untuk mengambil bagian dalam memakmurkan masjid dan memberikan pelayanan terbaik bagi jamaah',
                    style: TextStyle(
                      fontSize: 14,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 36),

            // Grid 3 Kartu Akses
            LayoutBuilder(
              builder: (context, constraints) {
                final isNarrow = constraints.maxWidth < 900;
                final card1 = _buildRoleCard(
                  context: context,
                  icon: Icons.admin_panel_settings,
                  iconColor: const Color(0xFF6366F1),
                  iconBg: const Color(0xFFEEF2FF),
                  badgeText: 'Kewenangan Pusat',
                  badgeColor: StatusBadgeColor.info,
                  title: 'Admin Platform',
                  subtitle: 'Pengawas sistem multi-masjid terpadu',
                  features: const [
                    'Monitoring seluruh data masjid terdaftar',
                    'Katalog & konfigurasi modul global',
                    'Manajemen akun seluruh pengguna sistem',
                    'Pemantauan performa & keandalan platform',
                  ],
                  actionLabel: 'Masuk Admin Platform',
                  onAction: () => widget.appState.openPlatformAdminLogin(),
                );

                final card2 = _buildRoleCard(
                  context: context,
                  icon: Icons.manage_accounts,
                  iconColor: AppColors.primary,
                  iconBg: AppColors.primaryContainer,
                  badgeText: 'Pengurus Takmir',
                  badgeColor: StatusBadgeColor.success,
                  title: 'Admin Masjid',
                  subtitle: 'Pengelola operasional masjid terisolasi',
                  features: const [
                    'Manajemen profil & legalitas masjid mandiri',
                    'Pencatatan keuangan kas & infaq transparan',
                    'Agenda kegiatan ibadah & kajian jemaah',
                    'Aktivasi modul independen bebas tier',
                  ],
                  actionLabel: 'Masuk Admin Masjid',
                  onAction: () => widget.appState.openMosqueAdminLogin(),
                  secondaryLabel: 'Daftarkan Masjid / Buat Akun Takmir',
                  onSecondaryAction: () =>
                      widget.appState.openMosqueRegistration(),
                );

                final card3 = _buildRoleCard(
                  context: context,
                  icon: Icons.people_alt,
                  iconColor: const Color(0xFF0D9488),
                  iconBg: const Color(0xFFCCFBF1),
                  badgeText: 'Masyarakat & Jemaah',
                  badgeColor: StatusBadgeColor.primary,
                  title: 'Publik & Jemaah',
                  subtitle: 'Akses tamu anonim atau jemaah terdaftar',
                  features: const [
                    'Informasi publik & jadwal shalat (Tamu)',
                    'Transparansi rekening donasi & infaq (Tamu)',
                    'Nomor Keanggotaan & KTA Digital (Jemaah)',
                    'Pendaftaran kegiatan kajian & riwayat (Jemaah)',
                  ],
                  actionLabel: 'Login Jemaah Terdaftar',
                  onAction: () => widget.appState.openJemaahLogin(),
                  secondaryLabel: 'Daftar sebagai Jemaah',
                  onSecondaryAction: () => widget.appState.openJemaahRegister(),
                  tertiaryLabel: 'Jelajahi sebagai Tamu',
                  onTertiaryAction: () => widget.appState.enterAsGuest(),
                );

                if (isNarrow) {
                  return Column(
                    children: [
                      card1,
                      const SizedBox(height: 20),
                      card2,
                      const SizedBox(height: 20),
                      card3,
                    ],
                  );
                }

                return IntrinsicHeight(
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Expanded(child: card1),
                      const SizedBox(width: 20),
                      Expanded(child: card2),
                      const SizedBox(width: 20),
                      Expanded(child: card3),
                    ],
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }

  // Komponen Kartu Pintu Akses
  Widget _buildRoleCard({
    required BuildContext context,
    required IconData icon,
    required Color iconColor,
    required Color iconBg,
    required String badgeText,
    required StatusBadgeColor badgeColor,
    required String title,
    required String subtitle,
    required List<String> features,
    required String actionLabel,
    required VoidCallback onAction,
    String? secondaryLabel,
    VoidCallback? onSecondaryAction,
    String? tertiaryLabel,
    VoidCallback? onTertiaryAction,
  }) {
    return CustomCard(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: iconBg,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Icon(icon, color: iconColor, size: 24),
              ),
              const SizedBox(width: 8),
              Flexible(
                child: StatusBadge(
                  text: badgeText,
                  color: badgeColor,
                  isDense: true,
                ),
              ),
            ],
          ),
          const SizedBox(height: 18),
          Text(
            title,
            style: const TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            subtitle,
            style: const TextStyle(
              fontSize: 13,
              color: AppColors.textSecondary,
            ),
          ),
          const SizedBox(height: 16),
          const Divider(height: 1, color: AppColors.border),
          const SizedBox(height: 16),
          // Daftar Fitur
          ...features.map(
            (f) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(
                    Icons.check_circle_rounded,
                    size: 16,
                    color: AppColors.primary,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      f,
                      style: const TextStyle(
                        fontSize: 12.5,
                        color: AppColors.textPrimary,
                        height: 1.4,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          // Tombol Aksi Utama
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: onAction,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 13),
              ),
              child: Text(
                actionLabel,
                style: const TextStyle(fontWeight: FontWeight.bold),
              ),
            ),
          ),
          if (secondaryLabel != null && onSecondaryAction != null) ...[
            const SizedBox(height: 8),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton(
                onPressed: onSecondaryAction,
                style: OutlinedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 11),
                ),
                child: Text(
                  secondaryLabel,
                  style: const TextStyle(
                    fontWeight: FontWeight.w600,
                    fontSize: 12.5,
                  ),
                ),
              ),
            ),
          ],
          if (tertiaryLabel != null && onTertiaryAction != null) ...[
            const SizedBox(height: 6),
            SizedBox(
              width: double.infinity,
              child: TextButton(
                onPressed: onTertiaryAction,
                child: Text(
                  tertiaryLabel,
                  style: const TextStyle(fontSize: 12),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  // --- Bagian Pengganti Sampel Riset: Keunggulan Sistem & Tata Kelola Profesional ---
  Widget _buildPlatformPillarsSection(BuildContext context, bool isDesktop) {
    return Container(
      width: double.infinity,
      color: Colors.white,
      padding: EdgeInsets.symmetric(
        horizontal: isDesktop ? 48 : 20,
        vertical: 54,
      ),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1100),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Center(
                child: Column(
                  children: [
                    Text(
                      'KEUNGGULAN PLATFORM MASJIDHUB',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: AppColors.primary,
                        letterSpacing: 1.5,
                      ),
                    ),
                    SizedBox(height: 8),
                    Text(
                      'Empat Pilar Tata Kelola Masjid Berkelanjutan',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    SizedBox(height: 8),
                    Text(
                      'Menghubungkan takmir dan jemaah melalui sistem terpadu yang aman, transparan, dan terukur.',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 14,
                        color: AppColors.textSecondary,
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 36),

              // Grid 4 Pilar
              LayoutBuilder(
                builder: (context, constraints) {
                  final isNarrow = constraints.maxWidth < 750;
                  final p1 = _buildPillarCard(
                    icon: Icons.shield_outlined,
                    iconColor: AppColors.primary,
                    iconBg: AppColors.primaryContainer,
                    title: 'Isolasi Data Entitas Mandiri',
                    description:
                        'Setiap masjid memiliki data keuangan, kegiatan, dan inventaris yang terisolasi secara ketat. Pengurus takmir hanya dapat mengakses masjid yang ditugaskan.',
                  );

                  final p2 = _buildPillarCard(
                    icon: Icons.extension_outlined,
                    iconColor: const Color(0xFF6366F1),
                    iconBg: const Color(0xFFEEF2FF),
                    title: 'Modularitas Tanpa Batasan Tier',
                    description:
                        'Takmir bebas mengaktifkan modul layanan (Keuangan, Kegiatan, Info Publik, Zakat, Inventaris) sesuai kapasitas organisasi tanpa biaya paket komersial.',
                  );

                  final p3 = _buildPillarCard(
                    icon: Icons.account_balance_wallet_outlined,
                    iconColor: const Color(0xFF0284C7),
                    iconBg: const Color(0xFFE0F2FE),
                    title: 'Transparansi Finansial Real-Time',
                    description:
                        'Pencatatan kas pemasukan dan pengeluaran secara akuntabel, disertai rekapitulasi saldo terbuka untuk membangun kepercayaan jemaah dan donatur.',
                  );

                  final p4 = _buildPillarCard(
                    icon: Icons.badge_outlined,
                    iconColor: const Color(0xFF0D9488),
                    iconBg: const Color(0xFFCCFBF1),
                    title: 'Kartu Anggota & Layanan Jemaah',
                    description:
                        'Jemaah memperoleh KTA Digital dengan nomor keanggotaan unik, kemudahan mendaftar kajian, dan keterhubungan langsung dengan takmir masjid.',
                  );

                  if (isNarrow) {
                    return Column(
                      children: [
                        p1,
                        const SizedBox(height: 16),
                        p2,
                        const SizedBox(height: 16),
                        p3,
                        const SizedBox(height: 16),
                        p4,
                      ],
                    );
                  }

                  return Column(
                    children: [
                      Row(
                        children: [
                          Expanded(child: p1),
                          const SizedBox(width: 20),
                          Expanded(child: p2),
                        ],
                      ),
                      const SizedBox(height: 20),
                      Row(
                        children: [
                          Expanded(child: p3),
                          const SizedBox(width: 20),
                          Expanded(child: p4),
                        ],
                      ),
                    ],
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildPillarCard({
    required IconData icon,
    required Color iconColor,
    required Color iconBg,
    required String title,
    required String description,
  }) {
    return Container(
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: const Color(0xFFF8FAFC),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: iconBg,
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: iconColor, size: 24),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  description,
                  style: const TextStyle(
                    fontSize: 13,
                    color: AppColors.textSecondary,
                    height: 1.45,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // --- Modular Architecture Highlight ---
  Widget _buildModularHighlightSection(BuildContext context, bool isDesktop) {
    return Padding(
      padding: EdgeInsets.symmetric(
        horizontal: isDesktop ? 48 : 20,
        vertical: 48,
      ),
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 1100),
        child: Container(
          padding: EdgeInsets.all(isDesktop ? 36 : 24),
          decoration: BoxDecoration(
            color: const Color(0xFF0F172A),
            borderRadius: BorderRadius.circular(16),
          ),
          child: Column(
            children: [
              const Row(
                children: [
                  Icon(
                    Icons.layers_outlined,
                    color: AppColors.secondary,
                    size: 24,
                  ),
                  SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      'Arsitektur Modular Bebas Tier (Tier-Free Architecture)',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              const Text(
                'MasjidHub menolak pendekatan komersial kaku berbasis paket langganan (Basic, Pro, Premium, Tier 1/2/3). Setiap takmir masjid berhak secara mandiri memilih modul yang dibutuhkan sesuai kapasitas organisasinya, baik masjid raya kota, masjid kampus, maupun masjid pedesaan.',
                style: TextStyle(
                  color: Color(0xFF94A3B8),
                  fontSize: 13.5,
                  height: 1.5,
                ),
              ),
              const SizedBox(height: 24),
              Wrap(
                spacing: 16,
                runSpacing: 12,
                children: [
                  _buildPill('Modul Inti Selalu Tersedia', Icons.check),
                  _buildPill('Katalog Modul Dinamis', Icons.extension),
                  _buildPill('Isolasi Data Aman Antar-Entitas', Icons.security),
                  _buildPill('Siap Integrasi REST API & MySQL', Icons.code),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildPill(String title, IconData icon) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
      decoration: BoxDecoration(
        color: const Color(0xFF1E293B),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: const Color(0xFF334155)),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, color: AppColors.secondary, size: 14),
          const SizedBox(width: 8),
          Text(
            title,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 12,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }

  // --- Footer ---
  Widget _buildFooter(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 24),
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(top: BorderSide(color: AppColors.border, width: 1)),
      ),
      child: Center(
        child: Column(
          children: [
            Text(
              '${AppConstants.appName} © ${DateTime.now().year} — Sistem Manajemen Masjid Terpadu Berbasis Web',
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 12,
                color: AppColors.textSecondary,
                fontWeight: FontWeight.w500,
              ),
            ),
            const SizedBox(height: 4),
            const Text(
              'Teknologi Frontend: Flutter Web • Arsitektur Modular Multi-Entitas',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 11, color: AppColors.textMuted),
            ),
          ],
        ),
      ),
    );
  }
}
