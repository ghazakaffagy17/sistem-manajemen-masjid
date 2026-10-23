import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/utils/currency_formatter.dart';
import '../../core/utils/date_formatter.dart';
import '../../models/finance_model.dart';

/// Dialog Form Pencatatan Transaksi Kas Masuk / Keluar (Data Dummy Interaktif)
class FinanceFormDialog extends StatefulWidget {
  final String mosqueId;
  final FinanceType initialType;

  const FinanceFormDialog({
    super.key,
    required this.mosqueId,
    this.initialType = FinanceType.income,
  });

  static Future<FinanceModel?> show(
    BuildContext context, {
    required String mosqueId,
    FinanceType initialType = FinanceType.income,
  }) {
    return showDialog<FinanceModel>(
      context: context,
      barrierDismissible: false,
      builder: (context) => FinanceFormDialog(mosqueId: mosqueId, initialType: initialType),
    );
  }

  @override
  State<FinanceFormDialog> createState() => _FinanceFormDialogState();
}

class _FinanceFormDialogState extends State<FinanceFormDialog> {
  final _formKey = GlobalKey<FormState>();

  late FinanceType _type;
  late TextEditingController _amountController;
  late TextEditingController _descController;
  late TextEditingController _recordedByController;
  
  DateTime _selectedDate = DateTime.now();
  String _selectedCategory = 'Infaq Kotak Jumat';

  final List<String> _incomeCategories = [
    'Infaq Kotak Jumat',
    'Sedekah Subuh',
    'Donasi Pembangunan',
    'Infaq Terikat / Khusus',
    'Zakat Maal / Fidyah',
    'Sumbangan Jemaah',
  ];

  final List<String> _expenseCategories = [
    'Operasional Listrik/Air',
    'Honor Marbot & Imam',
    'Pemeliharaan Fasilitas',
    'Kegiatan Dakwah & Konsumsi',
    'Santunan Dhuafa & Yatim',
    'Perlengkapan Kebersihan',
  ];

  List<String> get _currentCategories =>
      _type == FinanceType.income ? _incomeCategories : _expenseCategories;

  @override
  void initState() {
    super.initState();
    _type = widget.initialType;
    _amountController = TextEditingController();
    _descController = TextEditingController();
    _recordedByController = TextEditingController(text: 'Bendahara');
    _selectedCategory = _currentCategories.first;
  }

  @override
  void dispose() {
    _amountController.dispose();
    _descController.dispose();
    _recordedByController.dispose();
    super.dispose();
  }

  void _save() {
    if (_formKey.currentState?.validate() ?? false) {
      final amount = CurrencyFormatter.parseToDouble(_amountController.text);
      if (amount <= 0) {
        return;
      }

      final codePrefix = _type == FinanceType.income ? 'IN' : 'OUT';
      final receipt = '$codePrefix-${DateFormatter.toIsoDateString(_selectedDate).replaceAll("-", "").substring(0, 6)}-${DateTime.now().millisecondsSinceEpoch.toString().substring(8)}';

      final result = FinanceModel(
        id: 'fin_${DateTime.now().millisecondsSinceEpoch}',
        mosqueId: widget.mosqueId,
        type: _type,
        category: _selectedCategory,
        amount: amount,
        date: _selectedDate,
        description: _descController.text.trim(),
        recordedBy: _recordedByController.text.trim(),
        receiptNumber: receipt,
      );

      Navigator.of(context).pop(result);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isIncome = _type == FinanceType.income;
    final currentAmount = CurrencyFormatter.parseToDouble(_amountController.text);

    return AlertDialog(
      titlePadding: const EdgeInsets.fromLTRB(24, 20, 24, 12),
      contentPadding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
      actionsPadding: const EdgeInsets.fromLTRB(24, 16, 24, 20),
      title: Row(
        children: [
          Icon(
            isIncome ? Icons.add_circle : Icons.remove_circle,
            color: isIncome ? AppColors.success : AppColors.danger,
            size: 24,
          ),
          const SizedBox(width: 10),
          Text(
            isIncome ? 'Catat Kas Masuk (Pemasukan)' : 'Catat Kas Keluar (Pengeluaran)',
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
        ],
      ),
      content: SizedBox(
        width: 500,
        child: Form(
          key: _formKey,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Pemilih Jenis Transaksi
                SegmentedButton<FinanceType>(
                  segments: const [
                    ButtonSegment(
                      value: FinanceType.income,
                      label: Text('Pemasukan Kas'),
                      icon: Icon(Icons.arrow_downward, color: AppColors.success),
                    ),
                    ButtonSegment(
                      value: FinanceType.expense,
                      label: Text('Pengeluaran Kas'),
                      icon: Icon(Icons.arrow_upward, color: AppColors.danger),
                    ),
                  ],
                  selected: {_type},
                  onSelectionChanged: (set) {
                    setState(() {
                      _type = set.first;
                      _selectedCategory = _currentCategories.first;
                    });
                  },
                ),
                const SizedBox(height: 16),

                // Kategori
                DropdownButtonFormField<String>(
                  initialValue: _selectedCategory,
                  decoration: const InputDecoration(
                    labelText: 'Kategori Transaksi',
                    prefixIcon: Icon(Icons.category_outlined, size: 20),
                  ),
                  items: _currentCategories.map((c) {
                    return DropdownMenuItem<String>(value: c, child: Text(c));
                  }).toList(),
                  onChanged: (val) {
                    if (val != null) setState(() => _selectedCategory = val);
                  },
                ),
                const SizedBox(height: 14),

                // Nominal Uang (Rupiah)
                TextFormField(
                  controller: _amountController,
                  keyboardType: TextInputType.number,
                  onChanged: (_) => setState(() {}),
                  decoration: const InputDecoration(
                    labelText: 'Nominal Rupiah (Rp) *',
                    hintText: 'Contoh: 1500000',
                    prefixIcon: Icon(Icons.attach_money, size: 20),
                  ),
                  validator: (val) {
                    if (val == null || val.trim().isEmpty) {
                      return 'Nominal wajib diisi';
                    }
                    final num = CurrencyFormatter.parseToDouble(val);
                    if (num <= 0) {
                      return 'Nominal harus lebih dari 0';
                    }
                    return null;
                  },
                ),
                if (currentAmount > 0) ...[
                  const SizedBox(height: 4),
                  Padding(
                    padding: const EdgeInsets.only(left: 4.0),
                    child: Text(
                      'Terformat: ${CurrencyFormatter.formatRupiah(currentAmount)}',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: isIncome ? AppColors.success : AppColors.danger,
                      ),
                    ),
                  ),
                ],
                const SizedBox(height: 14),

                // Tanggal Transaksi & Dicatat Oleh
                Row(
                  children: [
                    Expanded(
                      child: InkWell(
                        onTap: () async {
                          final picked = await showDatePicker(
                            context: context,
                            initialDate: _selectedDate,
                            firstDate: DateTime(2024),
                            lastDate: DateTime(2030),
                          );
                          if (picked != null) setState(() => _selectedDate = picked);
                        },
                        child: InputDecorator(
                          decoration: const InputDecoration(
                            labelText: 'Tanggal Transaksi',
                            prefixIcon: Icon(Icons.calendar_today_outlined, size: 20),
                          ),
                          child: Text(
                            DateFormatter.formatShortDate(_selectedDate),
                            style: const TextStyle(fontSize: 13),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: TextFormField(
                        controller: _recordedByController,
                        decoration: const InputDecoration(
                          labelText: 'Nama Pencatat',
                          prefixIcon: Icon(Icons.person_outline, size: 20),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),

                // Keterangan / Deskripsi Transaksi
                TextFormField(
                  controller: _descController,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Keterangan Transaksi *',
                    hintText: 'Contoh: Perolehan infaq shalat jumat pekan ketiga...',
                  ),
                  validator: (val) => val == null || val.trim().isEmpty ? 'Keterangan wajib diisi' : null,
                ),
              ],
            ),
          ),
        ),
      ),
      actions: [
        OutlinedButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Batal'),
        ),
        ElevatedButton.icon(
          onPressed: _save,
          style: ElevatedButton.styleFrom(
            backgroundColor: isIncome ? AppColors.success : AppColors.danger,
          ),
          icon: const Icon(Icons.check, size: 18),
          label: Text('Simpan ${isIncome ? "Pemasukan" : "Pengeluaran"}'),
        ),
      ],
    );
  }
}
