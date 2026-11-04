import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import '../../core/widgets/confirmation_dialog.dart';
import '../../core/widgets/notification_toast.dart';
import '../../models/user_model.dart';
import '../../services/app_state.dart';

/// Item navigasi sidebar
class NavItem {
  final String title;
  final IconData icon;
  final IconData? activeIcon;
  final String? badge;

  const NavItem({
    required this.title,
    required this.icon,
    this.activeIcon,
    this.badge,
  });
}

/// Komponen Sidebar Navigasi Dashboard
class AdminSidebar extends StatelessWidget {
  final AppState appState;
  final VoidCallback? onCloseDrawer;

  const AdminSidebar({super.key, required this.appState, this.onCloseDrawer});

  // Menu untuk Admin Platform
  static const List<NavItem> platformAdminMenus = [
    NavItem(
      title: 'Dashboard Platform',
      icon: Icons.dashboard_outlined,
      activeIcon: Icons.dashboard,
    ),
    NavItem(
      title: 'Data Masjid',
      icon: Icons.mosque_outlined,
      activeIcon: Icons.mosque,
    ),
    NavItem(
      title: 'Pengguna Sistem',
      icon: Icons.people_outline,
      activeIcon: Icons.people,
    ),
    NavItem(
      title: 'Katalog Modul',
      icon: Icons.widgets_outlined,
      activeIcon: Icons.widgets,
    ),
    NavItem(
      title: 'Konfigurasi Modul',
      icon: Icons.tune_outlined,
      activeIcon: Icons.tune,
    ),
    NavItem(
      title: 'Performa Sistem',
      icon: Icons.speed_outlined,
      activeIcon: Icons.speed,
    ),
    NavItem(
      title: 'Pengaturan Platform',
      icon: Icons.settings_outlined,
      activeIcon: Icons.settings,
    ),
  ];

  // Menu untuk Admin Masjid
  static const List<NavItem> mosqueAdminMenus = [
    NavItem(
      title: 'Dashboard Masjid',
      icon: Icons.dashboard_outlined,
      activeIcon: Icons.dashboard,
    ),
    NavItem(
      title: 'Profil Masjid',
      icon: Icons.account_balance_outlined,
      activeIcon: Icons.account_balance,
    ),
    NavItem(
      title: 'Manajemen Kegiatan',
      icon: Icons.event_note_outlined,
      activeIcon: Icons.event_note,
    ),
    NavItem(
      title: 'Manajemen Keuangan',
      icon: Icons.account_balance_wallet_outlined,
      activeIcon: Icons.account_balance_wallet,
    ),
    NavItem(
      title: 'Informasi Publik',
      icon: Icons.campaign_outlined,
      activeIcon: Icons.campaign,
    ),
    NavItem(
      title: 'Konfigurasi Modul',
      icon: Icons.view_module_outlined,
      activeIcon: Icons.view_module,
    ),
    NavItem(
      title: 'Pengaturan Akun',
      icon: Icons.manage_accounts_outlined,
      activeIcon: Icons.manage_accounts,
    ),
  ];

  List<NavItem> get _currentMenus {
    return appState.currentRole == UserRole.adminPlatform
        ? platformAdminMenus
        : mosqueAdminMenus;
  }

  @override
  Widget build(BuildContext context) {
    final menus = _currentMenus;

    return Container(
      width: 260,
      height: double.infinity,
      color: AppColors.sidebarBackground,
      child: Column(
        children: [
          // Header Logo & Platform Name
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 22),
            decoration: const BoxDecoration(
              border: Border(
                bottom: BorderSide(color: AppColors.sidebarSurface, width: 1),
              ),
            ),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: AppColors.accent,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const Icon(
                    Icons.mosque,
                    color: Colors.white,
                    size: 22,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        AppConstants.appShortName,
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 0.5,
                        ),
                      ),
                      const SizedBox(height: 2),
                      const Text(
                        'Manajemen Masjid Terpadu',
                        style: TextStyle(
                          color: AppColors.textMuted,
                          fontSize: 10,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // Identitas Masjid Aktif
          Container(
            margin: const EdgeInsets.all(12),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AppColors.sidebarSurface,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: AppColors.sidebarItemHover),
            ),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(6),
                  decoration: BoxDecoration(
                    color: AppColors.accent.withValues(alpha: 0.2),
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(
                    Icons.location_on,
                    color: AppColors.accent,
                    size: 14,
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'MASJID AKTIF',
                        style: TextStyle(
                          color: AppColors.textMuted,
                          fontSize: 9,
                          fontWeight: FontWeight.w600,
                          letterSpacing: 0.5,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        appState.selectedMosque.name,
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      Text(
                        appState.selectedMosque.city,
                        style: const TextStyle(
                          color: AppColors.textMuted,
                          fontSize: 10,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // Menu List
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              itemCount: menus.length,
              itemBuilder: (context, index) {
                final item = menus[index];
                final isSelected = appState.activeNavIndex == index;

                return Padding(
                  padding: const EdgeInsets.only(bottom: 4),
                  child: Material(
                    color: isSelected
                        ? AppColors.sidebarItemHover
                        : Colors.transparent,
                    borderRadius: BorderRadius.circular(8),
                    child: InkWell(
                      onTap: () {
                        appState.setNavIndex(index);
                        onCloseDrawer?.call();
                      },
                      borderRadius: BorderRadius.circular(8),
                      hoverColor: AppColors.sidebarSurface,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 11,
                        ),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(8),
                          border: isSelected
                              ? const Border(
                                  left: BorderSide(
                                    color: AppColors.sidebarActive,
                                    width: 3.5,
                                  ),
                                )
                              : null,
                        ),
                        child: Row(
                          children: [
                            Icon(
                              isSelected
                                  ? (item.activeIcon ?? item.icon)
                                  : item.icon,
                              color: isSelected
                                  ? AppColors.sidebarActive
                                  : AppColors.textMuted,
                              size: 19,
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Text(
                                item.title,
                                style: TextStyle(
                                  color: isSelected
                                      ? Colors.white
                                      : const Color(0xFFCBD5E1),
                                  fontSize: 13,
                                  fontWeight: isSelected
                                      ? FontWeight.w600
                                      : FontWeight.normal,
                                ),
                              ),
                            ),
                            if (item.badge != null)
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 6,
                                  vertical: 2,
                                ),
                                decoration: BoxDecoration(
                                  color: AppColors.accent,
                                  borderRadius: BorderRadius.circular(10),
                                ),
                                child: Text(
                                  item.badge!,
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 10,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                          ],
                        ),
                      ),
                    ),
                  ),
                );
              },
            ),
          ),

          // Informasi Profil Pengguna & Tombol Logout
          Container(
            padding: const EdgeInsets.all(14),
            decoration: const BoxDecoration(
              color: AppColors.sidebarSurface,
              border: Border(
                top: BorderSide(color: AppColors.sidebarItemHover, width: 1),
              ),
            ),
            child: Column(
              children: [
                Row(
                  children: [
                    CircleAvatar(
                      radius: 18,
                      backgroundColor: AppColors.accent,
                      child: Text(
                        appState.currentUser.name.isNotEmpty
                            ? appState.currentUser.name[0].toUpperCase()
                            : 'U',
                        style: const TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.bold,
                          fontSize: 14,
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            appState.currentUser.name,
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          const SizedBox(height: 2),
                          Text(
                            appState.currentRole.displayName,
                            style: const TextStyle(
                              color: AppColors.accent,
                              fontSize: 10,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ],
                      ),
                    ),
                    IconButton(
                      icon: const Icon(
                        Icons.logout,
                        size: 18,
                        color: Color(0xFFF87171),
                      ),
                      tooltip: 'Simulasi Logout',
                      splashRadius: 18,
                      onPressed: () async {
                        final confirm = await ConfirmationDialog.show(
                          context,
                          title: 'Keluar dari Sistem',
                          message:
                              'Apakah Anda ingin keluar dari sesi ini dan kembali ke Halaman Beranda?',
                          confirmLabel: 'Ya, Keluar',
                          isDestructive: true,
                        );
                        if (confirm && context.mounted) {
                          appState.logout();
                          NotificationToast.showInfo(
                            context,
                            'Berhasil keluar ke Halaman Beranda.',
                          );
                        }
                      },
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
