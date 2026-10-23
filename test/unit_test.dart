import 'package:flutter_test/flutter_test.dart';
import 'package:sistem_manajemen_masjid/core/utils/currency_formatter.dart';
import 'package:sistem_manajemen_masjid/core/utils/date_formatter.dart';
import 'package:sistem_manajemen_masjid/models/activity_model.dart';
import 'package:sistem_manajemen_masjid/models/finance_model.dart';
import 'package:sistem_manajemen_masjid/models/mosque_model.dart';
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

    test('Initial state contains at least 3 distinct mosques without tier restrictions', () {
      expect(appState.mosques.length, greaterThanOrEqualTo(3));
      expect(appState.mosques.any((m) => m.type == 'Masjid Umum'), isTrue);
      expect(appState.mosques.any((m) => m.type == 'Masjid Kampus'), isTrue);
      expect(appState.mosques.any((m) => m.type == 'Masjid Pesantren'), isTrue);
    });

    test('Role switching works seamlessly for all three roles', () {
      appState.setRole(UserRole.adminMasjid);
      expect(appState.currentRole, UserRole.adminMasjid);

      appState.setRole(UserRole.publicUser);
      expect(appState.currentRole, UserRole.publicUser);

      appState.setRole(UserRole.adminPlatform);
      expect(appState.currentRole, UserRole.adminPlatform);
    });

    test('Mosque selection updates selectedMosque context', () {
      final target = appState.mosques[1];
      appState.setSelectedMosque(target.id);
      expect(appState.selectedMosque.id, target.id);
      expect(appState.selectedMosque.name, target.name);
    });

    test('Module activation and deactivation works per mosque without tiers', () async {
      const mosqueId = 'msq_02';
      const moduleId = 'mod_zakat';

      final initialStatus = appState.isModuleActive(mosqueId, moduleId);
      await appState.toggleModule(mosqueId, moduleId, !initialStatus);
      expect(appState.isModuleActive(mosqueId, moduleId), !initialStatus);
    });

    test('Adding and deleting financial transactions updates mosque balance', () async {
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
    });

    test('Adding, updating, and deleting activities operates correctly', () async {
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
      expect(appState.activities.firstWhere((a) => a.id == 'act_test_01').title, 'Kajian Test Diperbarui');

      await appState.deleteActivity('act_test_01');
      expect(appState.activities.length, initialCount);
    });
  });
}
