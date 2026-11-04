import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/utils/currency_formatter.dart';
import '../../core/utils/date_formatter.dart';
import '../../core/widgets/confirmation_dialog.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/data_table_wrapper.dart';
import '../../core/widgets/notification_toast.dart';
import '../../core/widgets/search_filter_bar.dart';
import '../../core/widgets/stat_card.dart';
import '../../core/widgets/status_badge.dart';
import '../../models/finance_model.dart';
import '../../services/app_state.dart';
import 'finance_form_dialog.dart';

/// Halaman Manajemen Keuangan & Buku Kas (Admin Masjid)
class FinanceManagementScreen extends StatefulWidget {
  final AppState appState;

  const FinanceManagementScreen({super.key, required this.appState});

  @override
  State<FinanceManagementScreen> createState() =>
      _FinanceManagementScreenState();
}

class _FinanceManagementScreenState extends State<FinanceManagementScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  String _selectedTypeFilter = 'Semua Jenis';

  final List<String> _typeFilterOptions = [
    'Semua Jenis',
    'Pemasukan Kas',
    'Pengeluaran Kas',
  ];

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  List<FinanceModel> get _filteredFinances {
    return widget.appState.selectedMosqueFinances.where((f) {
      final matchesSearch =
          f.category.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          f.description.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          f.receiptNumber.toLowerCase().contains(_searchQuery.toLowerCase());

      bool matchesType = true;
      if (_selectedTypeFilter == 'Pemasukan Kas') {
        matchesType = f.type == FinanceType.income;
      } else if (_selectedTypeFilter == 'Pengeluaran Kas') {
        matchesType = f.type == FinanceType.expense;
      }

      return matchesSearch && matchesType;
    }).toList();
  }

  void _openAddTransaction([FinanceType initial = FinanceType.income]) async {
    final result = await FinanceFormDialog.show(
      context,
      mosqueId: widget.appState.selectedMosqueId,
      initialType: initial,
    );

    if (result != null && mounted) {
      await widget.appState.addFinance(result);
      if (mounted) {
        NotificationToast.showSuccess(
          context,
          'Transaksi ${result.category} sebesar ${CurrencyFormatter.formatRupiah(result.amount)} berhasil dicatat.',
        );
      }
    }
  }

  void _deleteTransaction(FinanceModel fin) async {
    final confirm = await ConfirmationDialog.show(
      context,
      title: 'Hapus Catatan Transaksi',
      message:
          'Apakah Anda yakin ingin membatalkan transaksi ${fin.receiptNumber} (${CurrencyFormatter.formatRupiah(fin.amount)})?',
      confirmLabel: 'Hapus Transaksi',
      isDestructive: true,
    );

    if (confirm && mounted) {
      await widget.appState.deleteFinance(fin.id);
      if (mounted) {
        NotificationToast.showWarning(
          context,
          'Catatan transaksi telah dihapus dari buku kas.',
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final mosque = widget.appState.selectedMosque;
    final balance = widget.appState.getMosqueBalance(mosque.id);
    final income = widget.appState.getMosqueIncome(mosque.id);
    final expense = widget.appState.getMosqueExpense(mosque.id);
    final filtered = _filteredFinances;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Buku Kas & Manajemen Keuangan (${mosque.name})',
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Pencatatan kas masuk dan keluar, laporan saldo kas terkini, dan riwayat mutasi keuangan.',
                    style: TextStyle(
                      fontSize: 13,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
              Row(
                children: [
                  OutlinedButton.icon(
                    onPressed: () => _openAddTransaction(FinanceType.expense),
                    icon: const Icon(
                      Icons.arrow_upward,
                      size: 16,
                      color: AppColors.danger,
                    ),
                    label: const Text(
                      'Catat Kas Keluar',
                      style: TextStyle(color: AppColors.danger),
                    ),
                    style: OutlinedButton.styleFrom(
                      side: const BorderSide(color: AppColors.danger),
                    ),
                  ),
                  const SizedBox(width: 10),
                  ElevatedButton.icon(
                    onPressed: () => _openAddTransaction(FinanceType.income),
                    icon: const Icon(Icons.arrow_downward, size: 16),
                    label: const Text('Catat Kas Masuk'),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 20),

          // Tiga Kartu Ringkasan Keuangan
          LayoutBuilder(
            builder: (context, constraints) {
              final isWide = constraints.maxWidth > 750;

              if (isWide) {
                return Row(
                  children: [
                    Expanded(
                      child: StatCard(
                        title: 'Saldo Akhir Kas Masjid',
                        value: CurrencyFormatter.formatRupiah(balance),
                        icon: Icons.account_balance_wallet,
                        iconColor: AppColors.primary,
                        subtitle: 'Kas bersih yang tersedia',
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: StatCard(
                        title: 'Akumulasi Pemasukan',
                        value: CurrencyFormatter.formatRupiah(income),
                        icon: Icons.arrow_downward,
                        iconColor: AppColors.success,
                        subtitle: 'Infaq jumat, sedekah & donasi',
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: StatCard(
                        title: 'Akumulasi Pengeluaran',
                        value: CurrencyFormatter.formatRupiah(expense),
                        icon: Icons.arrow_upward,
                        iconColor: AppColors.danger,
                        subtitle: 'Listrik, air & pemeliharaan',
                      ),
                    ),
                  ],
                );
              }

              return Column(
                children: [
                  StatCard(
                    title: 'Saldo Akhir Kas Masjid',
                    value: CurrencyFormatter.formatRupiah(balance),
                    icon: Icons.account_balance_wallet,
                    iconColor: AppColors.primary,
                    subtitle: 'Kas bersih yang tersedia',
                  ),
                  const SizedBox(height: 12),
                  StatCard(
                    title: 'Akumulasi Pemasukan',
                    value: CurrencyFormatter.formatRupiah(income),
                    icon: Icons.arrow_downward,
                    iconColor: AppColors.success,
                    subtitle: 'Infaq jumat, sedekah & donasi',
                  ),
                  const SizedBox(height: 12),
                  StatCard(
                    title: 'Akumulasi Pengeluaran',
                    value: CurrencyFormatter.formatRupiah(expense),
                    icon: Icons.arrow_upward,
                    iconColor: AppColors.danger,
                    subtitle: 'Listrik, air & pemeliharaan',
                  ),
                ],
              );
            },
          ),

          const SizedBox(height: 20),

          // Search & Filter Bar
          CustomCard(
            padding: const EdgeInsets.all(16),
            child: SearchFilterBar(
              searchHint:
                  'Cari transaksi berdasarkan kategori, no bukti, atau keterangan...',
              searchController: _searchController,
              onSearchChanged: (val) => setState(() => _searchQuery = val),
              filterValue: _selectedTypeFilter,
              filterOptions: _typeFilterOptions,
              onFilterChanged: (val) {
                if (val != null) setState(() => _selectedTypeFilter = val);
              },
            ),
          ),

          const SizedBox(height: 20),

          // Tabel Transaksi Kas
          DataTableWrapper(
            isLoading: widget.appState.isLoading,
            emptyMessage: 'Belum ada transaksi kas yang tercatat.',
            totalCount: filtered.length,
            columns: const [
              DataColumn(label: Text('NO. BUKTI')),
              DataColumn(label: Text('TANGGAL')),
              DataColumn(label: Text('KATEGORI & KETERANGAN')),
              DataColumn(label: Text('JENIS')),
              DataColumn(label: Text('NOMINAL')),
              DataColumn(label: Text('PENCATAT')),
              DataColumn(label: Text('AKSI')),
            ],
            rows: filtered.map((fin) {
              final isIncome = fin.type == FinanceType.income;

              return DataRow(
                cells: [
                  DataCell(
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 3,
                      ),
                      decoration: BoxDecoration(
                        color: AppColors.surfaceMuted,
                        borderRadius: BorderRadius.circular(4),
                        border: Border.all(color: AppColors.border),
                      ),
                      child: Text(
                        fin.receiptNumber,
                        style: const TextStyle(
                          fontSize: 11,
                          fontFamily: 'monospace',
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                  DataCell(
                    Text(
                      DateFormatter.formatShortDate(fin.date),
                      style: const TextStyle(fontSize: 12),
                    ),
                  ),
                  DataCell(
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(
                          fin.category,
                          style: const TextStyle(
                            fontWeight: FontWeight.w600,
                            fontSize: 13,
                          ),
                        ),
                        Text(
                          fin.description,
                          style: const TextStyle(
                            fontSize: 11,
                            color: AppColors.textMuted,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ],
                    ),
                  ),
                  DataCell(StatusBadge.finance(isIncome)),
                  DataCell(
                    Text(
                      '${isIncome ? "+" : "-"} ${CurrencyFormatter.formatRupiah(fin.amount)}',
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 13,
                        color: isIncome ? AppColors.success : AppColors.danger,
                      ),
                    ),
                  ),
                  DataCell(
                    Text(fin.recordedBy, style: const TextStyle(fontSize: 12)),
                  ),
                  DataCell(
                    IconButton(
                      icon: const Icon(
                        Icons.delete_outline,
                        size: 18,
                        color: AppColors.danger,
                      ),
                      tooltip: 'Hapus Transaksi',
                      splashRadius: 16,
                      onPressed: () => _deleteTransaction(fin),
                    ),
                  ),
                ],
              );
            }).toList(),
          ),
        ],
      ),
    );
  }
}
