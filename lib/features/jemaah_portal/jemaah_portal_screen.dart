import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import '../../core/utils/date_formatter.dart';
import '../../core/utils/responsive_layout.dart';
import '../../core/widgets/confirmation_dialog.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/empty_state_view.dart';
import '../../core/widgets/notification_toast.dart';
import '../../core/widgets/status_badge.dart';
import '../../models/activity_model.dart';
import '../../services/app_state.dart';

/// Portal Personalisasi untuk Jemaah Terdaftar (KTA Digital, Riwayat & Pendaftaran Kegiatan)
class JemaahPortalScreen extends StatefulWidget {
  final AppState appState;

  const JemaahPortalScreen({super.key, required this.appState});

  @override
  State<JemaahPortalScreen> createState() => _JemaahPortalScreenState();
}

class _JemaahPortalScreenState extends State<JemaahPortalScreen> {
  int _activeTab =
      0; // 0: KTA & Ringkasan, 1: Kegiatan Saya, 2: Agenda Masjid, 3: Pengumuman

  @override
  Widget build(BuildContext context) {
    final user = widget.appState.currentUser;
    final mosque = widget.appState.selectedMosque;
    final isDesktop = ResponsiveLayout.isDesktop(context);

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      body: Column(
        children: [
          // Header / Navbar Jemaah Portal
          _buildNavbar(context, user, mosque, isDesktop),

          // Area Konten Utama
          Expanded(
            child: SingleChildScrollView(
              padding: EdgeInsets.symmetric(
                horizontal: isDesktop ? 48 : 20,
                vertical: 24,
              ),
              child: Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 1100),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Banner Sambutan Jemaah
                      _buildWelcomeBanner(user, mosque, isDesktop),

                      const SizedBox(height: 24),

                      // Navigasi Tab Portal
                      _buildTabBar(),

                      const SizedBox(height: 24),

                      // Konten Tab Aktif
                      _buildTabContent(user, mosque, isDesktop),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  // --- Navbar Jemaah ---
  Widget _buildNavbar(
    BuildContext context,
    dynamic user,
    dynamic mosque,
    bool isDesktop,
  ) {
    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: isDesktop ? 48 : 20,
        vertical: 14,
      ),
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(bottom: BorderSide(color: AppColors.border, width: 1)),
      ),
      child: Row(
        children: [
          // Logo & Nama
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: const Color(0xFF0D9488),
              borderRadius: BorderRadius.circular(10),
            ),
            child: const Icon(Icons.badge, color: Colors.white, size: 20),
          ),
          const SizedBox(width: 12),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                AppConstants.appShortName,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: AppColors.primary,
                  letterSpacing: 0.5,
                ),
              ),
              const Text(
                'Portal Personalisasi Jemaah Terdaftar',
                style: TextStyle(fontSize: 11, color: AppColors.textSecondary),
              ),
            ],
          ),

          const Spacer(),

          // Badge Masjid Afiliasi
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(
              color: AppColors.surfaceMuted,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: AppColors.border),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.mosque, size: 14, color: AppColors.primary),
                const SizedBox(width: 6),
                Text(
                  mosque.name,
                  style: const TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                    color: AppColors.textPrimary,
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(width: 14),

          // Tombol Keluar
          IconButton(
            icon: const Icon(Icons.logout, size: 20, color: AppColors.danger),
            tooltip: 'Keluar dari Portal Jemaah',
            splashRadius: 20,
            onPressed: () async {
              final confirm = await ConfirmationDialog.show(
                context,
                title: 'Keluar dari Akun Jemaah',
                message:
                    'Apakah Anda ingin keluar dari sesi jemaah dan kembali ke halaman beranda?',
                confirmLabel: 'Ya, Keluar',
                isDestructive: true,
              );
              if (confirm && context.mounted) {
                widget.appState.logout();
                NotificationToast.showInfo(context, 'Berhasil keluar.');
              }
            },
          ),
        ],
      ),
    );
  }

  // --- Banner Sambutan ---
  Widget _buildWelcomeBanner(dynamic user, dynamic mosque, bool isDesktop) {
    return Container(
      width: double.infinity,
      padding: EdgeInsets.all(isDesktop ? 24 : 18),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF0F3E29), Color(0xFF135D3B)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        children: [
          CircleAvatar(
            radius: 26,
            backgroundColor: Colors.white.withValues(alpha: 0.2),
            child: const Icon(Icons.person, color: Colors.white, size: 30),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Text(
                      'Ahlan wa Sahlan, ${user.name}',
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(width: 8),
                    const StatusBadge(
                      text: 'Jemaah Aktif',
                      color: StatusBadgeColor.success,
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Text(
                  'Nomor Anggota (KTA): ${user.membershipNumber ?? "-"} • Afiliasi: ${mosque.name}',
                  style: TextStyle(
                    fontSize: 13,
                    color: Colors.white.withValues(alpha: 0.85),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // --- Navigasi Tab Bar ---
  Widget _buildTabBar() {
    return Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.all(Radius.circular(10)),
        border: Border.fromBorderSide(BorderSide(color: AppColors.border)),
      ),
      child: Row(
        children: [
          _buildTabItem(
            index: 0,
            label: 'KTA & Profil',
            icon: Icons.badge_outlined,
          ),
          _buildTabItem(
            index: 1,
            label: 'Kegiatan yang Saya Ikuti',
            icon: Icons.event_available,
            badgeCount:
                widget.appState.currentUser.registeredActivityIds.length,
          ),
          _buildTabItem(
            index: 2,
            label: 'Agenda Kegiatan Masjid',
            icon: Icons.calendar_month,
          ),
          _buildTabItem(
            index: 3,
            label: 'Pengumuman Resmi',
            icon: Icons.campaign_outlined,
          ),
        ],
      ),
    );
  }

  Widget _buildTabItem({
    required int index,
    required String label,
    required IconData icon,
    int? badgeCount,
  }) {
    final isSelected = _activeTab == index;
    return Expanded(
      child: InkWell(
        onTap: () => setState(() => _activeTab = index),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 14),
          decoration: BoxDecoration(
            border: Border(
              bottom: BorderSide(
                color: isSelected ? AppColors.primary : Colors.transparent,
                width: 3,
              ),
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                icon,
                size: 16,
                color: isSelected ? AppColors.primary : AppColors.textSecondary,
              ),
              const SizedBox(width: 8),
              Text(
                label,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
                  color: isSelected
                      ? AppColors.primary
                      : AppColors.textSecondary,
                ),
              ),
              if (badgeCount != null && badgeCount > 0) ...[
                const SizedBox(width: 6),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 6,
                    vertical: 2,
                  ),
                  decoration: BoxDecoration(
                    color: isSelected
                        ? AppColors.primary
                        : AppColors.textSecondary,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    badgeCount.toString(),
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 10,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  // --- Render Konten Sesuai Tab ---
  Widget _buildTabContent(dynamic user, dynamic mosque, bool isDesktop) {
    switch (_activeTab) {
      case 0:
        return _buildKtaAndProfileTab(user, mosque, isDesktop);
      case 1:
        return _buildMyActivitiesTab(user);
      case 2:
        return _buildBrowseActivitiesTab(user);
      case 3:
        return _buildAnnouncementsTab();
      default:
        return _buildKtaAndProfileTab(user, mosque, isDesktop);
    }
  }

  // --- Tab 0: Kartu KTA Digital & Profil ---
  Widget _buildKtaAndProfileTab(dynamic user, dynamic mosque, bool isDesktop) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final isNarrow = constraints.maxWidth < 800;
        return Flex(
          direction: isNarrow ? Axis.vertical : Axis.horizontal,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Kartu Tanda Anggota (KTA Digital) Eksklusif
            Expanded(
              flex: isNarrow ? 0 : 6,
              child: Container(
                padding: const EdgeInsets.all(28),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [
                      Color(0xFF064E3B),
                      Color(0xFF047857),
                      Color(0xFF059669),
                    ],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                  borderRadius: BorderRadius.circular(16),
                  boxShadow: [
                    BoxShadow(
                      color: const Color(0xFF064E3B).withValues(alpha: 0.3),
                      blurRadius: 16,
                      offset: const Offset(0, 8),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Header KTA
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(8),
                              decoration: BoxDecoration(
                                color: Colors.white.withValues(alpha: 0.2),
                                borderRadius: BorderRadius.circular(8),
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
                              children: [
                                Text(
                                  AppConstants.appName.toUpperCase(),
                                  style: const TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.bold,
                                    color: AppColors.secondary,
                                    letterSpacing: 1.5,
                                  ),
                                ),
                                const Text(
                                  'KARTU TANDA ANGGOTA DIGITAL',
                                  style: TextStyle(
                                    fontSize: 10,
                                    color: Colors.white,
                                    letterSpacing: 1,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.2),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: const Text(
                            'TERVERIFIKASI',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                              letterSpacing: 0.5,
                            ),
                          ),
                        ),
                      ],
                    ),

                    const SizedBox(height: 36),

                    // Nomor KTA
                    Text(
                      user.membershipNumber ?? 'JM-2026-00000',
                      style: const TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                        letterSpacing: 2,
                        fontFamily: 'monospace',
                      ),
                    ),

                    const SizedBox(height: 18),

                    // Detail Pemegang Kartu
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'NAMA JEMAAH',
                              style: TextStyle(
                                fontSize: 10,
                                color: Colors.white.withValues(alpha: 0.7),
                                letterSpacing: 1,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              user.name,
                              style: const TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.bold,
                                color: Colors.white,
                              ),
                            ),
                            const SizedBox(height: 10),
                            Text(
                              'MASJID DOMISILI / AFILIASI',
                              style: TextStyle(
                                fontSize: 10,
                                color: Colors.white.withValues(alpha: 0.7),
                                letterSpacing: 1,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              mosque.name,
                              style: const TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w600,
                                color: Colors.white,
                              ),
                            ),
                          ],
                        ),
                        // Simulasi QR Code Check-in
                        Container(
                          padding: const EdgeInsets.all(8),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: const Icon(
                            Icons.qr_code_2,
                            color: AppColors.primaryDark,
                            size: 52,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),

            SizedBox(width: isNarrow ? 0 : 24, height: isNarrow ? 24 : 0),

            // Rincian Akun & Profil
            Expanded(
              flex: isNarrow ? 0 : 5,
              child: CustomCard(
                padding: const EdgeInsets.all(24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Informasi Akun Jemaah',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 16),
                    _buildProfileRow(
                      'Email Terdaftar',
                      user.email,
                      Icons.email_outlined,
                    ),
                    _buildProfileRow(
                      'Nomor WhatsApp',
                      user.phone,
                      Icons.phone_outlined,
                    ),
                    _buildProfileRow(
                      'Masjid Afiliasi',
                      mosque.name,
                      Icons.mosque_outlined,
                    ),
                    _buildProfileRow(
                      'Status Akun',
                      user.isActive ? 'Aktif' : 'Nonaktif',
                      Icons.verified_user_outlined,
                    ),
                    _buildProfileRow(
                      'Terakhir Masuk',
                      DateFormatter.formatDateTime(user.lastLogin),
                      Icons.access_time,
                    ),
                    const SizedBox(height: 20),
                    const Divider(height: 1, color: AppColors.border),
                    const SizedBox(height: 14),
                    const Text(
                      'Manfaat KTA Digital: Digunakan untuk presensi kajian, pendaftaran acara spesial, serta pengajuan layanan sosial takmir.',
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                        height: 1.4,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        );
      },
    );
  }

  Widget _buildProfileRow(String label, String value, IconData icon) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 16, color: AppColors.primary),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  label,
                  style: const TextStyle(
                    fontSize: 11,
                    color: AppColors.textSecondary,
                  ),
                ),
                Text(
                  value,
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textPrimary,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // --- Tab 1: Kegiatan yang Saya Ikuti ---
  Widget _buildMyActivitiesTab(dynamic user) {
    final registeredIds = List<String>.from(user.registeredActivityIds);
    final myActivities = widget.appState.activities
        .where((a) => registeredIds.contains(a.id))
        .toList();

    if (myActivities.isEmpty) {
      return CustomCard(
        padding: const EdgeInsets.all(40),
        child: EmptyStateView(
          icon: Icons.event_busy,
          title: 'Belum Ada Kegiatan yang Diikuti',
          description:
              'Anda belum mendaftar kegiatan ibadah atau kajian apa pun. Buka tab "Agenda Kegiatan Masjid" untuk mendaftar.',
          actionLabel: 'Lihat Agenda Kegiatan',
          onAction: () => setState(() => _activeTab = 2),
        ),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'Daftar Kegiatan yang Diikuti (${myActivities.length})',
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: AppColors.textPrimary,
              ),
            ),
            StatusBadge(
              text: '${myActivities.length} Terdaftar',
              color: StatusBadgeColor.success,
            ),
          ],
        ),
        const SizedBox(height: 16),
        ...myActivities.map((act) => _buildMyActivityCard(act)),
      ],
    );
  }

  Widget _buildMyActivityCard(ActivityModel act) {
    final mosqueMatch = widget.appState.mosques.firstWhere(
      (m) => m.id == act.mosqueId,
      orElse: () => widget.appState.selectedMosque,
    );

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.border),
      ),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Tanggal Badge
            Container(
              width: 60,
              padding: const EdgeInsets.symmetric(vertical: 10),
              decoration: BoxDecoration(
                color: AppColors.primaryContainer,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Column(
                children: [
                  Text(
                    act.date.day.toString(),
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: AppColors.primary,
                    ),
                  ),
                  Text(
                    DateFormatter.getMonthName(
                      act.date.month,
                    ).substring(0, 3).toUpperCase(),
                    style: const TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: AppColors.primary,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      StatusBadge(
                        text: act.category,
                        color: StatusBadgeColor.primary,
                      ),
                      const SizedBox(width: 8),
                      Text(
                        mosqueMatch.name,
                        style: const TextStyle(
                          fontSize: 11,
                          color: AppColors.textSecondary,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    act.title,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Row(
                    children: [
                      const Icon(
                        Icons.access_time,
                        size: 14,
                        color: AppColors.textSecondary,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        act.time,
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                      ),
                      const SizedBox(width: 14),
                      const Icon(
                        Icons.place,
                        size: 14,
                        color: AppColors.textSecondary,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        act.location,
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ],
                  ),
                  if (act.speaker.isNotEmpty) ...[
                    const SizedBox(height: 6),
                    Text(
                      'Penceramah / Pemateri: ${act.speaker}',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.primary,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ],
              ),
            ),
            // Tombol Batalkan Pendaftaran
            OutlinedButton(
              onPressed: () async {
                final confirm = await ConfirmationDialog.show(
                  context,
                  title: 'Batalkan Pendaftaran',
                  message:
                      'Apakah Anda yakin ingin membatalkan kehadiran pada kegiatan "${act.title}"?',
                  confirmLabel: 'Ya, Batalkan',
                  isDestructive: true,
                );
                if (confirm && mounted) {
                  await widget.appState.toggleActivityRegistration(act.id);
                  if (mounted) {
                    NotificationToast.showInfo(
                      context,
                      'Pendaftaran kegiatan berhasil dibatalkan.',
                    );
                  }
                }
              },
              style: OutlinedButton.styleFrom(
                foregroundColor: AppColors.danger,
                side: const BorderSide(color: AppColors.danger),
                padding: const EdgeInsets.symmetric(
                  horizontal: 14,
                  vertical: 10,
                ),
              ),
              child: const Text('Batalkan', style: TextStyle(fontSize: 12)),
            ),
          ],
        ),
      ),
    );
  }

  // --- Tab 2: Agenda Kegiatan Masjid & Pendaftaran ---
  Widget _buildBrowseActivitiesTab(dynamic user) {
    final activities = widget.appState.selectedMosqueActivities;
    final registeredIds = List<String>.from(user.registeredActivityIds);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Agenda Kegiatan ${widget.appState.selectedMosque.name}',
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Klik tombol "Daftar Kegiatan" untuk mengamankan kehadiran Anda.',
                  style: TextStyle(
                    fontSize: 13,
                    color: AppColors.textSecondary,
                  ),
                ),
              ],
            ),
            StatusBadge(
              text: '${activities.length} Kegiatan Terjadwal',
              color: StatusBadgeColor.info,
            ),
          ],
        ),
        const SizedBox(height: 20),
        if (activities.isEmpty)
          const CustomCard(
            padding: EdgeInsets.all(40),
            child: EmptyStateView(
              icon: Icons.event_busy,
              title: 'Belum Ada Kegiatan Terjadwal',
              description:
                  'Takmir masjid belum mengumumkan jadwal kegiatan baru.',
            ),
          )
        else
          ...activities.map((act) {
            final isRegistered = registeredIds.contains(act.id);
            return Container(
              margin: const EdgeInsets.only(bottom: 16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: isRegistered
                      ? AppColors.primary.withValues(alpha: 0.5)
                      : AppColors.border,
                  width: isRegistered ? 1.5 : 1,
                ),
              ),
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 55,
                      padding: const EdgeInsets.symmetric(vertical: 8),
                      decoration: BoxDecoration(
                        color: AppColors.surfaceMuted,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Column(
                        children: [
                          Text(
                            act.date.day.toString(),
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.bold,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          Text(
                            DateFormatter.getMonthName(
                              act.date.month,
                            ).substring(0, 3).toUpperCase(),
                            style: const TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                              color: AppColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              StatusBadge(
                                text: act.category,
                                color: StatusBadgeColor.primary,
                              ),
                              if (isRegistered) ...[
                                const SizedBox(width: 8),
                                const StatusBadge(
                                  text: 'Sudah Terdaftar',
                                  color: StatusBadgeColor.success,
                                ),
                              ],
                            ],
                          ),
                          const SizedBox(height: 6),
                          Text(
                            act.title,
                            style: const TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.bold,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            act.description,
                            style: const TextStyle(
                              fontSize: 12.5,
                              color: AppColors.textSecondary,
                              height: 1.4,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Row(
                            children: [
                              const Icon(
                                Icons.access_time,
                                size: 14,
                                color: AppColors.textSecondary,
                              ),
                              const SizedBox(width: 4),
                              Text(
                                act.time,
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: AppColors.textSecondary,
                                ),
                              ),
                              const SizedBox(width: 12),
                              const Icon(
                                Icons.place,
                                size: 14,
                                color: AppColors.textSecondary,
                              ),
                              const SizedBox(width: 4),
                              Text(
                                act.location,
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: AppColors.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 12),
                    ElevatedButton.icon(
                      onPressed: () async {
                        final registered = await widget.appState
                            .toggleActivityRegistration(act.id);
                        if (!mounted) return;
                        if (registered) {
                          NotificationToast.showSuccess(
                            context,
                            'Berhasil mendaftar kegiatan: ${act.title}',
                          );
                        } else {
                          NotificationToast.showInfo(
                            context,
                            'Pendaftaran kegiatan dibatalkan.',
                          );
                        }
                      },
                      icon: Icon(
                        isRegistered ? Icons.check : Icons.add,
                        size: 16,
                      ),
                      label: Text(
                        isRegistered ? 'Terdaftar' : 'Daftar',
                        style: const TextStyle(fontSize: 12.5),
                      ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: isRegistered
                            ? AppColors.success
                            : AppColors.primary,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 10,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            );
          }),
      ],
    );
  }

  // --- Tab 3: Pengumuman Masjid ---
  Widget _buildAnnouncementsTab() {
    final announcements = widget.appState.selectedMosqueAnnouncements;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Pengumuman Resmi ${widget.appState.selectedMosque.name}',
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            color: AppColors.textPrimary,
          ),
        ),
        const SizedBox(height: 16),
        if (announcements.isEmpty)
          const CustomCard(
            padding: EdgeInsets.all(40),
            child: EmptyStateView(
              icon: Icons.campaign_outlined,
              title: 'Belum Ada Pengumuman',
              description: 'Belum ada pengumuman baru yang diterbitkan takmir.',
            ),
          )
        else
          ...announcements.map((ann) {
            return Container(
              margin: const EdgeInsets.only(bottom: 14),
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: ann.isPinned
                      ? AppColors.primary.withValues(alpha: 0.5)
                      : AppColors.border,
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      if (ann.isPinned) ...[
                        const Icon(
                          Icons.push_pin,
                          size: 16,
                          color: AppColors.primary,
                        ),
                        const SizedBox(width: 6),
                      ],
                      StatusBadge(
                        text: ann.category,
                        color: StatusBadgeColor.primary,
                      ),
                      const Spacer(),
                      Text(
                        DateFormatter.formatDate(ann.date),
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Text(
                    ann.title,
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    ann.content,
                    style: const TextStyle(
                      fontSize: 13,
                      color: AppColors.textPrimary,
                      height: 1.5,
                    ),
                  ),
                ],
              ),
            );
          }),
      ],
    );
  }
}
