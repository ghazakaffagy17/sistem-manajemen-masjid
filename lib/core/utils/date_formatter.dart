import 'package:flutter/material.dart';

/// Utilitas pemformatan tanggal dan waktu dalam bahasa Indonesia
class DateFormatter {
  static const List<String> _months = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];

  static const List<String> _shortMonths = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];

  static const List<String> _days = [
    'Senin',
    'Selasa',
    'Rabu',
    'Kamis',
    'Jumat',
    'Sabtu',
    'Minggu',
  ];

  /// Mendapatkan nama bulan
  static String getMonthName(int month) {
    if (month < 1 || month > 12) return '';
    return _months[month - 1];
  }

  /// Mendapatkan nama bulan singkat
  static String getShortMonthName(int month) {
    if (month < 1 || month > 12) return '';
    return _shortMonths[month - 1];
  }

  /// Format tanggal lengkap: "24 Oktober 2026"
  static String formatDate(DateTime date) {
    return '${date.day} ${_months[date.month - 1]} ${date.year}';
  }

  /// Format tanggal singkat: "24 Okt 2026"
  static String formatShortDate(DateTime date) {
    return '${date.day} ${_shortMonths[date.month - 1]} ${date.year}';
  }

  /// Format tanggal dengan hari: "Sabtu, 24 Oktober 2026"
  static String formatFullDate(DateTime date) {
    final dayName = _days[date.weekday - 1];
    return '$dayName, ${date.day} ${_months[date.month - 1]} ${date.year}';
  }

  /// Format waktu: "18:30 WIB"
  static String formatTime(TimeOfDay time) {
    final hour = time.hour.toString().padLeft(2, '0');
    final minute = time.minute.toString().padLeft(2, '0');
    return '$hour:$minute WIB';
  }

  /// Format waktu dari DateTime: "18:30"
  static String formatTimeFromDateTime(DateTime dt) {
    final hour = dt.hour.toString().padLeft(2, '0');
    final minute = dt.minute.toString().padLeft(2, '0');
    return '$hour:$minute';
  }

  /// Format tanggal dan waktu: "24 Okt 2026, 18:30 WIB"
  static String formatDateTime(DateTime dt) {
    return '${formatShortDate(dt)}, ${formatTimeFromDateTime(dt)} WIB';
  }

  /// Parse string format YYYY-MM-DD
  static DateTime? tryParse(String? dateStr) {
    if (dateStr == null || dateStr.isEmpty) return null;
    return DateTime.tryParse(dateStr);
  }

  /// Format ke ISO string YYYY-MM-DD
  static String toIsoDateString(DateTime date) {
    final y = date.year.toString().padLeft(4, '0');
    final m = date.month.toString().padLeft(2, '0');
    final d = date.day.toString().padLeft(2, '0');
    return '$y-$m-$d';
  }
}
