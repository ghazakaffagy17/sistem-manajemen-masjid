import 'package:flutter/material.dart';
import '../constants/app_colors.dart';
import 'empty_state_view.dart';

/// Pembungkus tabel data dengan scroll horizontal, border bersih, dan empty state
class DataTableWrapper extends StatelessWidget {
  final List<DataColumn> columns;
  final List<DataRow> rows;
  final bool isLoading;
  final String emptyMessage;
  final int totalCount;
  final int currentPage;
  final int pageSize;
  final ValueChanged<int>? onPageChanged;

  const DataTableWrapper({
    super.key,
    required this.columns,
    required this.rows,
    this.isLoading = false,
    this.emptyMessage = 'Tidak ada data yang tersedia.',
    this.totalCount = 0,
    this.currentPage = 1,
    this.pageSize = 10,
    this.onPageChanged,
  });

  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return Container(
        height: 240,
        alignment: Alignment.center,
        child: const Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            CircularProgressIndicator(color: AppColors.primary),
            SizedBox(height: 12),
            Text(
              'Memuat data...',
              style: TextStyle(color: AppColors.textSecondary, fontSize: 13),
            ),
          ],
        ),
      );
    }

    if (rows.isEmpty) {
      return EmptyStateView(message: emptyMessage);
    }

    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Scrollbar(
            thumbVisibility: true,
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: ConstrainedBox(
                constraints: const BoxConstraints(minWidth: 700),
                child: DataTable(
                  headingRowColor: WidgetStateProperty.all(
                    AppColors.surfaceMuted,
                  ),
                  dataRowMinHeight: 48,
                  dataRowMaxHeight: 56,
                  columnSpacing: 20,
                  horizontalMargin: 16,
                  columns: columns,
                  rows: rows,
                ),
              ),
            ),
          ),
          const Divider(height: 1, color: AppColors.border),
          // Pagination / Info bar
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'Menampilkan ${rows.length} dari $totalCount data',
                  style: const TextStyle(
                    fontSize: 12,
                    color: AppColors.textSecondary,
                  ),
                ),
                if (totalCount > pageSize)
                  Row(
                    children: [
                      IconButton(
                        icon: const Icon(Icons.chevron_left, size: 20),
                        onPressed: currentPage > 1
                            ? () => onPageChanged?.call(currentPage - 1)
                            : null,
                        tooltip: 'Halaman Sebelumnya',
                        splashRadius: 18,
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.primaryContainer,
                          borderRadius: BorderRadius.circular(4),
                        ),
                        child: Text(
                          '$currentPage',
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: AppColors.primary,
                          ),
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.chevron_right, size: 20),
                        onPressed: (currentPage * pageSize) < totalCount
                            ? () => onPageChanged?.call(currentPage + 1)
                            : null,
                        tooltip: 'Halaman Berikutnya',
                        splashRadius: 18,
                      ),
                    ],
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
