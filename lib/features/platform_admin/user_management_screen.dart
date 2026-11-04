import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/utils/date_formatter.dart';
import '../../core/widgets/confirmation_dialog.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/data_table_wrapper.dart';
import '../../core/widgets/notification_toast.dart';
import '../../core/widgets/search_filter_bar.dart';
import '../../core/widgets/status_badge.dart';
import '../../models/user_model.dart';
import '../../services/app_state.dart';
import 'user_form_dialog.dart';

/// Halaman Pengelolaan Pengguna Sistem (Admin Platform)
class UserManagementScreen extends StatefulWidget {
  final AppState appState;

  const UserManagementScreen({super.key, required this.appState});

  @override
  State<UserManagementScreen> createState() => _UserManagementScreenState();
}

class _UserManagementScreenState extends State<UserManagementScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  String _selectedRoleFilter = 'Semua Peran';

  final List<String> _roleOptions = [
    'Semua Peran',
    'Admin Platform',
    'Admin Masjid',
    'Jemaah Terdaftar',
  ];

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  List<UserModel> get _filteredUsers {
    return widget.appState.users.where((u) {
      final matchesSearch =
          u.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          u.email.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          (u.mosqueName ?? '').toLowerCase().contains(
            _searchQuery.toLowerCase(),
          );

      bool matchesRole = true;
      if (_selectedRoleFilter == 'Admin Platform') {
        matchesRole = u.role == UserRole.adminPlatform;
      } else if (_selectedRoleFilter == 'Admin Masjid') {
        matchesRole = u.role == UserRole.adminMasjid;
      } else if (_selectedRoleFilter == 'Jemaah Terdaftar') {
        matchesRole = u.role == UserRole.jemaah;
      }

      return matchesSearch && matchesRole;
    }).toList();
  }

  void _openAddUser() async {
    final result = await UserFormDialog.show(
      context,
      mosques: widget.appState.mosques,
    );
    if (result != null && mounted) {
      await widget.appState.addUser(result);
      if (mounted) {
        NotificationToast.showSuccess(
          context,
          'Pengguna "${result.name}" berhasil ditambahkan.',
        );
      }
    }
  }

  void _openEditUser(UserModel user) async {
    final result = await UserFormDialog.show(
      context,
      user: user,
      mosques: widget.appState.mosques,
    );
    if (result != null && mounted) {
      await widget.appState.updateUser(result);
      if (mounted) {
        NotificationToast.showSuccess(
          context,
          'Data pengguna "${result.name}" berhasil diperbarui.',
        );
      }
    }
  }

  void _deleteUser(UserModel user) async {
    if (user.id == widget.appState.currentUser.id) {
      NotificationToast.showError(
        context,
        'Tidak dapat menghapus akun yang sedang aktif digunakan saat ini.',
      );
      return;
    }

    final confirm = await ConfirmationDialog.show(
      context,
      title: 'Hapus Pengguna',
      message:
          'Apakah Anda yakin ingin menghapus akun "${user.name}" (${user.email})?',
      confirmLabel: 'Hapus Akun',
      isDestructive: true,
    );

    if (confirm && mounted) {
      await widget.appState.deleteUser(user.id);
      if (mounted) {
        NotificationToast.showWarning(
          context,
          'Pengguna "${user.name}" telah dihapus.',
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _filteredUsers;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Manajemen Akun & Hak Akses Pengguna',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 4),
          const Text(
            'Kelola akun administrator platform, pengurus takmir masjid, dan hak akses pengguna.',
            style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
          ),
          const SizedBox(height: 20),

          // Search & Filter Card
          CustomCard(
            padding: const EdgeInsets.all(16),
            child: SearchFilterBar(
              searchHint:
                  'Cari pengguna berdasarkan nama, email, atau masjid...',
              searchController: _searchController,
              onSearchChanged: (val) => setState(() => _searchQuery = val),
              filterValue: _selectedRoleFilter,
              filterOptions: _roleOptions,
              onFilterChanged: (val) {
                if (val != null) setState(() => _selectedRoleFilter = val);
              },
              actionLabel: 'Tambah Pengguna',
              actionIcon: Icons.person_add,
              onActionPressed: _openAddUser,
            ),
          ),

          const SizedBox(height: 20),

          // Tabel Pengguna
          DataTableWrapper(
            isLoading: widget.appState.isLoading,
            emptyMessage: 'Tidak ada data pengguna yang cocok dengan kriteria.',
            totalCount: filtered.length,
            columns: const [
              DataColumn(label: Text('NAMA & EMAIL')),
              DataColumn(label: Text('PERAN')),
              DataColumn(label: Text('MASJID DITUGASKAN')),
              DataColumn(label: Text('KONTAK')),
              DataColumn(label: Text('LOGIN TERAKHIR')),
              DataColumn(label: Text('STATUS')),
              DataColumn(label: Text('AKSI')),
            ],
            rows: filtered.map((u) {
              return DataRow(
                cells: [
                  DataCell(
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        CircleAvatar(
                          radius: 14,
                          backgroundColor: u.role == UserRole.adminPlatform
                              ? AppColors.primary
                              : AppColors.accent,
                          child: Text(
                            u.name.isNotEmpty ? u.name[0].toUpperCase() : 'U',
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Text(
                              u.name,
                              style: const TextStyle(
                                fontWeight: FontWeight.w600,
                                fontSize: 13,
                              ),
                            ),
                            Text(
                              u.email,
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
                        color: u.role == UserRole.adminPlatform
                            ? AppColors.primaryContainer
                            : AppColors.surfaceMuted,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        u.role.displayName,
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          color: u.role == UserRole.adminPlatform
                              ? AppColors.primary
                              : AppColors.textSecondary,
                        ),
                      ),
                    ),
                  ),
                  DataCell(
                    Text(
                      u.mosqueName ??
                          (u.role == UserRole.adminPlatform
                              ? 'Pusat (Seluruh Masjid)'
                              : '-'),
                      style: const TextStyle(fontSize: 12),
                    ),
                  ),
                  DataCell(
                    Text(
                      u.phone.isNotEmpty ? u.phone : '-',
                      style: const TextStyle(fontSize: 12),
                    ),
                  ),
                  DataCell(
                    Text(
                      DateFormatter.formatDateTime(u.lastLogin),
                      style: const TextStyle(
                        fontSize: 11,
                        color: AppColors.textSecondary,
                      ),
                    ),
                  ),
                  DataCell(StatusBadge.active(u.isActive)),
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
                          tooltip: 'Edit Pengguna',
                          splashRadius: 16,
                          onPressed: () => _openEditUser(u),
                        ),
                        IconButton(
                          icon: const Icon(
                            Icons.delete_outline,
                            size: 18,
                            color: AppColors.danger,
                          ),
                          tooltip: 'Hapus Pengguna',
                          splashRadius: 16,
                          onPressed: () => _deleteUser(u),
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
