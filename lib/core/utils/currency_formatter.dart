/// Utilitas pemformatan mata uang Rupiah Indonesia
class CurrencyFormatter {
  /// Memformat angka (int/double) menjadi format Rupiah Indonesia, e.g. "Rp 1.500.000"
  static String formatRupiah(num amount, {bool includePrefix = true}) {
    final isNegative = amount < 0;
    final absAmount = amount.abs().round();
    final digits = absAmount.toString();
    
    final buffer = StringBuffer();
    for (int i = 0; i < digits.length; i++) {
      if (i > 0 && (digits.length - i) % 3 == 0) {
        buffer.write('.');
      }
      buffer.write(digits[i]);
    }
    
    final formatted = buffer.toString();
    final prefix = includePrefix ? 'Rp ' : '';
    return isNegative ? '-$prefix$formatted' : '$prefix$formatted';
  }

  /// Parsing string angka ke tipe double
  static double parseToDouble(String value) {
    final clean = value.replaceAll(RegExp(r'[^0-9]'), '');
    return double.tryParse(clean) ?? 0.0;
  }
}
