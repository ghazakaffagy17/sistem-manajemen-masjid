import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/utils/responsive_layout.dart';
import '../../models/user_model.dart';
import '../../services/app_state.dart';
import '../mosque_admin/account_settings_screen.dart';
import '../mosque_admin/activity_management_screen.dart';
import '../mosque_admin/finance_management_screen.dart';
import '../mosque_admin/mosque_dashboard_screen.dart';
import '../mosque_admin/mosque_module_config_screen.dart';
import '../mosque_admin/mosque_profile_screen.dart';
import '../mosque_admin/public_info_management_screen.dart';
import '../platform_admin/mosque_management_screen.dart';
import '../platform_admin/platform_dashboard_screen.dart';
import '../platform_admin/platform_module_config_screen.dart';
import '../platform_admin/platform_performance_screen.dart';
import '../platform_admin/platform_settings_screen.dart';
import '../platform_admin/system_modules_screen.dart';
import '../platform_admin/user_management_screen.dart';
import '../public_portal/public_portal_screen.dart';
import 'admin_header.dart';
import 'admin_sidebar.dart';

/// Layout Shell Utama Dashboard Administrasi
/// Menyatukan Sidebar desktop, Drawer mobile, Header adaptif, dan Router peran
class AdminShellLayout extends StatefulWidget {
  final AppState appState;

  const AdminShellLayout({super.key, required this.appState});

  @override
  State<AdminShellLayout> createState() => _AdminShellLayoutState();
}

class _AdminShellLayoutState extends State<AdminShellLayout> {
  final GlobalKey<ScaffoldState> _scaffoldKey = GlobalKey<ScaffoldState>();

  String get _pageTitle {
    final role = widget.appState.currentRole;
    final idx = widget.appState.activeNavIndex;

    if (role == UserRole.adminPlatform) {
      switch (idx) {
        case 0:
          return 'Dashboard Platform';
        case 1:
          return 'Data Masjid';
        case 2:
          return 'Pengguna Sistem';
        case 3:
          return 'Katalog Modul';
        case 4:
          return 'Konfigurasi Modul per Masjid';
        case 5:
          return 'Performa Sistem';
        case 6:
          return 'Pengaturan Platform';
        default:
          return 'Dashboard Platform';
      }
    } else {
      switch (idx) {
        case 0:
          return 'Dashboard Masjid';
        case 1:
          return 'Profil Masjid';
        case 2:
          return 'Manajemen Kegiatan';
        case 3:
          return 'Manajemen Keuangan';
        case 4:
          return 'Informasi Publik';
        case 5:
          return 'Konfigurasi Modul';
        case 6:
          return 'Pengaturan Akun';
        default:
          return 'Dashboard Masjid';
      }
    }
  }

  String get _breadcrumb {
    final role = widget.appState.currentRole;
    if (role == UserRole.adminPlatform) {
      return 'Platform Pusat / $_pageTitle';
    } else {
      return '${widget.appState.selectedMosque.name} / $_pageTitle';
    }
  }

  Widget _buildBody() {
    final role = widget.appState.currentRole;
    final idx = widget.appState.activeNavIndex;

    if (role == UserRole.adminPlatform) {
      switch (idx) {
        case 0:
          return PlatformDashboardScreen(appState: widget.appState);
        case 1:
          return MosqueManagementScreen(appState: widget.appState);
        case 2:
          return UserManagementScreen(appState: widget.appState);
        case 3:
          return SystemModulesScreen(appState: widget.appState);
        case 4:
          return PlatformModuleConfigScreen(appState: widget.appState);
        case 5:
          return PlatformPerformanceScreen(appState: widget.appState);
        case 6:
          return PlatformSettingsScreen(appState: widget.appState);
        default:
          return PlatformDashboardScreen(appState: widget.appState);
      }
    } else if (role == UserRole.adminMasjid) {
      switch (idx) {
        case 0:
          return MosqueDashboardScreen(appState: widget.appState);
        case 1:
          return MosqueProfileScreen(appState: widget.appState);
        case 2:
          return ActivityManagementScreen(appState: widget.appState);
        case 3:
          return FinanceManagementScreen(appState: widget.appState);
        case 4:
          return PublicInfoManagementScreen(appState: widget.appState);
        case 5:
          return MosqueModuleConfigScreen(appState: widget.appState);
        case 6:
          return AccountSettingsScreen(appState: widget.appState);
        default:
          return MosqueDashboardScreen(appState: widget.appState);
      }
    }

    return PublicPortalScreen(appState: widget.appState);
  }

  @override
  Widget build(BuildContext context) {
    // Jika peran Jemaah / non-admin, render Portal Publik
    if (widget.appState.currentRole == UserRole.jemaah) {
      return PublicPortalScreen(appState: widget.appState);
    }

    final isDesktop = ResponsiveLayout.isDesktop(context);

    return Scaffold(
      key: _scaffoldKey,
      drawer: isDesktop
          ? null
          : Drawer(
              child: AdminSidebar(
                appState: widget.appState,
                onCloseDrawer: () => Navigator.of(context).pop(),
              ),
            ),
      body: Row(
        children: [
          // Sidebar Permanen Desktop
          if (isDesktop) AdminSidebar(appState: widget.appState),

          // Area Konten Utama
          Expanded(
            child: Column(
              children: [
                // Header Navigasi
                AdminHeader(
                  appState: widget.appState,
                  pageTitle: _pageTitle,
                  breadcrumb: _breadcrumb,
                  onOpenDrawer: () => _scaffoldKey.currentState?.openDrawer(),
                ),

                // Konten Halaman Aktif
                Expanded(
                  child: Container(
                    color: AppColors.background,
                    child: _buildBody(),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
