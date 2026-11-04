/// Model Data Masjid
class MosqueModel {
  final String id;
  final String name;
  final String type; // 'Masjid Umum', 'Masjid Kampus', 'Masjid Pesantren'
  final String address;
  final String city;
  final String province;
  final String postalCode;
  final String phone;
  final String email;
  final String website;
  final int foundedYear;
  final String takmirLeader;
  final String bankAccount;
  final String bankName;
  final String description;
  final bool isActive;
  final DateTime createdAt;

  const MosqueModel({
    required this.id,
    required this.name,
    required this.type,
    required this.address,
    required this.city,
    required this.province,
    required this.postalCode,
    required this.phone,
    required this.email,
    required this.website,
    required this.foundedYear,
    required this.takmirLeader,
    required this.bankAccount,
    required this.bankName,
    required this.description,
    this.isActive = true,
    required this.createdAt,
  });

  /// Factory dari JSON (kompatibel dengan respons Express.js MySQL)
  factory MosqueModel.fromJson(Map<String, dynamic> json) {
    return MosqueModel(
      id: json['id'] as String,
      name: json['name'] as String,
      type: json['type'] as String? ?? 'Masjid Umum',
      address: json['address'] as String? ?? '',
      city: json['city'] as String? ?? '',
      province: json['province'] as String? ?? '',
      postalCode:
          json['postal_code'] as String? ?? json['postalCode'] as String? ?? '',
      phone: json['phone'] as String? ?? '',
      email: json['email'] as String? ?? '',
      website: json['website'] as String? ?? '',
      foundedYear:
          json['founded_year'] as int? ?? json['foundedYear'] as int? ?? 2000,
      takmirLeader:
          json['takmir_leader'] as String? ??
          json['takmirLeader'] as String? ??
          '',
      bankAccount:
          json['bank_account'] as String? ??
          json['bankAccount'] as String? ??
          '',
      bankName:
          json['bank_name'] as String? ?? json['bankName'] as String? ?? 'BSI',
      description: json['description'] as String? ?? '',
      isActive: json['is_active'] as bool? ?? json['isActive'] as bool? ?? true,
      createdAt: json['created_at'] != null
          ? DateTime.parse(json['created_at'] as String)
          : DateTime.now(),
    );
  }

  /// Konversi ke JSON payload request Express.js
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'type': type,
      'address': address,
      'city': city,
      'province': province,
      'postal_code': postalCode,
      'phone': phone,
      'email': email,
      'website': website,
      'founded_year': foundedYear,
      'takmir_leader': takmirLeader,
      'bank_account': bankAccount,
      'bank_name': bankName,
      'description': description,
      'is_active': isActive,
      'created_at': createdAt.toIso8601String(),
    };
  }

  MosqueModel copyWith({
    String? id,
    String? name,
    String? type,
    String? address,
    String? city,
    String? province,
    String? postalCode,
    String? phone,
    String? email,
    String? website,
    int? foundedYear,
    String? takmirLeader,
    String? bankAccount,
    String? bankName,
    String? description,
    bool? isActive,
    DateTime? createdAt,
  }) {
    return MosqueModel(
      id: id ?? this.id,
      name: name ?? this.name,
      type: type ?? this.type,
      address: address ?? this.address,
      city: city ?? this.city,
      province: province ?? this.province,
      postalCode: postalCode ?? this.postalCode,
      phone: phone ?? this.phone,
      email: email ?? this.email,
      website: website ?? this.website,
      foundedYear: foundedYear ?? this.foundedYear,
      takmirLeader: takmirLeader ?? this.takmirLeader,
      bankAccount: bankAccount ?? this.bankAccount,
      bankName: bankName ?? this.bankName,
      description: description ?? this.description,
      isActive: isActive ?? this.isActive,
      createdAt: createdAt ?? this.createdAt,
    );
  }
}
