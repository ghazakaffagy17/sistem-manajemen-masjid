import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/widgets/confirmation_dialog.dart';
import '../../core/widgets/notification_toast.dart';
import '../../core/widgets/status_badge.dart';
import '../../models/system_module_model.dart';
import '../../services/app_state.dart';

/// Halaman Konfigurasi Modul untuk Admin Masjid
class MosqueModuleConfigScreen extends StatelessWidget {
  final AppState appState;

  const MosqueModuleConfigScreen({super.key, required this.appState});

  void _toggleModule(
    BuildContext context,
    SystemModuleModel mod,
    bool currentStatus,
  ) async {
    final newStatus = !currentStatus;
    final mosque = appState.selectedMosque;

    if (!newStatus) {
      final confirm = await ConfirmationDialog.show(
        context,
        title: 'Nonaktifkan Modul',
        message:
            'Apakah Anda yakin ingin menonaktifkan modul "${mod.name}" untuk ${mosque.name}?',
        confirmLabel: 'Nonaktifkan',
        isDestructive: true,
      );
      if (!confirm) return;
    }

    await appState.toggleModule(mosque.id, mod.id, newStatus);

    if (context.mounted) {
      NotificationToast.showSuccess(
        context,
        'Modul "${mod.name}" berhasil ${newStatus ? "diaktifkan" : "dinonaktifkan"}.',
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final mosque = appState.selectedMosque;
    final modules = appState.systemModules;
    final activeModules = appState.getActiveModulesForMosque(mosque.id);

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
                    'Kustomisasi Modul Mandiri (${mosque.name})',
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Aktifkan modul sesuai kebutuhan takmir tanpa kewajiban paket atau batasan tier berlangganan.',
                    style: TextStyle(
                      fontSize: 13,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 14,
                  vertical: 8,
                ),
                decoration: BoxDecoration(
                  color: AppColors.primaryContainer,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  '${activeModules.length} dari ${modules.length} Modul Aktif',
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.bold,
                    color: AppColors.primary,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),

          // Banner Penjelasan Arsitektur Bebas Tier
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.primaryContainer,
              borderRadius: BorderRadius.circular(10),
              border: Border.all(
                color: AppColors.primary.withValues(alpha: 0.2),
              ),
            ),
            child: const Row(
              children: [
                Icon(
                  Icons.verified_outlined,
                  color: AppColors.primary,
                  size: 24,
                ),
                SizedBox(width: 14),
                Expanded(
                  child: Text(
                    'Prinsip Arsitektur Modular: Setiap masjid berdaulat mengaktifkan fitur apa pun yang relevan (Keuangan, Agenda, Zakat, TPQ, Inventaris, atau Perpustakaan) secara gratis dan independen.',
                    style: TextStyle(
                      fontSize: 12,
                      color: AppColors.primary,
                      height: 1.3,
                    ),
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Daftar Modul
          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: modules.length,
            separatorBuilder: (context, index) => const SizedBox(height: 12),
            itemBuilder: (context, index) {
              final mod = modules[index];
              final isEnabled = appState.isModuleActive(mosque.id, mod.id);

              return Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(
                    color: isEnabled
                        ? AppColors.accent.withValues(alpha: 0.6)
                        : AppColors.border,
                    width: isEnabled ? 1.5 : 1.0,
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.02),
                      blurRadius: 4,
                      offset: const Offset(0, 2),
                    ),
                  ],
                ),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: isEnabled
                            ? AppColors.primaryContainer
                            : AppColors.surfaceMuted,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Icon(
                        mod.icon,
                        color: isEnabled
                            ? AppColors.primary
                            : AppColors.textMuted,
                        size: 26,
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Text(
                                mod.name,
                                style: const TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.bold,
                                  color: AppColors.textPrimary,
                                ),
                              ),
                              const SizedBox(width: 8),
                              StatusBadge.active(isEnabled),
                            ],
                          ),
                          const SizedBox(height: 4),
                          Text(
                            mod.description,
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppColors.textSecondary,
                            ),
                          ),
                          const SizedBox(height: 8),
                          const Text(
                            'Fitur yang Tersedia Saat Modul Diaktifkan:',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Wrap(
                            spacing: 6,
                            runSpacing: 4,
                            children: mod.featuresIncluded.map((feat) {
                              return Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8,
                                  vertical: 3,
                                ),
                                decoration: BoxDecoration(
                                  color: isEnabled
                                      ? AppColors.accentLight
                                      : AppColors.surfaceMuted,
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: Text(
                                  '✓ $feat',
                                  style: TextStyle(
                                    fontSize: 11,
                                    color: isEnabled
                                        ? AppColors.accentDark
                                        : AppColors.textSecondary,
                                    fontWeight: isEnabled
                                        ? FontWeight.w500
                                        : FontWeight.normal,
                                  ),
                                ),
                              );
                            }).toList(),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 16),
                    ElevatedButton(
                      onPressed: () => _toggleModule(context, mod, isEnabled),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: isEnabled
                            ? AppColors.surfaceMuted
                            : AppColors.primary,
                        foregroundColor: isEnabled
                            ? AppColors.danger
                            : Colors.white,
                        elevation: 0,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 10,
                        ),
                      ),
                      child: Text(isEnabled ? 'Nonaktifkan' : 'Aktifkan Modul'),
                    ),
                  ],
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}
