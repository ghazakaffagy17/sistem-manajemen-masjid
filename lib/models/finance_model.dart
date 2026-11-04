/// Jenis Transaksi Keuangan
enum FinanceType {
  income,
  expense;

  String get displayName {
    switch (this) {
      case FinanceType.income:
        return 'Pemasukan';
      case FinanceType.expense:
        return 'Pengeluaran';
    }
  }

  static FinanceType fromString(String val) {
    switch (val.toLowerCase()) {
      case 'expense':
      case 'pengeluaran':
        return FinanceType.expense;
      default:
        return FinanceType.income;
    }
  }
}

/// Model Transaksi Keuangan Masjid
class FinanceModel {
  final String id;
  final String mosqueId;
  final FinanceType type;
  final String
  category; // 'Infaq Kotak Jumat', 'Sedekah Subuh', 'Donasi Pembangunan', 'Operasional Listrik/Air', 'Honor Marbot & Imam', 'Kegiatan Pengajian', 'Pemeliharaan Fasilitas', 'Zakat Maal'
  final double amount;
  final DateTime date;
  final String description;
  final String recordedBy;
  final String receiptNumber;

  const FinanceModel({
    required this.id,
    required this.mosqueId,
    required this.type,
    required this.category,
    required this.amount,
    required this.date,
    required this.description,
    required this.recordedBy,
    required this.receiptNumber,
  });

  factory FinanceModel.fromJson(Map<String, dynamic> json) {
    return FinanceModel(
      id: json['id'] as String,
      mosqueId: json['mosque_id'] as String? ?? json['mosqueId'] as String,
      type: FinanceType.fromString(json['type'] as String? ?? 'income'),
      category: json['category'] as String? ?? 'Infaq',
      amount: (json['amount'] as num).toDouble(),
      date: DateTime.parse(json['date'] as String),
      description: json['description'] as String? ?? '',
      recordedBy:
          json['recorded_by'] as String? ??
          json['recordedBy'] as String? ??
          'Bendahara',
      receiptNumber:
          json['receipt_number'] as String? ??
          json['receiptNumber'] as String? ??
          '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'mosque_id': mosqueId,
      'type': type.name,
      'category': category,
      'amount': amount,
      'date': date.toIso8601String(),
      'description': description,
      'recorded_by': recordedBy,
      'receipt_number': receiptNumber,
    };
  }

  FinanceModel copyWith({
    String? id,
    String? mosqueId,
    FinanceType? type,
    String? category,
    double? amount,
    DateTime? date,
    String? description,
    String? recordedBy,
    String? receiptNumber,
  }) {
    return FinanceModel(
      id: id ?? this.id,
      mosqueId: mosqueId ?? this.mosqueId,
      type: type ?? this.type,
      category: category ?? this.category,
      amount: amount ?? this.amount,
      date: date ?? this.date,
      description: description ?? this.description,
      recordedBy: recordedBy ?? this.recordedBy,
      receiptNumber: receiptNumber ?? this.receiptNumber,
    );
  }
}
