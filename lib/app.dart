import 'package:flutter/material.dart';
import 'core/constants/app_constants.dart';
import 'core/theme/app_theme.dart';
import 'features/auth/jemaah_login_screen.dart';
import 'features/auth/jemaah_register_screen.dart';
import 'features/auth/mosque_admin_login_screen.dart';
import 'features/auth/mosque_registration_screen.dart';
import 'features/auth/platform_admin_login_screen.dart';
import 'features/jemaah_portal/jemaah_portal_screen.dart';
import 'features/landing/landing_page.dart';
import 'features/navigation/admin_shell_layout.dart';
import 'features/public_portal/public_portal_screen.dart';
import 'services/app_state.dart';

/// Root Widget Aplikasi Sistem Manajemen Masjid
class MasjidApp extends StatefulWidget {
  const MasjidApp({super.key});

  @override
  State<MasjidApp> createState() => _MasjidAppState();
}

class _MasjidAppState extends State<MasjidApp> {
  late final AppState _appState;

  @override
  void initState() {
    super.initState();
    _appState = AppState();
  }

  @override
  void dispose() {
    _appState.dispose();
    super.dispose();
  }

  Widget _buildCurrentView() {
    switch (_appState.currentView) {
      case AppView.landing:
        return LandingPage(appState: _appState);
      case AppView.platformAdminLogin:
        return PlatformAdminLoginScreen(appState: _appState);
      case AppView.mosqueAdminLogin:
        return MosqueAdminLoginScreen(appState: _appState);
      case AppView.mosqueRegistration:
        return MosqueRegistrationScreen(appState: _appState);
      case AppView.jemaahLogin:
        return JemaahLoginScreen(appState: _appState);
      case AppView.jemaahRegister:
        return JemaahRegisterScreen(appState: _appState);
      case AppView.adminDashboard:
        return AdminShellLayout(appState: _appState);
      case AppView.jemaahPortal:
        return JemaahPortalScreen(appState: _appState);
      case AppView.publicGuest:
        return PublicPortalScreen(appState: _appState);
      case AppView.adminLogin:
        return PlatformAdminLoginScreen(appState: _appState);
      case AppView.jemaahAuth:
        return JemaahLoginScreen(appState: _appState);
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: _appState,
      builder: (context, _) {
        return MaterialApp(
          title: AppConstants.appName,
          debugShowCheckedModeBanner: false,
          theme: AppTheme.lightTheme,
          home: _buildCurrentView(),
        );
      },
    );
  }
}
