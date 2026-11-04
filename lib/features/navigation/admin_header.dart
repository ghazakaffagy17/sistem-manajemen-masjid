import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/utils/responsive_layout.dart';
import '../../core/widgets/notification_toast.dart';
import '../../models/user_model.dart';
import '../../services/app_state.dart';

/// Header Navigasi Dashboard Admin
class AdminHeader extends StatelessWidget {
  final AppState appState;
  final String pageTitle;
  final String? breadcrumb;
  final VoidCallback? onOpenDrawer;

  const AdminHeader({
    super.key,
    required this.appState,
    required this.pageTitle,
    this.breadcrumb,
    this.onOpenDrawer,
  });

  @override
  Widget build(BuildContext context) {
    final isDesktop = ResponsiveLayout.isDesktop(context);
    final isMobile = ResponsiveLayout.isMobile(context);

    return Container(
      height: 64,
      padding: const EdgeInsets.symmetric(horizontal: 20),
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(bottom: BorderSide(color: AppColors.border, width: 1)),
      ),
      child: Row(
        children: [
          // Hamburger Menu untuk Layar Kecil
          if (!isDesktop) ...[
            IconButton(
              icon: const Icon(Icons.menu, color: AppColors.textPrimary),
              onPressed: onOpenDrawer,
              tooltip: 'Buka Menu',
            ),
            const SizedBox(width: 8),
          ],

          // Judul Halaman & Breadcrumb
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                if (breadcrumb != null) ...[
                  Text(
                    breadcrumb!,
                    style: const TextStyle(
                      color: AppColors.textMuted,
                      fontSize: 11,
                      fontWeight: FontWeight.w500,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 2),
                ],
                Text(
                  pageTitle,
                  style: const TextStyle(
                    color: AppColors.textPrimary,
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ),
          ),

          // Konteks Masjid
          if (!isMobile) ...[
            if (appState.currentRole == UserRole.adminPlatform)
              // Admin Platform: Dapat memilih dan beralih ke masjid mana saja
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 4,
                ),
                decoration: BoxDecoration(
                  color: AppColors.surfaceMuted,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppColors.border),
                ),
                child: DropdownButtonHideUnderline(
                  child: DropdownButton<String>(
                    value: appState.selectedMosqueId,
                    icon: const Icon(
                      Icons.arrow_drop_down,
                      color: AppColors.primary,
                    ),
                    isDense: true,
                    items: appState.mosques.map((m) {
                      return DropdownMenuItem<String>(
                        value: m.id,
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(
                              Icons.mosque,
                              size: 16,
                              color: AppColors.primary,
                            ),
                            const SizedBox(width: 8),
                            Text(
                              m.name,
                              style: const TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w500,
                                color: AppColors.textPrimary,
                              ),
                            ),
                          ],
                        ),
                      );
                    }).toList(),
                    onChanged: (newId) {
                      if (newId != null) {
                        appState.setSelectedMosque(newId);
                        NotificationToast.showInfo(
                          context,
                          'Konteks beralih ke: ${appState.selectedMosque.name}',
                        );
                      }
                    },
                  ),
                ),
              )
            else
              // Admin Masjid: Terkunci ke masjidnya sendiri untuk isolasi data entitas
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 6,
                ),
                decoration: BoxDecoration(
                  color: AppColors.surfaceMuted,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppColors.border),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(
                      Icons.lock_outline,
                      size: 14,
                      color: AppColors.primary,
                    ),
                    const SizedBox(width: 6),
                    Text(
                      appState.selectedMosque.name,
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(width: 6),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 6,
                        vertical: 2,
                      ),
                      decoration: BoxDecoration(
                        color: AppColors.primaryContainer,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: const Text(
                        'Terkunci',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                          color: AppColors.primary,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            const SizedBox(width: 12),
          ],

          // Badge Peran Terverifikasi Akun (Bukan dropdown bebas ganti)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(
              color: AppColors.primaryContainer,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(
                color: AppColors.primary.withValues(alpha: 0.3),
              ),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(
                  appState.currentRole == UserRole.adminPlatform
                      ? Icons.admin_panel_settings
                      : Icons.manage_accounts,
                  size: 16,
                  color: AppColors.primary,
                ),
                if (!isMobile) ...[
                  const SizedBox(width: 6),
                  Text(
                    appState.currentRole.displayName,
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      color: AppColors.primary,
                    ),
                  ),
                ],
              ],
            ),
          ),

          const SizedBox(width: 6),

          // Tombol Logout Cepat ke Landing Page
          IconButton(
            icon: const Icon(
              Icons.logout,
              size: 20,
              color: AppColors.textSecondary,
            ),
            tooltip: 'Keluar ke Beranda',
            splashRadius: 20,
            onPressed: () async {
              appState.logout();
              NotificationToast.showInfo(context, 'Berhasil keluar.');
            },
          ),

          const SizedBox(width: 6),

          // Tombol Notifikasi Simulasi
          IconButton(
            icon: const Badge(
              smallSize: 8,
              backgroundColor: AppColors.danger,
              child: Icon(
                Icons.notifications_none_outlined,
                size: 22,
                color: AppColors.textSecondary,
              ),
            ),
            tooltip: 'Notifikasi Sistem',
            splashRadius: 20,
            onPressed: () {
              _showNotificationModal(context);
            },
          ),
        ],
      ),
    );
  }

  void _showNotificationModal(BuildContext context) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Row(
          children: [
            Icon(
              Icons.notifications_active,
              color: AppColors.primary,
              size: 22,
            ),
            SizedBox(width: 10),
            Text(
              'Notifikasi Sistem (Simulasi)',
              style: TextStyle(fontSize: 16),
            ),
          ],
        ),
        content: SizedBox(
          width: 380,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              _buildNotificationItem(
                icon: Icons.account_balance_wallet,
                title: 'Infaq Jumat Berhasil Tercatat',
                time: '10 menit yang lalu',
                desc:
                    'Infaq Jumat sebesar Rp 14.750.000 telah masuk ke kas masjid.',
              ),
              const Divider(height: 16),
              _buildNotificationItem(
                icon: Icons.event,
                title: 'Kegiatan Mendatang Dikonfirmasi',
                time: '1 jam yang lalu',
                desc:
                    'Kajian Rutin Tafsir dijadwalkan besok malam ba\'da Maghrib.',
              ),
              const Divider(height: 16),
              _buildNotificationItem(
                icon: Icons.tune,
                title: 'Konfigurasi Modul Diperbarui',
                time: '2 jam yang lalu',
                desc:
                    'Modul Inventaris Sarana telah diaktifkan untuk demonstrasi.',
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Tutup'),
          ),
        ],
      ),
    );
  }

  Widget _buildNotificationItem({
    required IconData icon,
    required String title,
    required String time,
    required String desc,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: AppColors.primaryContainer,
            shape: BoxShape.circle,
          ),
          child: Icon(icon, color: AppColors.primary, size: 16),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontWeight: FontWeight.w600,
                      fontSize: 13,
                    ),
                  ),
                  Text(
                    time,
                    style: const TextStyle(
                      color: AppColors.textMuted,
                      fontSize: 10,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 2),
              Text(
                desc,
                style: const TextStyle(
                  color: AppColors.textSecondary,
                  fontSize: 11,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
