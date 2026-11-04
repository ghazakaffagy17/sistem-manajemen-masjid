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
      builder: (context) =>
          FinanceFormDialog(mosqueId: mosqueId, initialType: initialType),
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
  late TextEditingController _customCategoryController;

  bool _isCustomCategory = false;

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
    _customCategoryController = TextEditingController();
    _selectedCategory = _currentCategories.first;
  }

  @override
  void dispose() {
    _amountController.dispose();
    _descController.dispose();
    _recordedByController.dispose();
    _customCategoryController.dispose();
    super.dispose();
  }

  void _save() {
    if (_formKey.currentState?.validate() ?? false) {
      final amount = CurrencyFormatter.parseToDouble(_amountController.text);
      if (amount <= 0) {
        return;
      }

      final chosenCategory = _isCustomCategory
          ? _customCategoryController.text.trim()
          : _selectedCategory;

      if (chosenCategory.isEmpty) {
        return;
      }

      final codePrefix = _type == FinanceType.income ? 'IN' : 'OUT';
      final receipt =
          '$codePrefix-${DateFormatter.toIsoDateString(_selectedDate).replaceAll("-", "").substring(0, 6)}-${DateTime.now().millisecondsSinceEpoch.toString().substring(8)}';

      final result = FinanceModel(
        id: 'fin_${DateTime.now().millisecondsSinceEpoch}',
        mosqueId: widget.mosqueId,
        type: _type,
        category: chosenCategory,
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
    final currentAmount = CurrencyFormatter.parseToDouble(
      _amountController.text,
    );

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
            isIncome
                ? 'Catat Kas Masuk (Pemasukan)'
                : 'Catat Kas Keluar (Pengeluaran)',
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
                      icon: Icon(
                        Icons.arrow_downward,
                        color: AppColors.success,
                      ),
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
                      if (!_isCustomCategory) {
                        _selectedCategory = _currentCategories.first;
                      }
                    });
                  },
                ),
                const SizedBox(height: 16),

                // Kategori
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'Kategori Transaksi *',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    TextButton.icon(
                      onPressed: () {
                        setState(() {
                          _isCustomCategory = !_isCustomCategory;
                          if (!_isCustomCategory &&
                              !_currentCategories.contains(_selectedCategory)) {
                            _selectedCategory = _currentCategories.first;
                          }
                        });
                      },
                      style: TextButton.styleFrom(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        minimumSize: Size.zero,
                        tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                      ),
                      icon: Icon(
                        _isCustomCategory
                            ? Icons.format_list_bulleted
                            : Icons.edit_note,
                        size: 16,
                        color: AppColors.primary,
                      ),
                      label: Text(
                        _isCustomCategory
                            ? 'Pilih dari Daftar'
                            : '+ Ketik Manual',
                        style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: AppColors.primary,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),

                if (!_isCustomCategory)
                  DropdownButtonFormField<String>(
                    key: ValueKey('dropdown_${_type.name}'),
                    value: _currentCategories.contains(_selectedCategory)
                        ? _selectedCategory
                        : _currentCategories.first,
                    decoration: const InputDecoration(
                      labelText: 'Pilih Kategori Standar',
                      prefixIcon: Icon(Icons.category_outlined, size: 20),
                      helperText:
                          'Pilih kategori dari daftar, atau klik "+ Ketik Manual" untuk mengetik sendiri.',
                    ),
                    items: [
                      ..._currentCategories.map((c) {
                        return DropdownMenuItem<String>(
                          value: c,
                          child: Text(c),
                        );
                      }),
                      const DropdownMenuItem<String>(
                        value: '__CUSTOM__',
                        child: Row(
                          children: [
                            Icon(
                              Icons.edit_note,
                              size: 18,
                              color: AppColors.primary,
                            ),
                            SizedBox(width: 8),
                            Text(
                              '+ Ketik Kategori Manual Lainnya...',
                              style: TextStyle(
                                color: AppColors.primary,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                    onChanged: (val) {
                      if (val == '__CUSTOM__') {
                        setState(() {
                          _isCustomCategory = true;
                        });
                      } else if (val != null) {
                        setState(() => _selectedCategory = val);
                      }
                    },
                  )
                else
                  TextFormField(
                    key: const ValueKey('custom_category_field'),
                    controller: _customCategoryController,
                    autofocus: true,
                    decoration: InputDecoration(
                      labelText: 'Kategori Transaksi (Ketik Manual) *',
                      hintText: isIncome
                          ? 'Contoh: Donasi Karpet, Wakaf Quran, Sewa Gedung...'
                          : 'Contoh: Perbaikan Pompa Air, Konsumsi Pengajian...',
                      prefixIcon: const Icon(
                        Icons.edit_note,
                        size: 20,
                        color: AppColors.primary,
                      ),
                      suffixIcon: Tooltip(
                        message: 'Kembali ke pilihan dropdown',
                        child: IconButton(
                          icon: const Icon(Icons.close, size: 18),
                          onPressed: () {
                            setState(() {
                              _isCustomCategory = false;
                              if (!_currentCategories.contains(
                                _selectedCategory,
                              )) {
                                _selectedCategory = _currentCategories.first;
                              }
                            });
                          },
                        ),
                      ),
                      helperText:
                          'Admin dapat mengetik nama kategori bebas sesuai transaksi yang dilakukan.',
                    ),
                    validator: (val) {
                      if (_isCustomCategory &&
                          (val == null || val.trim().isEmpty)) {
                        return 'Nama kategori manual wajib diisi';
                      }
                      return null;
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
                          if (picked != null) {
                            setState(() => _selectedDate = picked);
                          }
                        },
                        child: InputDecorator(
                          decoration: const InputDecoration(
                            labelText: 'Tanggal Transaksi',
                            prefixIcon: Icon(
                              Icons.calendar_today_outlined,
                              size: 20,
                            ),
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
                    hintText:
                        'Contoh: Perolehan infaq shalat jumat pekan ketiga...',
                  ),
                  validator: (val) => val == null || val.trim().isEmpty
                      ? 'Keterangan wajib diisi'
                      : null,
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
