/// Status Kegiatan Masjid
enum ActivityStatus {
  terencana,
  berlangsung,
  selesai,
  dibatalkan;

  String get displayName {
    switch (this) {
      case ActivityStatus.terencana:
        return 'Terencana';
      case ActivityStatus.berlangsung:
        return 'Sedang Berlangsung';
      case ActivityStatus.selesai:
        return 'Selesai';
      case ActivityStatus.dibatalkan:
        return 'Dibatalkan';
    }
  }

  static ActivityStatus fromString(String val) {
    switch (val.toLowerCase()) {
      case 'berlangsung':
        return ActivityStatus.berlangsung;
      case 'selesai':
        return ActivityStatus.selesai;
      case 'dibatalkan':
        return ActivityStatus.dibatalkan;
      default:
        return ActivityStatus.terencana;
    }
  }
}

/// Model Data Kegiatan Masjid
class ActivityModel {
  final String id;
  final String mosqueId;
  final String title;
  final String
  category; // 'Kajian Rutin', 'Tabligh Akbar', 'Peringatan Hari Besar', 'Bakti Sosial', 'Remaja Masjid', 'Tahsin/Tahfidz'
  final DateTime date;
  final String time; // e.g. "18:30 - 20:00 WIB"
  final String location; // e.g. "Ruang Utama Masjid"
  final String speaker; // e.g. "Ust. Dr. Ahmad Fauzi, M.Ag"
  final String description;
  final String
  targetAudience; // 'Umum', 'Ikhwan', 'Akhwat', 'Remaja', 'Anak-anak'
  final bool isPublic;
  final ActivityStatus status;

  const ActivityModel({
    required this.id,
    required this.mosqueId,
    required this.title,
    required this.category,
    required this.date,
    required this.time,
    required this.location,
    required this.speaker,
    required this.description,
    required this.targetAudience,
    this.isPublic = true,
    this.status = ActivityStatus.terencana,
  });

  factory ActivityModel.fromJson(Map<String, dynamic> json) {
    return ActivityModel(
      id: json['id'] as String,
      mosqueId: json['mosque_id'] as String? ?? json['mosqueId'] as String,
      title: json['title'] as String,
      category: json['category'] as String? ?? 'Kajian Rutin',
      date: DateTime.parse(json['date'] as String),
      time: json['time'] as String? ?? '',
      location: json['location'] as String? ?? 'Ruang Utama',
      speaker: json['speaker'] as String? ?? '-',
      description: json['description'] as String? ?? '',
      targetAudience:
          json['target_audience'] as String? ??
          json['targetAudience'] as String? ??
          'Umum',
      isPublic: json['is_public'] as bool? ?? json['isPublic'] as bool? ?? true,
      status: ActivityStatus.fromString(
        json['status'] as String? ?? 'terencana',
      ),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'mosque_id': mosqueId,
      'title': title,
      'category': category,
      'date': date.toIso8601String(),
      'time': time,
      'location': location,
      'speaker': speaker,
      'description': description,
      'target_audience': targetAudience,
      'is_public': isPublic,
      'status': status.name,
    };
  }

  ActivityModel copyWith({
    String? id,
    String? mosqueId,
    String? title,
    String? category,
    DateTime? date,
    String? time,
    String? location,
    String? speaker,
    String? description,
    String? targetAudience,
    bool? isPublic,
    ActivityStatus? status,
  }) {
    return ActivityModel(
      id: id ?? this.id,
      mosqueId: mosqueId ?? this.mosqueId,
      title: title ?? this.title,
      category: category ?? this.category,
      date: date ?? this.date,
      time: time ?? this.time,
      location: location ?? this.location,
      speaker: speaker ?? this.speaker,
      description: description ?? this.description,
      targetAudience: targetAudience ?? this.targetAudience,
      isPublic: isPublic ?? this.isPublic,
      status: status ?? this.status,
    );
  }
}
