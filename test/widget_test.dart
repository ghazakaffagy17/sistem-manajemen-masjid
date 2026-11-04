import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sistem_manajemen_masjid/app.dart';
import 'package:sistem_manajemen_masjid/features/auth/jemaah_login_screen.dart';
import 'package:sistem_manajemen_masjid/features/auth/mosque_admin_login_screen.dart';
import 'package:sistem_manajemen_masjid/features/auth/mosque_registration_screen.dart';
import 'package:sistem_manajemen_masjid/features/auth/platform_admin_login_screen.dart';
import 'package:sistem_manajemen_masjid/services/app_state.dart';

void main() {
  testWidgets(
    'Landing page renders cleanly without evaluation sample section or demo chips',
    (WidgetTester tester) async {
      tester.view.physicalSize = const Size(1280, 800);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(const MasjidApp());
      await tester.pumpAndSettle();

      expect(find.byType(MasjidApp), findsOneWidget);

      // Pastikan bagian sampel evaluasi skripsi telah dihapus dari landing page
      expect(find.text('Dua Masjid Sampel Percontohan Evaluasi'), findsNothing);
      expect(find.text('STUDI KASUS EVALUASI SKRIPSI'), findsNothing);
      expect(
        find.textContaining(
          'Catatan Skalabilitas: Dua masjid di atas adalah data awal',
        ),
        findsNothing,
      );

      // Pastikan tidak ada tombol Satu-Klik demo di UI
      expect(find.textContaining('Satu-Klik'), findsNothing);
    },
  );

  testWidgets(
    'PlatformAdminLoginScreen renders with dedicated title and zero demo buttons',
    (WidgetTester tester) async {
      final appState = AppState();
      appState.openPlatformAdminLogin();

      await tester.pumpWidget(
        MaterialApp(home: PlatformAdminLoginScreen(appState: appState)),
      );
      await tester.pumpAndSettle();

      expect(find.text('Login Admin Platform'), findsOneWidget);
      expect(find.text('Masuk'), findsOneWidget);
      // Tidak menampilkan pilihan Admin Masjid
      expect(find.text('Admin Masjid'), findsNothing);
      // Tidak ada tombol demo
      expect(find.textContaining('Satu-Klik'), findsNothing);
      expect(find.textContaining('demo123'), findsNothing);
    },
  );

  testWidgets(
    'MosqueAdminLoginScreen renders with dedicated title and registration link',
    (WidgetTester tester) async {
      final appState = AppState();
      appState.openMosqueAdminLogin();

      await tester.pumpWidget(
        MaterialApp(home: MosqueAdminLoginScreen(appState: appState)),
      );
      await tester.pumpAndSettle();

      expect(find.text('Login Admin Masjid'), findsOneWidget);
      expect(
        find.text('Daftarkan Masjid atau Buat Akun Pengelola'),
        findsOneWidget,
      );
      // Tidak menampilkan pilihan Admin Platform
      expect(find.text('Admin Platform'), findsNothing);
      // Tidak ada tombol demo
      expect(find.textContaining('Satu-Klik'), findsNothing);
    },
  );

  testWidgets('MosqueRegistrationScreen renders two registration tabs', (
    WidgetTester tester,
  ) async {
    final appState = AppState();
    appState.openMosqueRegistration();

    await tester.pumpWidget(
      MaterialApp(home: MosqueRegistrationScreen(appState: appState)),
    );
    await tester.pumpAndSettle();

    expect(find.text('Daftarkan Masjid Baru'), findsOneWidget);
    expect(find.text('Ajukan Akses ke Masjid Terdaftar'), findsOneWidget);
    expect(find.textContaining('Satu-Klik'), findsNothing);
  });

  testWidgets('JemaahLoginScreen renders with dedicated jemaah context', (
    WidgetTester tester,
  ) async {
    final appState = AppState();
    appState.openJemaahLogin();

    await tester.pumpWidget(
      MaterialApp(home: JemaahLoginScreen(appState: appState)),
    );
    await tester.pumpAndSettle();

    expect(find.text('Login Jemaah Terdaftar'), findsOneWidget);
    expect(find.text('Masuk Portal Jemaah'), findsOneWidget);
    // Tidak menampilkan konteks admin
    expect(find.text('Admin Platform'), findsNothing);
    expect(find.text('Admin Masjid'), findsNothing);
    expect(find.textContaining('Satu-Klik'), findsNothing);
  });
}
