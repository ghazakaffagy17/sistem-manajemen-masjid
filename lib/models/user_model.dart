/// Tiga Kategori Pengguna Utama dalam Sistem MasjidHub
enum UserRole {
  adminPlatform,
  adminMasjid,
  jemaah;

  String get displayName {
    switch (this) {
      case UserRole.adminPlatform:
        return 'Admin Platform';
      case UserRole.adminMasjid:
        return 'Admin Masjid';
      case UserRole.jemaah:
        return 'Jemaah Terdaftar';
    }
  }

  String get keyName {
    switch (this) {
      case UserRole.adminPlatform:
        return 'ADMIN_PLATFORM';
      case UserRole.adminMasjid:
        return 'ADMIN_MASJID';
      case UserRole.jemaah:
        return 'JEMAAH';
    }
  }

  static UserRole fromString(String val) {
    switch (val.toUpperCase()) {
      case 'ADMIN_PLATFORM':
      case 'ADMINPLATFORM':
        return UserRole.adminPlatform;
      case 'ADMIN_MASJID':
      case 'ADMINMASJID':
        return UserRole.adminMasjid;
      case 'JEMAAH':
      case 'PUBLIC_USER':
      default:
        return UserRole.jemaah;
    }
  }
}

/// Model Pengguna Sistem
class UserModel {
  final String id;
  final String name;
  final String email;
  final String password; // Untuk verifikasi simulasi autentikasi frontend
  final UserRole role;
  final String? mosqueId; // Terikat untuk Admin Masjid & Jemaah
  final String? mosqueName;
  final String phone;
  final String? membershipNumber; // Khusus Jemaah Terdaftar
  final List<String>
  registeredActivityIds; // Riwayat pendaftaran kegiatan jemaah
  final bool isActive;
  final DateTime lastLogin;

  const UserModel({
    required this.id,
    required this.name,
    required this.email,
    this.password = 'demo123',
    required this.role,
    this.mosqueId,
    this.mosqueName,
    required this.phone,
    this.membershipNumber,
    this.registeredActivityIds = const [],
    this.isActive = true,
    required this.lastLogin,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'] as String,
      name: json['name'] as String,
      email: json['email'] as String,
      password: json['password'] as String? ?? 'demo123',
      role: UserRole.fromString(json['role'] as String? ?? 'JEMAAH'),
      mosqueId: json['mosque_id'] as String? ?? json['mosqueId'] as String?,
      mosqueName:
          json['mosque_name'] as String? ?? json['mosqueName'] as String?,
      phone: json['phone'] as String? ?? '',
      membershipNumber:
          json['membership_number'] as String? ??
          json['membershipNumber'] as String?,
      registeredActivityIds: List<String>.from(
        json['registered_activity_ids'] ?? json['registeredActivityIds'] ?? [],
      ),
      isActive: json['is_active'] as bool? ?? json['isActive'] as bool? ?? true,
      lastLogin: json['last_login'] != null
          ? DateTime.parse(json['last_login'] as String)
          : DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'role': role.keyName,
      'mosque_id': mosqueId,
      'mosque_name': mosqueName,
      'phone': phone,
      'membership_number': membershipNumber,
      'registered_activity_ids': registeredActivityIds,
      'is_active': isActive,
      'last_login': lastLogin.toIso8601String(),
    };
  }

  UserModel copyWith({
    String? id,
    String? name,
    String? email,
    String? password,
    UserRole? role,
    String? mosqueId,
    String? mosqueName,
    String? phone,
    String? membershipNumber,
    List<String>? registeredActivityIds,
    bool? isActive,
    DateTime? lastLogin,
  }) {
    return UserModel(
      id: id ?? this.id,
      name: name ?? this.name,
      email: email ?? this.email,
      password: password ?? this.password,
      role: role ?? this.role,
      mosqueId: mosqueId ?? this.mosqueId,
      mosqueName: mosqueName ?? this.mosqueName,
      phone: phone ?? this.phone,
      membershipNumber: membershipNumber ?? this.membershipNumber,
      registeredActivityIds:
          registeredActivityIds ?? this.registeredActivityIds,
      isActive: isActive ?? this.isActive,
      lastLogin: lastLogin ?? this.lastLogin,
    );
  }
}
