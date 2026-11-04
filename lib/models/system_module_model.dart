import 'package:flutter/material.dart';

/// Definisi Modul Sistem
/// Setiap masjid memiliki kebebasan mengaktifkan modul sesuai kebutuhan
/// TANPA sistem tier/paket langganan.
class SystemModuleModel {
  final String id;
  final String code;
  final String name;
  final String description;
  final String
  category; // 'Core Operasional', 'Keuangan & Sosial', 'Dakwah & Jamaah', 'Edukasi'
  final IconData icon;
  final List<String> featuresIncluded;
  final bool isSystemCore; // Jika true, modul inti yang disarankan selalu aktif

  const SystemModuleModel({
    required this.id,
    required this.code,
    required this.name,
    required this.description,
    required this.category,
    required this.icon,
    required this.featuresIncluded,
    this.isSystemCore = false,
  });

  factory SystemModuleModel.fromJson(Map<String, dynamic> json) {
    return SystemModuleModel(
      id: json['id'] as String,
      code: json['code'] as String,
      name: json['name'] as String,
      description: json['description'] as String,
      category: json['category'] as String,
      icon: _getIconFromName(json['icon'] as String? ?? 'widgets'),
      featuresIncluded: List<String>.from(json['features_included'] ?? []),
      isSystemCore: json['is_system_core'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'code': code,
      'name': name,
      'description': description,
      'category': category,
      'icon': _getIconName(icon),
      'features_included': featuresIncluded,
      'is_system_core': isSystemCore,
    };
  }

  static IconData _getIconFromName(String name) {
    switch (name) {
      case 'account_balance_wallet':
        return Icons.account_balance_wallet_outlined;
      case 'event':
        return Icons.event_note_outlined;
      case 'volunteer_activism':
        return Icons.volunteer_activism_outlined;
      case 'inventory_2':
        return Icons.inventory_2_outlined;
      case 'menu_book':
        return Icons.menu_book_outlined;
      case 'campaign':
        return Icons.campaign_outlined;
      case 'school':
        return Icons.school_outlined;
      case 'people':
        return Icons.people_outline;
      default:
        return Icons.widgets_outlined;
    }
  }

  static String _getIconName(IconData icon) {
    if (icon == Icons.account_balance_wallet_outlined) {
      return 'account_balance_wallet';
    }
    if (icon == Icons.event_note_outlined) return 'event';
    if (icon == Icons.volunteer_activism_outlined) return 'volunteer_activism';
    if (icon == Icons.inventory_2_outlined) return 'inventory_2';
    if (icon == Icons.menu_book_outlined) return 'menu_book';
    if (icon == Icons.campaign_outlined) return 'campaign';
    if (icon == Icons.school_outlined) return 'school';
    if (icon == Icons.people_outline) return 'people';
    return 'widgets';
  }
}

/// Konfigurasi status aktivasi modul per masjid
class MosqueModuleConfigModel {
  final String mosqueId;
  final String moduleId;
  final bool isEnabled;
  final DateTime updatedAt;
  final String updatedBy;

  const MosqueModuleConfigModel({
    required this.mosqueId,
    required this.moduleId,
    required this.isEnabled,
    required this.updatedAt,
    required this.updatedBy,
  });

  factory MosqueModuleConfigModel.fromJson(Map<String, dynamic> json) {
    return MosqueModuleConfigModel(
      mosqueId: json['mosque_id'] as String? ?? json['mosqueId'] as String,
      moduleId: json['module_id'] as String? ?? json['moduleId'] as String,
      isEnabled:
          json['is_enabled'] as bool? ?? json['isEnabled'] as bool? ?? true,
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : DateTime.now(),
      updatedBy:
          json['updated_by'] as String? ??
          json['updatedBy'] as String? ??
          'Admin',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'mosque_id': mosqueId,
      'module_id': moduleId,
      'is_enabled': isEnabled,
      'updated_at': updatedAt.toIso8601String(),
      'updated_by': updatedBy,
    };
  }

  MosqueModuleConfigModel copyWith({
    String? mosqueId,
    String? moduleId,
    bool? isEnabled,
    DateTime? updatedAt,
    String? updatedBy,
  }) {
    return MosqueModuleConfigModel(
      mosqueId: mosqueId ?? this.mosqueId,
      moduleId: moduleId ?? this.moduleId,
      isEnabled: isEnabled ?? this.isEnabled,
      updatedAt: updatedAt ?? this.updatedAt,
      updatedBy: updatedBy ?? this.updatedBy,
    );
  }
}
