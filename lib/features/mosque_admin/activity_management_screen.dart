import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/utils/date_formatter.dart';
import '../../core/widgets/confirmation_dialog.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/data_table_wrapper.dart';
import '../../core/widgets/notification_toast.dart';
import '../../core/widgets/search_filter_bar.dart';
import '../../core/widgets/status_badge.dart';
import '../../models/activity_model.dart';
import '../../services/app_state.dart';
import 'activity_form_dialog.dart';

/// Halaman Manajemen Kegiatan & Agenda Dakwah (Admin Masjid)
class ActivityManagementScreen extends StatefulWidget {
  final AppState appState;

  const ActivityManagementScreen({super.key, required this.appState});

  @override
  State<ActivityManagementScreen> createState() =>
      _ActivityManagementScreenState();
}

class _ActivityManagementScreenState extends State<ActivityManagementScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  String _selectedCategoryFilter = 'Semua Kategori';

  final List<String> _categoryOptions = [
    'Semua Kategori',
    'Kajian Rutin',
    'Tabligh Akbar',
    'Peringatan Hari Besar',
    'Bakti Sosial',
    'Remaja Masjid',
  ];

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  List<ActivityModel> get _filteredActivities {
    return widget.appState.selectedMosqueActivities.where((a) {
      final matchesSearch =
          a.title.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          a.speaker.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          a.location.toLowerCase().contains(_searchQuery.toLowerCase());

      final matchesCat =
          _selectedCategoryFilter == 'Semua Kategori' ||
          a.category == _selectedCategoryFilter;

      return matchesSearch && matchesCat;
    }).toList();
  }

  void _openAddDialog() async {
    final result = await ActivityFormDialog.show(
      context,
      mosqueId: widget.appState.selectedMosqueId,
    );
    if (result != null && mounted) {
      await widget.appState.addActivity(result);
      if (mounted) {
        NotificationToast.showSuccess(
          context,
          'Kegiatan "${result.title}" berhasil dijadwalkan.',
        );
      }
    }
  }

  void _openEditDialog(ActivityModel activity) async {
    final result = await ActivityFormDialog.show(
      context,
      activity: activity,
      mosqueId: widget.appState.selectedMosqueId,
    );
    if (result != null && mounted) {
      await widget.appState.updateActivity(result);
      if (mounted) {
        NotificationToast.showSuccess(
          context,
          'Kegiatan "${result.title}" berhasil diperbarui.',
        );
      }
    }
  }

  void _deleteActivity(ActivityModel activity) async {
    final confirm = await ConfirmationDialog.show(
      context,
      title: 'Hapus Kegiatan',
      message: 'Apakah Anda yakin ingin menghapus agenda "${activity.title}"?',
      confirmLabel: 'Hapus Kegiatan',
      isDestructive: true,
    );

    if (confirm && mounted) {
      await widget.appState.deleteActivity(activity.id);
      if (mounted) {
        NotificationToast.showWarning(
          context,
          'Kegiatan "${activity.title}" telah dihapus.',
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final mosque = widget.appState.selectedMosque;
    final filtered = _filteredActivities;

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
                    'Manajemen Kegiatan & Ibadah (${mosque.name})',
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Jadwalkan kajian rutin, tabligh akbar, pelatihan remaja, serta publikasi ke portal jemaah.',
                    style: TextStyle(
                      fontSize: 13,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
              ElevatedButton.icon(
                onPressed: _openAddDialog,
                icon: const Icon(Icons.add, size: 18),
                label: const Text('Tambah Kegiatan'),
              ),
            ],
          ),
          const SizedBox(height: 20),

          // Search & Filter
          CustomCard(
            padding: const EdgeInsets.all(16),
            child: SearchFilterBar(
              searchHint:
                  'Cari kegiatan berdasarkan nama, penceramah, atau lokasi...',
              searchController: _searchController,
              onSearchChanged: (val) => setState(() => _searchQuery = val),
              filterValue: _selectedCategoryFilter,
              filterOptions: _categoryOptions,
              onFilterChanged: (val) {
                if (val != null) setState(() => _selectedCategoryFilter = val);
              },
            ),
          ),

          const SizedBox(height: 20),

          // Tabel Kegiatan
          DataTableWrapper(
            isLoading: widget.appState.isLoading,
            emptyMessage:
                'Belum ada agenda kegiatan yang sesuai untuk masjid ini.',
            totalCount: filtered.length,
            columns: const [
              DataColumn(label: Text('TANGGAL & WAKTU')),
              DataColumn(label: Text('KEGIATAN & KATEGORI')),
              DataColumn(label: Text('PENCERAMAH / NARASUMBER')),
              DataColumn(label: Text('LOKASI')),
              DataColumn(label: Text('STATUS')),
              DataColumn(label: Text('PUBLIKASI')),
              DataColumn(label: Text('AKSI')),
            ],
            rows: filtered.map((act) {
              return DataRow(
                cells: [
                  DataCell(
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(
                          DateFormatter.formatShortDate(act.date),
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 13,
                          ),
                        ),
                        Text(
                          act.time,
                          style: const TextStyle(
                            fontSize: 11,
                            color: AppColors.textMuted,
                          ),
                        ),
                      ],
                    ),
                  ),
                  DataCell(
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(
                          act.title,
                          style: const TextStyle(
                            fontWeight: FontWeight.w600,
                            fontSize: 13,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                        Text(
                          act.category,
                          style: const TextStyle(
                            fontSize: 11,
                            color: AppColors.primary,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  ),
                  DataCell(
                    Text(act.speaker, style: const TextStyle(fontSize: 12)),
                  ),
                  DataCell(
                    Text(act.location, style: const TextStyle(fontSize: 12)),
                  ),
                  DataCell(_buildStatusPill(act.status)),
                  DataCell(
                    act.isPublic
                        ? const StatusBadge(
                            label: 'Publik',
                            type: BadgeType.info,
                            isDense: true,
                          )
                        : const StatusBadge(
                            label: 'Internal',
                            type: BadgeType.neutral,
                            isDense: true,
                          ),
                  ),
                  DataCell(
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        IconButton(
                          icon: const Icon(
                            Icons.edit_outlined,
                            size: 18,
                            color: AppColors.warning,
                          ),
                          tooltip: 'Edit Kegiatan',
                          splashRadius: 16,
                          onPressed: () => _openEditDialog(act),
                        ),
                        IconButton(
                          icon: const Icon(
                            Icons.delete_outline,
                            size: 18,
                            color: AppColors.danger,
                          ),
                          tooltip: 'Hapus Kegiatan',
                          splashRadius: 16,
                          onPressed: () => _deleteActivity(act),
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

  Widget _buildStatusPill(ActivityStatus status) {
    switch (status) {
      case ActivityStatus.terencana:
        return const StatusBadge(
          label: 'Terencana',
          type: BadgeType.info,
          isDense: true,
        );
      case ActivityStatus.berlangsung:
        return const StatusBadge(
          label: 'Berlangsung',
          type: BadgeType.warning,
          isDense: true,
        );
      case ActivityStatus.selesai:
        return const StatusBadge(
          label: 'Selesai',
          type: BadgeType.success,
          isDense: true,
        );
      case ActivityStatus.dibatalkan:
        return const StatusBadge(
          label: 'Dibatalkan',
          type: BadgeType.danger,
          isDense: true,
        );
    }
  }
}
