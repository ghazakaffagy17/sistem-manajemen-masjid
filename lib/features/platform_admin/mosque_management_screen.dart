import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/widgets/confirmation_dialog.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/data_table_wrapper.dart';
import '../../core/widgets/notification_toast.dart';
import '../../core/widgets/search_filter_bar.dart';
import '../../core/widgets/status_badge.dart';
import '../../models/mosque_model.dart';
import '../../services/app_state.dart';
import 'mosque_detail_dialog.dart';
import 'mosque_form_dialog.dart';

/// Halaman Manajemen Data Masjid untuk Admin Platform
class MosqueManagementScreen extends StatefulWidget {
  final AppState appState;

  const MosqueManagementScreen({super.key, required this.appState});

  @override
  State<MosqueManagementScreen> createState() => _MosqueManagementScreenState();
}

class _MosqueManagementScreenState extends State<MosqueManagementScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  String _selectedTypeFilter = 'Semua Tipe';

  final List<String> _typeFilterOptions = [
    'Semua Tipe',
    'Masjid Umum',
    'Masjid Kampus',
    'Masjid Pesantren',
  ];

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  List<MosqueModel> get _filteredMosques {
    return widget.appState.mosques.where((m) {
      final matchesSearch =
          m.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          m.city.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          m.takmirLeader.toLowerCase().contains(_searchQuery.toLowerCase());

      final matchesType =
          _selectedTypeFilter == 'Semua Tipe' || m.type == _selectedTypeFilter;

      return matchesSearch && matchesType;
    }).toList();
  }

  void _openAddDialog() async {
    final result = await MosqueFormDialog.show(context);
    if (result != null && mounted) {
      await widget.appState.addMosque(result);
      if (mounted) {
        NotificationToast.showSuccess(
          context,
          'Masjid "${result.name}" berhasil didaftarkan ke sistem.',
        );
      }
    }
  }

  void _openEditDialog(MosqueModel mosque) async {
    final result = await MosqueFormDialog.show(context, mosque: mosque);
    if (result != null && mounted) {
      await widget.appState.updateMosque(result);
      if (mounted) {
        NotificationToast.showSuccess(
          context,
          'Data masjid "${result.name}" berhasil diperbarui.',
        );
      }
    }
  }

  void _deleteMosque(MosqueModel mosque) async {
    final confirm = await ConfirmationDialog.show(
      context,
      title: 'Hapus Data Masjid',
      message:
          'Apakah Anda yakin ingin menghapus "${mosque.name}"? Seluruh konfigurasi modul, agenda, dan transaksi dummy terkait akan dihapus.',
      confirmLabel: 'Hapus Masjid',
      isDestructive: true,
    );

    if (confirm && mounted) {
      await widget.appState.deleteMosque(mosque.id);
      if (mounted) {
        NotificationToast.showWarning(
          context,
          'Masjid "${mosque.name}" telah dihapus.',
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _filteredMosques;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header info
          const Text(
            'Master Data Entitas Masjid',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 4),
          const Text(
            'Kelola seluruh data masjid yang terdaftar dalam platform multi-masjid secara terpusat.',
            style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
          ),
          const SizedBox(height: 20),

          // Search, Filter, dan Tombol Tambah
          CustomCard(
            padding: const EdgeInsets.all(16),
            child: SearchFilterBar(
              searchHint: 'Cari berdasarkan nama, kota, atau takmir...',
              searchController: _searchController,
              onSearchChanged: (val) => setState(() => _searchQuery = val),
              filterValue: _selectedTypeFilter,
              filterOptions: _typeFilterOptions,
              onFilterChanged: (val) {
                if (val != null) setState(() => _selectedTypeFilter = val);
              },
              actionLabel: 'Tambah Masjid',
              actionIcon: Icons.add_business,
              onActionPressed: _openAddDialog,
            ),
          ),

          const SizedBox(height: 20),

          // Tabel Data Masjid
          DataTableWrapper(
            isLoading: widget.appState.isLoading,
            emptyMessage:
                'Tidak ada data masjid yang sesuai dengan kriteria pencarian.',
            totalCount: filtered.length,
            columns: const [
              DataColumn(label: Text('NAMA MASJID')),
              DataColumn(label: Text('TIPE')),
              DataColumn(label: Text('KOTA / PROVINSI')),
              DataColumn(label: Text('KETUA TAKMIR')),
              DataColumn(label: Text('MODUL AKTIF')),
              DataColumn(label: Text('STATUS')),
              DataColumn(label: Text('AKSI')),
            ],
            rows: filtered.map((m) {
              final activeModsCount = widget.appState
                  .getActiveModulesForMosque(m.id)
                  .length;

              return DataRow(
                cells: [
                  DataCell(
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        CircleAvatar(
                          radius: 14,
                          backgroundColor: AppColors.primaryContainer,
                          child: const Icon(
                            Icons.mosque,
                            color: AppColors.primary,
                            size: 14,
                          ),
                        ),
                        const SizedBox(width: 10),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Text(
                              m.name,
                              style: const TextStyle(
                                fontWeight: FontWeight.w600,
                                fontSize: 13,
                              ),
                            ),
                            Text(
                              m.phone.isNotEmpty ? m.phone : m.email,
                              style: const TextStyle(
                                fontSize: 11,
                                color: AppColors.textMuted,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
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
                        m.type,
                        style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ),
                  ),
                  DataCell(
                    Text(
                      '${m.city}, ${m.province}',
                      style: const TextStyle(fontSize: 12),
                    ),
                  ),
                  DataCell(
                    Text(
                      m.takmirLeader.isNotEmpty ? m.takmirLeader : '-',
                      style: const TextStyle(fontSize: 12),
                    ),
                  ),
                  DataCell(
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          Icons.widgets_outlined,
                          size: 14,
                          color: AppColors.primary,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          '$activeModsCount Modul',
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: AppColors.primary,
                          ),
                        ),
                      ],
                    ),
                  ),
                  DataCell(StatusBadge.active(m.isActive)),
                  DataCell(
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        IconButton(
                          icon: const Icon(
                            Icons.visibility_outlined,
                            size: 18,
                            color: AppColors.info,
                          ),
                          tooltip: 'Lihat Detail',
                          splashRadius: 16,
                          onPressed: () => MosqueDetailDialog.show(
                            context,
                            m,
                            widget.appState,
                          ),
                        ),
                        IconButton(
                          icon: const Icon(
                            Icons.edit_outlined,
                            size: 18,
                            color: AppColors.warning,
                          ),
                          tooltip: 'Edit Data',
                          splashRadius: 16,
                          onPressed: () => _openEditDialog(m),
                        ),
                        IconButton(
                          icon: const Icon(
                            Icons.delete_outline,
                            size: 18,
                            color: AppColors.danger,
                          ),
                          tooltip: 'Hapus Masjid',
                          splashRadius: 16,
                          onPressed: () => _deleteMosque(m),
                        ),
                      ],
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
