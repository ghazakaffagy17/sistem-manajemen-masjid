import 'package:flutter/material.dart';
import '../models/mosque_model.dart';
import '../models/user_model.dart';
import '../models/system_module_model.dart';
import '../models/activity_model.dart';
import '../models/finance_model.dart';
import '../models/announcement_model.dart';
import '../repositories/dummy_data.dart';

/// Rute Tampilan Utama dalam Aplikasi MasjidHub
enum AppView {
  landing, // Beranda utama dengan pintu akses pengguna
  platformAdminLogin, // Halaman login khusus Admin Platform
  mosqueAdminLogin, // Halaman login khusus Admin Masjid
  mosqueRegistration, // Halaman pendaftaran masjid & pengajuan akun takmir
  jemaahLogin, // Halaman login jemaah terdaftar
  jemaahRegister, // Halaman registrasi jemaah KTA baru
  adminDashboard, // Shell dashboard Admin Platform / Admin Masjid
  jemaahPortal, // Portal personal jemaah terdaftar (KTA, kegiatan)
  publicGuest, // Portal publik untuk tamu tanpa login
  adminLogin, // Kompatibilitas alur terdahulu
  jemaahAuth, // Kompatibilitas alur terdahulu
}

/// State Manajemen Terpadu untuk Simulasi Frontend Sistem Manajemen Masjid
/// Mempertahankan status aktif, data dinamis, isolasi data entitas, serta autentikasi simulasi
class AppState extends ChangeNotifier {
  // Navigasi Tampilan Utama
  AppView _currentView = AppView.landing;
  bool _isAuthenticated = false;
  bool _isGuest = false;

  // Konteks Login yang dituju
  UserRole _loginTargetRole = UserRole.adminPlatform;
  String? _loginTargetMosqueId;

  // Inisialisasi peran dan pengguna aktif
  UserRole _currentRole = UserRole.adminPlatform;
  UserModel _currentUser = DummyData.initialUsers[0];
  String _selectedMosqueId = 'msq_01'; // Default: Masjid Raya Al-Falah

  // Tab/Screen navigasi aktif saat ini pada Dashboard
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
  AppView get currentView => _currentView;
  bool get isAuthenticated => _isAuthenticated;
  bool get isGuest => _isGuest;
  UserRole get loginTargetRole => _loginTargetRole;
  String? get loginTargetMosqueId => _loginTargetMosqueId;

  UserRole get currentRole => _currentRole;
  UserModel get currentUser => _currentUser;
  String get selectedMosqueId => _selectedMosqueId;
  int get activeNavIndex => _activeNavIndex;
  bool get isLoading => _isLoading;

  List<MosqueModel> get mosques => List.unmodifiable(_mosques);
  List<SystemModuleModel> get systemModules =>
      List.unmodifiable(_systemModules);
  List<MosqueModuleConfigModel> get moduleConfigs =>
      List.unmodifiable(_moduleConfigs);
  List<UserModel> get users => List.unmodifiable(_users);
  List<ActivityModel> get activities => List.unmodifiable(_activities);
  List<FinanceModel> get finances => List.unmodifiable(_finances);
  List<AnnouncementModel> get announcements =>
      List.unmodifiable(_announcements);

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
    return _announcements
        .where((a) => a.mosqueId == _selectedMosqueId)
        .toList();
  }

  // --- Alur Navigasi & Tampilan ---

  void navigateTo(AppView view) {
    _currentView = view;
    notifyListeners();
  }

  void openPlatformAdminLogin() {
    _loginTargetRole = UserRole.adminPlatform;
    _loginTargetMosqueId = null;
    _currentView = AppView.platformAdminLogin;
    notifyListeners();
  }

  void openMosqueAdminLogin() {
    _loginTargetRole = UserRole.adminMasjid;
    _loginTargetMosqueId = null;
    _currentView = AppView.mosqueAdminLogin;
    notifyListeners();
  }

  void openMosqueRegistration() {
    _currentView = AppView.mosqueRegistration;
    notifyListeners();
  }

  void openJemaahLogin() {
    _currentView = AppView.jemaahLogin;
    notifyListeners();
  }

  void openJemaahRegister({String? mosqueId}) {
    if (mosqueId != null && _mosques.any((m) => m.id == mosqueId)) {
      _selectedMosqueId = mosqueId;
    }
    _currentView = AppView.jemaahRegister;
    notifyListeners();
  }

  // Alias kompatibilitas
  void openAdminLogin(UserRole targetRole, {String? mosqueId}) {
    if (targetRole == UserRole.adminPlatform) {
      openPlatformAdminLogin();
    } else {
      openMosqueAdminLogin();
    }
  }

  void openJemaahAuth({String? mosqueId}) {
    openJemaahLogin();
  }

  void enterAsGuest({String? mosqueId}) {
    if (mosqueId != null && _mosques.any((m) => m.id == mosqueId)) {
      _selectedMosqueId = mosqueId;
    }
    _isGuest = true;
    _isAuthenticated = false;
    _currentView = AppView.publicGuest;
    notifyListeners();
  }

  void logout() {
    _isAuthenticated = false;
    _isGuest = false;
    _currentView = AppView.landing;
    _activeNavIndex = 0;
    notifyListeners();
  }

  // Navigasi Tab dalam Dashboard
  void setNavIndex(int index) {
    _activeNavIndex = index;
    notifyListeners();
  }

  // Simulasi Login Admin dengan Verifikasi Kredensial dan Peran
  Future<Map<String, dynamic>> loginAdmin({
    required String email,
    required String password,
    required UserRole expectedRole,
    String? expectedMosqueId,
  }) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 300));
    _setLoading(false);

    final cleanEmail = email.trim().toLowerCase();
    final matchingUsers = _users
        .where((u) => u.email.toLowerCase() == cleanEmail)
        .toList();

    if (matchingUsers.isEmpty) {
      return {
        'success': false,
        'message': 'Email tidak terdaftar dalam sistem.',
      };
    }

    final user = matchingUsers.first;

    // Verifikasi password (demo: password user atau default 'demo123')
    if (user.password != password && password != 'demo123') {
      return {'success': false, 'message': 'Kata sandi tidak valid.'};
    }

    // Verifikasi peran
    if (user.role != expectedRole) {
      return {
        'success': false,
        'message':
            'Akun ini terdaftar sebagai "${user.role.displayName}", bukan "${expectedRole.displayName}". Silakan masuk melalui pintu akses yang sesuai.',
      };
    }

    // Verifikasi isolasi masjid untuk Admin Masjid
    if (expectedRole == UserRole.adminMasjid) {
      if (user.mosqueId == null) {
        return {
          'success': false,
          'message':
              'Akun Admin Masjid ini belum diasosiasikan dengan masjid mana pun.',
        };
      }
      if (expectedMosqueId != null && user.mosqueId != expectedMosqueId) {
        return {
          'success': false,
          'message':
              'Akun Anda terdaftar untuk "${user.mosqueName ?? user.mosqueId}", tidak memiliki izin mengelola masjid yang dipilih.',
        };
      }
      _selectedMosqueId = user.mosqueId!;
    }

    _currentUser = user;
    _currentRole = user.role;
    _isAuthenticated = true;
    _isGuest = false;
    _currentView = AppView.adminDashboard;
    _activeNavIndex = 0;
    notifyListeners();

    return {
      'success': true,
      'message': 'Login berhasil sebagai ${user.role.displayName}.',
    };
  }

  // Simulasi Login Jemaah Terdaftar
  Future<Map<String, dynamic>> loginJemaah({
    required String email,
    required String password,
  }) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 300));
    _setLoading(false);

    final cleanEmail = email.trim().toLowerCase();
    final matchingUsers = _users
        .where((u) => u.email.toLowerCase() == cleanEmail)
        .toList();

    if (matchingUsers.isEmpty) {
      return {
        'success': false,
        'message':
            'Email jemaah tidak ditemukan. Silakan registrasi terlebih dahulu.',
      };
    }

    final user = matchingUsers.first;

    if (user.role != UserRole.jemaah) {
      return {
        'success': false,
        'message':
            'Akun ini bukan akun Jemaah Terdaftar (${user.role.displayName}). Silakan gunakan portal login admin.',
      };
    }

    if (user.password != password && password != 'demo123') {
      return {'success': false, 'message': 'Kata sandi tidak cocok.'};
    }

    _currentUser = user;
    _currentRole = UserRole.jemaah;
    if (user.mosqueId != null) {
      _selectedMosqueId = user.mosqueId!;
    }
    _isAuthenticated = true;
    _isGuest = false;
    _currentView = AppView.jemaahPortal;
    notifyListeners();

    return {
      'success': true,
      'message': 'Selamat datang kembali, ${user.name}.',
    };
  }

  // Registrasi Jemaah Baru
  Future<Map<String, dynamic>> registerJemaah({
    required String name,
    required String email,
    required String password,
    required String phone,
    required String mosqueId,
  }) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 350));
    _setLoading(false);

    final cleanEmail = email.trim().toLowerCase();
    if (_users.any((u) => u.email.toLowerCase() == cleanEmail)) {
      return {
        'success': false,
        'message': 'Email sudah terdaftar. Silakan login langsung.',
      };
    }

    final targetMosque = _mosques.firstWhere(
      (m) => m.id == mosqueId,
      orElse: () => _mosques.first,
    );

    final memberNumber =
        'JM-${DateTime.now().year}-${(_users.length + 100).toString().padLeft(4, '0')}';
    final newUser = UserModel(
      id: 'usr_${DateTime.now().millisecondsSinceEpoch}',
      name: name.trim(),
      email: cleanEmail,
      password: password,
      role: UserRole.jemaah,
      mosqueId: targetMosque.id,
      mosqueName: targetMosque.name,
      membershipNumber: memberNumber,
      phone: phone.trim(),
      registeredActivityIds: [],
      isActive: true,
      lastLogin: DateTime.now(),
    );

    _users.add(newUser);
    _currentUser = newUser;
    _currentRole = UserRole.jemaah;
    _selectedMosqueId = targetMosque.id;
    _isAuthenticated = true;
    _isGuest = false;
    _currentView = AppView.jemaahPortal;
    notifyListeners();

    return {
      'success': true,
      'message': 'Pendaftaran berhasil! Nomor KTA Anda: $memberNumber.',
    };
  }

  /// Pendaftaran Mandiri Masjid Baru & Akun Pengelola Awal (Simulasi Frontend)
  Future<Map<String, dynamic>> registerNewMosqueAndAdmin({
    required String mosqueName,
    required String mosqueType,
    required String address,
    required String city,
    required String province,
    required String contactPhone,
    required String contactEmail,
    required String adminName,
    required String adminEmail,
    required String adminPassword,
    required String adminPhone,
  }) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 400));
    _setLoading(false);

    final cleanEmail = adminEmail.trim().toLowerCase();
    if (_users.any((u) => u.email.toLowerCase() == cleanEmail)) {
      return {
        'success': false,
        'message':
            'Email pengelola sudah terdaftar. Silakan masuk menggunakan email tersebut atau gunakan email lain.',
      };
    }

    final newMosqueId = 'msq_${DateTime.now().millisecondsSinceEpoch}';
    final newMosque = MosqueModel(
      id: newMosqueId,
      name: mosqueName.trim(),
      type: mosqueType,
      address: address.trim(),
      city: city.trim(),
      province: province.trim(),
      postalCode: '60000',
      phone: contactPhone.trim(),
      email: contactEmail.trim(),
      website: '',
      foundedYear: DateTime.now().year,
      takmirLeader: adminName.trim(),
      bankAccount: '-',
      bankName: 'Bank Syariah Indonesia (BSI)',
      description:
          'Masjid $mosqueName terdaftar melalui formulir pendaftaran takmir.',
      isActive: true,
      createdAt: DateTime.now(),
    );

    _mosques.add(newMosque);

    // Aktifkan modul inti sistem secara otomatis
    for (final mod in _systemModules) {
      _moduleConfigs.add(
        MosqueModuleConfigModel(
          mosqueId: newMosqueId,
          moduleId: mod.id,
          isEnabled: mod.isSystemCore,
          updatedAt: DateTime.now(),
          updatedBy: adminName.trim(),
        ),
      );
    }

    final newAdmin = UserModel(
      id: 'usr_${DateTime.now().millisecondsSinceEpoch}',
      name: adminName.trim(),
      email: cleanEmail,
      password: adminPassword,
      role: UserRole.adminMasjid,
      mosqueId: newMosqueId,
      mosqueName: newMosque.name,
      phone: adminPhone.trim(),
      isActive: true,
      lastLogin: DateTime.now(),
    );

    _users.add(newAdmin);

    return {
      'success': true,
      'message':
          'Pendaftaran masjid "${newMosque.name}" berhasil diajukan! Akun pengelola atas nama ${newAdmin.name} telah dibuat (tersimpan di state lokal).',
      'mosque': newMosque,
      'user': newAdmin,
    };
  }

  /// Pengajuan Akses ke Masjid Terdaftar (Simulasi Frontend)
  Future<Map<String, dynamic>> submitMosqueAccessRequest({
    required String applicantName,
    required String email,
    required String phone,
    required String targetMosqueId,
    required String takmirRoleTitle,
    required String notes,
  }) async {
    _setLoading(true);
    await Future.delayed(const Duration(milliseconds: 350));
    _setLoading(false);

    final targetMosque = _mosques.firstWhere(
      (m) => m.id == targetMosqueId,
      orElse: () => _mosques.first,
    );

    // Penting: Tidak otomatis memberikan hak akses sampai diverifikasi
    return {
      'success': true,
      'message':
          'Pengajuan akses untuk mengelola "${targetMosque.name}" telah diterima. Status: MENUNGGU VERIFIKASI oleh Admin Platform / Ketua Takmir.',
      'status': 'PENDING_VERIFICATION',
      'mosqueName': targetMosque.name,
    };
  }

  // Pendaftaran atau Pembatalan Pendaftaran Kegiatan Jemaah
  Future<bool> toggleActivityRegistration(String activityId) async {
    if (_currentUser.role != UserRole.jemaah) return false;

    final currentList = List<String>.from(_currentUser.registeredActivityIds);
    final isAlreadyRegistered = currentList.contains(activityId);

    if (isAlreadyRegistered) {
      currentList.remove(activityId);
    } else {
      currentList.add(activityId);
    }

    final updatedUser = _currentUser.copyWith(
      registeredActivityIds: currentList,
    );
    final userIdx = _users.indexWhere((u) => u.id == _currentUser.id);
    if (userIdx >= 0) {
      _users[userIdx] = updatedUser;
    }
    _currentUser = updatedUser;
    notifyListeners();
    return !isAlreadyRegistered;
  }

  // Pergantian Peran Pengguna (Dukungan Kompatibilitas Pengujian)
  void setRole(UserRole newRole) {
    _currentRole = newRole;
    _activeNavIndex = 0;

    if (newRole == UserRole.adminPlatform) {
      _currentUser = _users.firstWhere((u) => u.role == UserRole.adminPlatform);
    } else if (newRole == UserRole.adminMasjid) {
      _currentUser = _users.firstWhere(
        (u) =>
            u.role == UserRole.adminMasjid && u.mosqueId == _selectedMosqueId,
        orElse: () => _users.firstWhere((u) => u.role == UserRole.adminMasjid),
      );
      if (_currentUser.mosqueId != null) {
        _selectedMosqueId = _currentUser.mosqueId!;
      }
    } else {
      _currentUser = _users.firstWhere((u) => u.role == UserRole.jemaah);
    }

    notifyListeners();
  }

  // Pemilihan Masjid Aktif dengan Isolasi Data untuk Admin Masjid
  void setSelectedMosque(String mosqueId) {
    if (_mosques.any((m) => m.id == mosqueId)) {
      // Isolasi: Jika Admin Masjid sudah login, kunci ke masjid yang diasosiasikan
      if (_isAuthenticated && _currentRole == UserRole.adminMasjid) {
        if (_currentUser.mosqueId != null &&
            _currentUser.mosqueId != mosqueId) {
          return; // Ditolak: tidak boleh berpindah masjid di luar wewenangnya
        }
      }

      _selectedMosqueId = mosqueId;

      // Jika role Admin Masjid dalam mode pengujian lokal, sesuaikan konteks usernya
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
    return _systemModules
        .where((mod) => isModuleActive(mosqueId, mod.id))
        .toList();
  }

  /// Mengaktifkan atau menonaktifkan modul untuk masjid tertentu
  Future<void> toggleModule(
    String mosqueId,
    String moduleId,
    bool isEnabled,
  ) async {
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
      _moduleConfigs.add(
        MosqueModuleConfigModel(
          mosqueId: mosqueId,
          moduleId: moduleId,
          isEnabled: isEnabled,
          updatedAt: DateTime.now(),
          updatedBy: _currentUser.name,
        ),
      );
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
      _moduleConfigs.add(
        MosqueModuleConfigModel(
          mosqueId: mosque.id,
          moduleId: mod.id,
          isEnabled: mod.isSystemCore,
          updatedAt: DateTime.now(),
          updatedBy: _currentUser.name,
        ),
      );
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
