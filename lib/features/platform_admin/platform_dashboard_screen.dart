import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/stat_card.dart';
import '../../core/widgets/status_badge.dart';
import '../../models/user_model.dart';
import '../../services/app_state.dart';

/// Halaman Dashboard Admin Platform
class PlatformDashboardScreen extends StatelessWidget {
  final AppState appState;

  const PlatformDashboardScreen({super.key, required this.appState});

  @override
  Widget build(BuildContext context) {
    final mosques = appState.mosques;
    final totalUsers = appState.users.length;
    final totalModules = appState.systemModules.length;
    final activeModulesCount = appState.moduleConfigs
        .where((c) => c.isEnabled)
        .length;
    final totalActivities = appState.activities.length;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Banner Selamat Datang
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [AppColors.primary, AppColors.primaryDark],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(14),
              boxShadow: [
                BoxShadow(
                  color: AppColors.primary.withValues(alpha: 0.2),
                  blurRadius: 10,
                  offset: const Offset(0, 4),
                ),
              ],
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Wrap(
                        spacing: 8,
                        runSpacing: 4,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: AppColors.accent,
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: const Text(
                              'Platform Multi-Masjid',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 11,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                          const Text(
                            'Arsitektur Modular Bebas Tier',
                            style: TextStyle(
                              color: Colors.white70,
                              fontSize: 12,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      const Text(
                        'Pusat Kendali Ekosistem Masjid Digital',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 22,
                          fontWeight: FontWeight.bold,
                          letterSpacing: -0.5,
                        ),
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'Kelola registrasi masjid, hak akses pengguna, serta distribusi modul operasional secara independen per masjid tanpa batasan paket bertingkat.',
                        style: TextStyle(
                          color: Color(0xFFE2E8F0),
                          fontSize: 13,
                          height: 1.4,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 20),
                const Icon(
                  Icons.dashboard_customize_outlined,
                  size: 72,
                  color: Colors.white24,
                ),
              ],
            ),
          ),

          const SizedBox(height: 24),

          // Metrik Statistik
          LayoutBuilder(
            builder: (context, constraints) {
              final isWide = constraints.maxWidth > 900;
              final isMedium = constraints.maxWidth > 600 && !isWide;

              int crossAxisCount = isWide ? 4 : (isMedium ? 2 : 1);

              return GridView.count(
                crossAxisCount: crossAxisCount,
                crossAxisSpacing: 16,
                mainAxisSpacing: 16,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                childAspectRatio: isWide ? 1.8 : 2.2,
                children: [
                  StatCard(
                    title: 'Total Masjid Terdaftar',
                    value: '${mosques.length}',
                    icon: Icons.mosque,
                    iconColor: AppColors.primary,
                    subtitle: 'Semua entitas aktif beroperasi',
                    onTap: () =>
                        appState.setNavIndex(1), // Pindah ke menu Data Masjid
                  ),
                  StatCard(
                    title: 'Total Pengguna Sistem',
                    value: '$totalUsers',
                    icon: Icons.people,
                    iconColor: AppColors.accent,
                    subtitle: 'Admin Platform, Takmir & Jemaah',
                    onTap: () => appState.setNavIndex(2), // Pindah ke Pengguna
                  ),
                  StatCard(
                    title: 'Modul Sistem Tersedia',
                    value: '$totalModules',
                    icon: Icons.widgets,
                    iconColor: AppColors.info,
                    subtitle: '$activeModulesCount aktivasi terkonfigurasi',
                    onTap: () =>
                        appState.setNavIndex(3), // Pindah ke Katalog Modul
                  ),
                  StatCard(
                    title: 'Total Agenda Kegiatan',
                    value: '$totalActivities',
                    icon: Icons.event,
                    iconColor: AppColors.warning,
                    subtitle: 'Dari seluruh jaringan masjid',
                  ),
                ],
              );
            },
          ),

          const SizedBox(height: 24),

          // Konten 2 Kolom: Masjid Terbaru & Aktivitas Platform
          LayoutBuilder(
            builder: (context, constraints) {
              final isWide = constraints.maxWidth > 900;

              if (isWide) {
                return Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(flex: 6, child: _buildRecentMosquesCard(context)),
                    const SizedBox(width: 20),
                    Expanded(flex: 4, child: _buildSystemActivityFeed()),
                  ],
                );
              }

              return Column(
                children: [
                  _buildRecentMosquesCard(context),
                  const SizedBox(height: 20),
                  _buildSystemActivityFeed(),
                ],
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildRecentMosquesCard(BuildContext context) {
    return CustomCard(
      title: 'Daftar Masjid Terdaftar',
      subtitle: 'Ringkasan entitas masjid dalam jaringan sistem manajemen',
      headerAction: TextButton.icon(
        onPressed: () => appState.setNavIndex(1),
        icon: const Icon(Icons.arrow_forward, size: 16),
        label: const Text('Kelola Semua'),
      ),
      padding: EdgeInsets.zero,
      child: Column(
        children: [
          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: appState.mosques.length,
            separatorBuilder: (context, index) =>
                const Divider(height: 1, color: AppColors.border),
            itemBuilder: (context, index) {
              final m = appState.mosques[index];
              final activeMods = appState
                  .getActiveModulesForMosque(m.id)
                  .length;

              return ListTile(
                contentPadding: const EdgeInsets.symmetric(
                  horizontal: 20,
                  vertical: 8,
                ),
                leading: CircleAvatar(
                  backgroundColor: AppColors.primaryContainer,
                  child: const Icon(
                    Icons.mosque,
                    color: AppColors.primary,
                    size: 20,
                  ),
                ),
                title: Row(
                  children: [
                    Expanded(
                      child: Text(
                        m.name,
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 14,
                        ),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 6,
                        vertical: 2,
                      ),
                      decoration: BoxDecoration(
                        color: AppColors.surfaceMuted,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        m.type,
                        style: const TextStyle(
                          fontSize: 10,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ),
                  ],
                ),
                subtitle: Padding(
                  padding: const EdgeInsets.only(top: 4.0),
                  child: Row(
                    children: [
                      const Icon(
                        Icons.location_on_outlined,
                        size: 14,
                        color: AppColors.textMuted,
                      ),
                      const SizedBox(width: 4),
                      Expanded(
                        child: Text(
                          '${m.city}, ${m.province}',
                          style: const TextStyle(
                            fontSize: 12,
                            color: AppColors.textSecondary,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(width: 8),
                      const Icon(
                        Icons.widgets_outlined,
                        size: 14,
                        color: AppColors.textMuted,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        '$activeMods Modul',
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.primary,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                ),
                trailing: StatusBadge.active(m.isActive),
                onTap: () {
                  appState.setSelectedMosque(m.id);
                  appState.setRole(UserRole.adminMasjid);
                },
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildSystemActivityFeed() {
    return CustomCard(
      title: 'Aktivitas Sistem Terbaru',
      subtitle: 'Log audit dan operasi terpusat data dummy',
      child: Column(
        children: [
          _buildActivityFeedItem(
            icon: Icons.tune,
            iconColor: AppColors.primary,
            title: 'Konfigurasi Modul Diperbarui',
            desc:
                'Masjid Raya Al-Falah mengaktifkan modul Perpustakaan & Kitab.',
            time: '2 jam yang lalu',
          ),
          const Divider(height: 20, color: AppColors.border),
          _buildActivityFeedItem(
            icon: Icons.person_add_outlined,
            iconColor: AppColors.accent,
            title: 'Pengguna Baru Terdaftar',
            desc: 'Admin Masjid Kampus Ulul Albab diverifikasi.',
            time: '5 jam yang lalu',
          ),
          const Divider(height: 20, color: AppColors.border),
          _buildActivityFeedItem(
            icon: Icons.account_balance_wallet_outlined,
            iconColor: AppColors.info,
            title: 'Sinkronisasi Keuangan Selesai',
            desc: 'Rekapitulasi kas bulanan 3 masjid terpantau seimbang.',
            time: '1 hari yang lalu',
          ),
          const Divider(height: 20, color: AppColors.border),
          _buildActivityFeedItem(
            icon: Icons.security_outlined,
            iconColor: AppColors.success,
            title: 'Pemeriksaan Integritas Sistem',
            desc: 'Kompilasi kode Flutter Web modular siap integrasi REST API.',
            time: '1 hari yang lalu',
          ),
        ],
      ),
    );
  }

  Widget _buildActivityFeedItem({
    required IconData icon,
    required Color iconColor,
    required String title,
    required String desc,
    required String time,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: iconColor.withValues(alpha: 0.1),
            shape: BoxShape.circle,
          ),
          child: Icon(icon, color: iconColor, size: 16),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      title,
                      style: const TextStyle(
                        fontWeight: FontWeight.w600,
                        fontSize: 13,
                        color: AppColors.textPrimary,
                      ),
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    time,
                    style: const TextStyle(
                      fontSize: 11,
                      color: AppColors.textMuted,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 2),
              Text(
                desc,
                style: const TextStyle(
                  fontSize: 12,
                  color: AppColors.textSecondary,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
