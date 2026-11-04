import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/utils/date_formatter.dart';
import '../../core/widgets/status_badge.dart';
import '../../models/mosque_model.dart';
import '../../models/user_model.dart';
import '../../services/app_state.dart';

/// Dialog Detail Informasi Masjid
class MosqueDetailDialog extends StatelessWidget {
  final MosqueModel mosque;
  final AppState appState;

  const MosqueDetailDialog({
    super.key,
    required this.mosque,
    required this.appState,
  });

  static void show(
    BuildContext context,
    MosqueModel mosque,
    AppState appState,
  ) {
    showDialog(
      context: context,
      builder: (context) =>
          MosqueDetailDialog(mosque: mosque, appState: appState),
    );
  }

  @override
  Widget build(BuildContext context) {
    final activeModules = appState.getActiveModulesForMosque(mosque.id);

    return AlertDialog(
      titlePadding: const EdgeInsets.fromLTRB(24, 20, 24, 12),
      contentPadding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
      actionsPadding: const EdgeInsets.fromLTRB(24, 16, 24, 20),
      title: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppColors.primaryContainer,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Icon(
                  Icons.mosque,
                  color: AppColors.primary,
                  size: 24,
                ),
              ),
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    mosque.name,
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  Text(
                    mosque.type,
                    style: const TextStyle(
                      fontSize: 12,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ],
          ),
          StatusBadge.active(mosque.isActive),
        ],
      ),
      content: SizedBox(
        width: 600,
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Divider(color: AppColors.border),
              const SizedBox(height: 8),

              // Deskripsi
              Text(
                mosque.description,
                style: const TextStyle(
                  fontSize: 13,
                  color: AppColors.textSecondary,
                  height: 1.4,
                ),
              ),
              const SizedBox(height: 16),

              // Detail Informasi dalam Grid
              _buildSectionTitle('Informasi Legal & Lokasi'),
              const SizedBox(height: 8),
              _buildInfoRow('Alamat Lengkap', mosque.address),
              _buildInfoRow(
                'Kota / Provinsi',
                '${mosque.city}, ${mosque.province} (${mosque.postalCode})',
              ),
              _buildInfoRow('Tahun Berdiri', '${mosque.foundedYear}'),
              _buildInfoRow('Ketua Takmir', mosque.takmirLeader),
              _buildInfoRow(
                'Kontak & Email',
                '${mosque.phone} | ${mosque.email}',
              ),
              _buildInfoRow(
                'Rekening Infaq',
                '${mosque.bankName} - ${mosque.bankAccount}',
              ),
              _buildInfoRow(
                'Terdaftar Sejak',
                DateFormatter.formatFullDate(mosque.createdAt),
              ),

              const SizedBox(height: 16),
              _buildSectionTitle(
                'Modul Sistem yang Aktif (${activeModules.length})',
              ),
              const SizedBox(height: 8),

              if (activeModules.isEmpty)
                const Text(
                  'Belum ada modul yang diaktifkan untuk masjid ini.',
                  style: TextStyle(color: AppColors.textMuted, fontSize: 13),
                )
              else
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: activeModules.map((mod) {
                    return Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 6,
                      ),
                      decoration: BoxDecoration(
                        color: AppColors.surfaceMuted,
                        borderRadius: BorderRadius.circular(6),
                        border: Border.all(color: AppColors.border),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(mod.icon, size: 16, color: AppColors.primary),
                          const SizedBox(width: 6),
                          Text(
                            mod.name,
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ],
                      ),
                    );
                  }).toList(),
                ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Tutup'),
        ),
        ElevatedButton.icon(
          onPressed: () {
            Navigator.of(context).pop();
            appState.setSelectedMosque(mosque.id);
            appState.setRole(UserRole.adminMasjid);
          },
          icon: const Icon(Icons.dashboard_outlined, size: 16),
          label: const Text('Buka Dashboard Masjid'),
        ),
      ],
    );
  }

  Widget _buildSectionTitle(String title) {
    return Text(
      title,
      style: const TextStyle(
        fontSize: 13,
        fontWeight: FontWeight.bold,
        color: AppColors.textPrimary,
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 6.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 140,
            child: Text(
              label,
              style: const TextStyle(color: AppColors.textMuted, fontSize: 12),
            ),
          ),
          Expanded(
            child: Text(
              value.isNotEmpty ? value : '-',
              style: const TextStyle(
                color: AppColors.textPrimary,
                fontSize: 12,
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
