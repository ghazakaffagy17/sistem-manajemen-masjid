import 'package:flutter_test/flutter_test.dart';
import 'package:sistem_manajemen_masjid/core/utils/currency_formatter.dart';
import 'package:sistem_manajemen_masjid/core/utils/date_formatter.dart';
import 'package:sistem_manajemen_masjid/models/activity_model.dart';
import 'package:sistem_manajemen_masjid/models/finance_model.dart';
import 'package:sistem_manajemen_masjid/models/user_model.dart';
import 'package:sistem_manajemen_masjid/services/app_state.dart';

void main() {
  group('CurrencyFormatter Tests', () {
    test('formatRupiah formats positive amounts correctly', () {
      expect(CurrencyFormatter.formatRupiah(1500000), 'Rp 1.500.000');
      expect(CurrencyFormatter.formatRupiah(25000000), 'Rp 25.000.000');
      expect(CurrencyFormatter.formatRupiah(500), 'Rp 500');
      expect(CurrencyFormatter.formatRupiah(0), 'Rp 0');
    });

    test('formatRupiah formats negative amounts correctly', () {
      expect(CurrencyFormatter.formatRupiah(-500000), '-Rp 500.000');
    });

    test('parseToDouble extracts clean numbers', () {
      expect(CurrencyFormatter.parseToDouble('1.500.000'), 1500000.0);
      expect(CurrencyFormatter.parseToDouble('Rp 25.000.000'), 25000000.0);
    });
  });

  group('DateFormatter Tests', () {
    test('formatDate returns Indonesian month names', () {
      final date = DateTime(2026, 10, 24);
      expect(DateFormatter.formatDate(date), '24 Oktober 2026');
      expect(DateFormatter.formatShortDate(date), '24 Okt 2026');
    });

    test('toIsoDateString formats YYYY-MM-DD', () {
      final date = DateTime(2026, 5, 9);
      expect(DateFormatter.toIsoDateString(date), '2026-05-09');
    });
  });

  group('AppState Reactive Operations Tests', () {
    late AppState appState;

    setUp(() {
      appState = AppState();
    });

    test(
      'Initial state contains at least 3 distinct mosques without tier restrictions',
      () {
        expect(appState.mosques.length, greaterThanOrEqualTo(3));
        expect(appState.mosques.any((m) => m.type == 'Masjid Umum'), isTrue);
        expect(appState.mosques.any((m) => m.type == 'Masjid Kampus'), isTrue);
        expect(
          appState.mosques.any((m) => m.type == 'Masjid Pesantren'),
          isTrue,
        );
      },
    );

    test('Role switching works seamlessly for all three roles', () {
      appState.setRole(UserRole.adminMasjid);
      expect(appState.currentRole, UserRole.adminMasjid);

      appState.setRole(UserRole.jemaah);
      expect(appState.currentRole, UserRole.jemaah);

      appState.setRole(UserRole.adminPlatform);
      expect(appState.currentRole, UserRole.adminPlatform);
    });

    test('Mosque selection updates selectedMosque context', () {
      final target = appState.mosques[1];
      appState.setSelectedMosque(target.id);
      expect(appState.selectedMosque.id, target.id);
      expect(appState.selectedMosque.name, target.name);
    });

    test(
      'Module activation and deactivation works per mosque without tiers',
      () async {
        const mosqueId = 'msq_02';
        const moduleId = 'mod_zakat';

        final initialStatus = appState.isModuleActive(mosqueId, moduleId);
        await appState.toggleModule(mosqueId, moduleId, !initialStatus);
        expect(appState.isModuleActive(mosqueId, moduleId), !initialStatus);
      },
    );

    test(
      'Adding and deleting financial transactions updates mosque balance',
      () async {
        final mosqueId = appState.selectedMosqueId;
        final initialBalance = appState.getMosqueBalance(mosqueId);

        final newTransaction = FinanceModel(
          id: 'fin_test_01',
          mosqueId: mosqueId,
          type: FinanceType.income,
          category: 'Infaq Uji Coba',
          amount: 1000000,
          date: DateTime.now(),
          description: 'Test income',
          recordedBy: 'Unit Test',
          receiptNumber: 'TEST-001',
        );

        await appState.addFinance(newTransaction);
        expect(appState.getMosqueBalance(mosqueId), initialBalance + 1000000);

        await appState.deleteFinance('fin_test_01');
        expect(appState.getMosqueBalance(mosqueId), initialBalance);
      },
    );

    test(
      'Adding, updating, and deleting activities operates correctly',
      () async {
        final mosqueId = appState.selectedMosqueId;
        final initialCount = appState.activities.length;

        final newActivity = ActivityModel(
          id: 'act_test_01',
          mosqueId: mosqueId,
          title: 'Kajian Test Unit',
          category: 'Kajian Rutin',
          date: DateTime(2026, 11, 1),
          time: '09:00 WIB',
          location: 'Ruang Uji',
          speaker: 'Ustadz Test',
          description: 'Testing activity',
          targetAudience: 'Umum',
        );

        await appState.addActivity(newActivity);
        expect(appState.activities.length, initialCount + 1);

        final updated = newActivity.copyWith(title: 'Kajian Test Diperbarui');
        await appState.updateActivity(updated);
        expect(
          appState.activities.firstWhere((a) => a.id == 'act_test_01').title,
          'Kajian Test Diperbarui',
        );

        await appState.deleteActivity('act_test_01');
        expect(appState.activities.length, initialCount);
      },
    );

    test(
      'Admin authentication verifies credentials and enforces role context',
      () async {
        // 1. Success Admin Platform
        final resPlatform = await appState.loginAdmin(
          email: 'admin.platform@masjidhub.id',
          password: 'demo123',
          expectedRole: UserRole.adminPlatform,
        );
        expect(resPlatform['success'], isTrue);
        expect(appState.isAuthenticated, isTrue);
        expect(appState.currentRole, UserRole.adminPlatform);

        // 2. Role mismatch: trying to log in as Admin Platform with Takmir credentials
        final resMismatch = await appState.loginAdmin(
          email: 'takmir.alfalah@gmail.com',
          password: 'demo123',
          expectedRole: UserRole.adminPlatform,
        );
        expect(resMismatch['success'], isFalse);

        // 3. Success Admin Masjid and entity isolation lock
        final resTakmir = await appState.loginAdmin(
          email: 'takmir.alfalah@gmail.com',
          password: 'demo123',
          expectedRole: UserRole.adminMasjid,
          expectedMosqueId: 'msq_01',
        );
        expect(resTakmir['success'], isTrue);
        expect(appState.currentRole, UserRole.adminMasjid);
        expect(appState.selectedMosqueId, 'msq_01');

        // 4. Entity isolation: Admin Masjid cannot switch mosque context to another mosque
        appState.setSelectedMosque('msq_02');
        expect(
          appState.selectedMosqueId,
          'msq_01',
        ); // Remains locked to Al-Falah
      },
    );

    test(
      'Jemaah registration creates member number and enables activity signups',
      () async {
        final resReg = await appState.registerJemaah(
          name: 'Siti Aminah',
          email: 'siti@aminah.org',
          password: 'demo123',
          phone: '0812-9988-7766',
          mosqueId: 'msq_02',
        );

        expect(resReg['success'], isTrue);
        expect(appState.isAuthenticated, isTrue);
        expect(appState.currentUser.membershipNumber, isNotNull);
        expect(appState.currentUser.role, UserRole.jemaah);

        // Register for an activity
        final registered = await appState.toggleActivityRegistration('act_02');
        expect(registered, isTrue);
        expect(
          appState.currentUser.registeredActivityIds.contains('act_02'),
          isTrue,
        );

        // Cancel registration
        final unregister = await appState.toggleActivityRegistration('act_02');
        expect(unregister, isFalse);
        expect(
          appState.currentUser.registeredActivityIds.contains('act_02'),
          isFalse,
        );
      },
    );

    test(
      'Dynamic Mosque Registration adds new mosque and takmir user without hardcoded limits',
      () async {
        final initialMosqueCount = appState.mosques.length;
        final initialUserCount = appState.users.length;

        final res = await appState.registerNewMosqueAndAdmin(
          mosqueName: 'Masjid Al-Ikhlas Dinamis',
          mosqueType: 'Masjid Perumahan',
          address: 'Jl. Melati Indah No. 15',
          city: 'Kota Sidoarjo',
          province: 'Jawa Timur',
          contactPhone: '0812-3344-5566',
          contactEmail: 'takmir@alikhlas-sda.id',
          adminName: 'H. Sudirman',
          adminEmail: 'sudirman@alikhlas-sda.id',
          adminPassword: 'password123',
          adminPhone: '0812-3344-5566',
        );

        expect(res['success'], isTrue);
        expect(appState.mosques.length, initialMosqueCount + 1);
        expect(appState.users.length, initialUserCount + 1);

        // Verify new mosque details
        final newMosque = appState.mosques.last;
        expect(newMosque.name, 'Masjid Al-Ikhlas Dinamis');
        expect(newMosque.type, 'Masjid Perumahan');
        expect(appState.isModuleActive(newMosque.id, 'mod_finance'), isTrue);
        expect(appState.isModuleActive(newMosque.id, 'mod_activities'), isTrue);

        // Verify newly created takmir user can log in with their credentials
        final loginRes = await appState.loginAdmin(
          email: 'sudirman@alikhlas-sda.id',
          password: 'password123',
          expectedRole: UserRole.adminMasjid,
        );
        expect(loginRes['success'], isTrue);
        expect(appState.currentRole, UserRole.adminMasjid);
        expect(appState.selectedMosqueId, newMosque.id);
      },
    );

    test(
      'Mosque Access Request returns pending verification status without auto grant',
      () async {
        final res = await appState.submitMosqueAccessRequest(
          applicantName: 'Ustadz Wildan',
          email: 'wildan@dakwah.id',
          phone: '0812-7788-9900',
          targetMosqueId: 'msq_01',
          takmirRoleTitle: 'Sekretaris Takmir',
          notes: 'Permohonan akses sesuai SK DKM No. 12/2026',
        );

        expect(res['success'], isTrue);
        expect(res['status'], 'PENDING_VERIFICATION');
        expect(res['mosqueName'], contains('Al-Falah'));
      },
    );

    test('Separated Navigation views update currentView appropriately', () {
      appState.openPlatformAdminLogin();
      expect(appState.currentView, AppView.platformAdminLogin);
      expect(appState.loginTargetRole, UserRole.adminPlatform);

      appState.openMosqueAdminLogin();
      expect(appState.currentView, AppView.mosqueAdminLogin);
      expect(appState.loginTargetRole, UserRole.adminMasjid);

      appState.openMosqueRegistration();
      expect(appState.currentView, AppView.mosqueRegistration);

      appState.openJemaahLogin();
      expect(appState.currentView, AppView.jemaahLogin);

      appState.openJemaahRegister(mosqueId: 'msq_02');
      expect(appState.currentView, AppView.jemaahRegister);
      expect(appState.selectedMosqueId, 'msq_02');

      appState.navigateTo(AppView.landing);
      expect(appState.currentView, AppView.landing);
    });
  });
}
