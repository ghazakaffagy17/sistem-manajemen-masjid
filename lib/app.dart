import 'package:flutter/material.dart';
import 'core/constants/app_constants.dart';
import 'core/theme/app_theme.dart';
import 'features/navigation/admin_shell_layout.dart';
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

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: _appState,
      builder: (context, _) {
        return MaterialApp(
          title: AppConstants.appName,
          debugShowCheckedModeBanner: false,
          theme: AppTheme.lightTheme,
          home: AdminShellLayout(appState: _appState),
        );
      },
    );
  }
}
