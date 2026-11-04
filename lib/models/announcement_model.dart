/// Model Pengumuman / Berita Jemaah
class AnnouncementModel {
  final String id;
  final String mosqueId;
  final String title;
  final String content;
  final DateTime date;
  final String author;
  final bool isPinned;
  final bool isPublic;
  final String
  category; // 'Informasi Umum', 'Jadwal Khusus', 'Laporan Transparansi', 'Pemberitahuan Duka', 'Idul Fitri/Adha'

  const AnnouncementModel({
    required this.id,
    required this.mosqueId,
    required this.title,
    required this.content,
    required this.date,
    required this.author,
    this.isPinned = false,
    this.isPublic = true,
    this.category = 'Informasi Umum',
  });

  factory AnnouncementModel.fromJson(Map<String, dynamic> json) {
    return AnnouncementModel(
      id: json['id'] as String,
      mosqueId: json['mosque_id'] as String? ?? json['mosqueId'] as String,
      title: json['title'] as String,
      content: json['content'] as String,
      date: DateTime.parse(json['date'] as String),
      author: json['author'] as String? ?? 'Takmir',
      isPinned:
          json['is_pinned'] as bool? ?? json['isPinned'] as bool? ?? false,
      isPublic: json['is_public'] as bool? ?? json['isPublic'] as bool? ?? true,
      category: json['category'] as String? ?? 'Informasi Umum',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'mosque_id': mosqueId,
      'title': title,
      'content': content,
      'date': date.toIso8601String(),
      'author': author,
      'is_pinned': isPinned,
      'is_public': isPublic,
      'category': category,
    };
  }

  AnnouncementModel copyWith({
    String? id,
    String? mosqueId,
    String? title,
    String? content,
    DateTime? date,
    String? author,
    bool? isPinned,
    bool? isPublic,
    String? category,
  }) {
    return AnnouncementModel(
      id: id ?? this.id,
      mosqueId: mosqueId ?? this.mosqueId,
      title: title ?? this.title,
      content: content ?? this.content,
      date: date ?? this.date,
      author: author ?? this.author,
      isPinned: isPinned ?? this.isPinned,
      isPublic: isPublic ?? this.isPublic,
      category: category ?? this.category,
    );
  }
}
