import 'package:flutter/material.dart';
import '../models/mosque_model.dart';
import '../models/user_model.dart';
import '../models/system_module_model.dart';
import '../models/activity_model.dart';
import '../models/finance_model.dart';
import '../models/announcement_model.dart';
import '../repositories/dummy_data.dart';

/// State Manajemen Terpadu untuk Simulasi Frontend Sistem Manajemen Masjid
/// Mempertahankan status aktif, data dinamis, pergantian peran, serta pemilihan masjid
class AppState extends ChangeNotifier {
  // Inisialisasi peran dan pengguna aktif
  UserRole _currentRole = UserRole.adminPlatform;
  UserModel _currentUser = DummyData.initialUsers[0];
  String _selectedMosqueId = 'msq_01'; // Default: Masjid Raya Al-Falah
  
  // Tab/Screen navigasi aktif saat ini
  int _activeNavIndex = 0;

  // Koleksi data lokal in-memory yang dinamis
  late List<MosqueModel> _mosques;
  late List<SystemModuleModel> _systemModules;
  late List<MosqueModuleConfigModel> _moduleConfigs;
  late List<UserModel> _users;
  late List<ActivityModel> _activities;
  late List<FinanceModel> _finances;
  late List<AnnouncementModel> _announcements;

  // Indikator loading simulasi
  bool _isLoading = false;

  AppState() {
    _initData();
  }

  void _initData() {
    _mosques = List.from(DummyData.initialMosques);
    _systemModules = List.from(DummyData.systemModules);
    _moduleConfigs = List.from(DummyData.initialModuleConfigs);
    _users = List.from(DummyData.initialUsers);
    _activities = List.from(DummyData.initialActivities);
    _finances = List.from(DummyData.initialFinances);
    _announcements = List.from(DummyData.initialAnnouncements);
  }

  // Getters
  UserRole get currentRole => _currentRole;
  UserModel get currentUser => _currentUser;
  String get selectedMosqueId => _selectedMosqueId;
  int get activeNavIndex => _activeNavIndex;
  bool get isLoading => _isLoading;

  List<MosqueModel> get mosques => List.unmodifiable(_mosques);
  List<SystemModuleModel> get systemModules => List.unmodifiable(_systemModules);
  List<MosqueModuleConfigModel> get moduleConfigs => List.unmodifiable(_moduleConfigs);
  List<UserModel> get users => List.unmodifiable(_users);
  List<ActivityModel> get activities => List.unmodifiable(_activities);
  List<FinanceModel> get finances => List.unmodifiable(_finances);
  List<AnnouncementModel> get announcements => List.unmodifiable(_announcements);

  /// Mendapatkan model masjid yang sedang dipilih
  MosqueModel get selectedMosque {
    return _mosques.firstWhere(
      (m) => m.id == _selectedMosqueId,
      orElse: () => _mosques.first,
    );
  }

  /// Kegiatan untuk masjid yang sedang dipilih
  List<ActivityModel> get selectedMosqueActivities {
    return _activities.where((a) => a.mosqueId == _selectedMosqueId).toList();
  }

  /// Transaksi keuangan untuk masjid yang sedang dipilih
  List<FinanceModel> get selectedMosqueFinances {
    return _finances.where((f) => f.mosqueId == _selectedMosqueId).toList();
  }

  /// Pengumuman untuk masjid yang sedang dipilih
  List<AnnouncementModel> get selectedMosqueAnnouncements {
    return _announcements.where((a) => a.mosqueId == _selectedMosqueId).toList();
  }

  // Navigasi
  void setNavIndex(int index) {
    _activeNavIndex = index;
    notifyListeners();
  }

  // Pergantian Peran Pengguna (Simulasi Demo)
  void setRole(UserRole newRole) {
    _currentRole = newRole;
    _activeNavIndex = 0; // Reset ke tab beranda peran tersebut

    // Sesuaikan pengguna aktif
    if (newRole == UserRole.adminPlatform) {
      _currentUser = _users.firstWhere((u) => u.role == UserRole.adminPlatform);
    } else if (newRole == UserRole.adminMasjid) {
      _currentUser = _users.firstWhere(
        (u) => u.role == UserRole.adminMasjid && u.mosqueId == _selectedMosqueId,
        orElse: () => _users.firstWhere((u) => u.role == UserRole.adminMasjid),
      );
      if (_currentUser.mosqueId != null) {
        _selectedMosqueId = _currentUser.mosqueId!;
      }
    } else {
      _currentUser = _users.firstWhere((u) => u.role == UserRole.publicUser);
    }

    notifyListeners();
  }

  // Pemilihan Masjid Aktif
  void setSelectedMosque(String mosqueId) {
    if (_mosques.any((m) => m.id == mosqueId)) {
      _selectedMosqueId = mosqueId;
      // Jika peran Admin Masjid, sesuaikan juga konteks usernya
      if (_currentRole == UserRole.adminMasjid) {
        final matchUser = _users.where((u) => u.mosqueId == mosqueId).toList();
        if (matchUser.isNotEmpty) {
          _currentUser = matchUser.first;
        }
      }
      notifyListeners();
    }
  }

  // --- Operasi Modul ---

  /// Memeriksa apakah modul tertentu aktif pada suatu masjid
  bool isModuleActive(String mosqueId, String moduleId) {
    final cfg = _moduleConfigs.firstWhere(
      (c) => c.mosqueId == mosqueId && c.moduleId == moduleId,
      orElse: () => MosqueModuleConfigModel(
        mosqueId: mosqueId,
        moduleId: moduleId,
        isEnabled: false,
        updatedAt: DateTime.now(),
        updatedBy: 'Default',
      ),
    );
    return cfg.isEnabled;
  }

  /// Daftar modul aktif untuk masjid tertentu
  List<SystemModuleModel> getActiveModulesForMosque(String mosqueId) {
    return _systemModules.where((mod) => isModuleActive(mosqueId, mod.id)).toList();
  }

  /// Mengaktifkan atau menonaktifkan modul untuk masjid tertentu
  Future<void> toggleModule(String mosqueId, String moduleId, bool isEnabled) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 200));

    final index = _moduleConfigs.indexWhere(
      (c) => c.mosqueId == mosqueId && c.moduleId == moduleId,
    );

    if (index >= 0) {
      _moduleConfigs[index] = _moduleConfigs[index].copyWith(
        isEnabled: isEnabled,
        updatedAt: DateTime.now(),
        updatedBy: _currentUser.name,
      );
    } else {
      _moduleConfigs.add(MosqueModuleConfigModel(
        mosqueId: mosqueId,
        moduleId: moduleId,
        isEnabled: isEnabled,
        updatedAt: DateTime.now(),
        updatedBy: _currentUser.name,
      ));
    }

    _setLoading(false);
    notifyListeners();
  }

  // --- Operasi Masjid ---

  Future<void> addMosque(MosqueModel mosque) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 200));
    _mosques.add(mosque);

    // Inisialisasi modul default untuk masjid baru (misal modul inti aktif)
    for (final mod in _systemModules) {
      _moduleConfigs.add(MosqueModuleConfigModel(
        mosqueId: mosque.id,
        moduleId: mod.id,
        isEnabled: mod.isSystemCore,
        updatedAt: DateTime.now(),
        updatedBy: _currentUser.name,
      ));
    }

    _setLoading(false);
    notifyListeners();
  }

  Future<void> updateMosque(MosqueModel updated) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 200));

    final index = _mosques.indexWhere((m) => m.id == updated.id);
    if (index >= 0) {
      _mosques[index] = updated;
    }

    _setLoading(false);
    notifyListeners();
  }

  Future<void> deleteMosque(String id) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 200));

    _mosques.removeWhere((m) => m.id == id);
    _moduleConfigs.removeWhere((c) => c.mosqueId == id);
    _activities.removeWhere((a) => a.mosqueId == id);
    _finances.removeWhere((f) => f.mosqueId == id);
    _announcements.removeWhere((ann) => ann.mosqueId == id);

    if (_selectedMosqueId == id && _mosques.isNotEmpty) {
      _selectedMosqueId = _mosques.first.id;
    }

    _setLoading(false);
    notifyListeners();
  }

  // --- Operasi Kegiatan ---

  Future<void> addActivity(ActivityModel activity) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 150));
    _activities.insert(0, activity);
    _setLoading(false);
    notifyListeners();
  }

  Future<void> updateActivity(ActivityModel updated) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 150));

    final index = _activities.indexWhere((a) => a.id == updated.id);
    if (index >= 0) {
      _activities[index] = updated;
    }

    _setLoading(false);
    notifyListeners();
  }

  Future<void> deleteActivity(String id) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 150));
    _activities.removeWhere((a) => a.id == id);
    _setLoading(false);
    notifyListeners();
  }

  // --- Operasi Keuangan ---

  Future<void> addFinance(FinanceModel transaction) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 150));
    _finances.insert(0, transaction);
    _setLoading(false);
    notifyListeners();
  }

  Future<void> deleteFinance(String id) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 150));
    _finances.removeWhere((f) => f.id == id);
    _setLoading(false);
    notifyListeners();
  }

  double getMosqueIncome(String mosqueId) {
    return _finances
        .where((f) => f.mosqueId == mosqueId && f.type == FinanceType.income)
        .fold(0.0, (sum, item) => sum + item.amount);
  }

  double getMosqueExpense(String mosqueId) {
    return _finances
        .where((f) => f.mosqueId == mosqueId && f.type == FinanceType.expense)
        .fold(0.0, (sum, item) => sum + item.amount);
  }

  double getMosqueBalance(String mosqueId) {
    return getMosqueIncome(mosqueId) - getMosqueExpense(mosqueId);
  }

  // --- Operasi Pengumuman ---

  Future<void> addAnnouncement(AnnouncementModel announcement) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 150));
    _announcements.insert(0, announcement);
    _setLoading(false);
    notifyListeners();
  }

  Future<void> updateAnnouncement(AnnouncementModel updated) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 150));

    final index = _announcements.indexWhere((a) => a.id == updated.id);
    if (index >= 0) {
      _announcements[index] = updated;
    }

    _setLoading(false);
    notifyListeners();
  }

  Future<void> deleteAnnouncement(String id) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 150));
    _announcements.removeWhere((a) => a.id == id);
    _setLoading(false);
    notifyListeners();
  }

  Future<void> togglePinAnnouncement(String id) async {
    final index = _announcements.indexWhere((a) => a.id == id);
    if (index >= 0) {
      _announcements[index] = _announcements[index].copyWith(
        isPinned: !_announcements[index].isPinned,
      );
      notifyListeners();
    }
  }

  // --- Operasi Pengguna ---

  Future<void> addUser(UserModel user) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 150));
    _users.add(user);
    _setLoading(false);
    notifyListeners();
  }

  Future<void> updateUser(UserModel updated) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 150));

    final index = _users.indexWhere((u) => u.id == updated.id);
    if (index >= 0) {
      _users[index] = updated;
      if (_currentUser.id == updated.id) {
        _currentUser = updated;
      }
    }

    _setLoading(false);
    notifyListeners();
  }

  Future<void> deleteUser(String id) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 150));
    _users.removeWhere((u) => u.id == id);
    _setLoading(false);
    notifyListeners();
  }

  void _setLoading(bool val) {
    _isLoading = val;
    notifyListeners();
  }

  /// Reset semua data ke dummy awal
  void resetToDefault() {
    _initData();
    notifyListeners();
  }
}
