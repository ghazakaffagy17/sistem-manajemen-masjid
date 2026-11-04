import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/widgets/confirmation_dialog.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/notification_toast.dart';
import '../../core/widgets/status_badge.dart';
import '../../models/system_module_model.dart';
import '../../services/app_state.dart';

/// Halaman Konfigurasi Modul per Masjid (Admin Platform)
class PlatformModuleConfigScreen extends StatefulWidget {
  final AppState appState;

  const PlatformModuleConfigScreen({super.key, required this.appState});

  @override
  State<PlatformModuleConfigScreen> createState() =>
      _PlatformModuleConfigScreenState();
}

class _PlatformModuleConfigScreenState
    extends State<PlatformModuleConfigScreen> {
  late String _targetMosqueId;

  @override
  void initState() {
    super.initState();
    _targetMosqueId = widget.appState.selectedMosqueId;
  }

  void _toggleModule(SystemModuleModel mod, bool currentState) async {
    final newState = !currentState;
    final mosque = widget.appState.mosques.firstWhere(
      (m) => m.id == _targetMosqueId,
    );

    // Konfirmasi jika menonaktifkan modul
    if (!newState) {
      final confirm = await ConfirmationDialog.show(
        context,
        title: 'Nonaktifkan Modul',
        message:
            'Apakah Anda yakin ingin menonaktifkan modul "${mod.name}" untuk "${mosque.name}"? Pengurus masjid tidak akan dapat mengakses fitur terkait selama dinonaktifkan.',
        confirmLabel: 'Nonaktifkan',
        isDestructive: true,
      );
      if (!confirm) return;
    }

    await widget.appState.toggleModule(_targetMosqueId, mod.id, newState);

    if (mounted) {
      NotificationToast.showSuccess(
        context,
        'Modul "${mod.name}" untuk "${mosque.name}" kini ${newState ? "AKTIF" : "NONAKTIF"}.',
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final mosques = widget.appState.mosques;
    final modules = widget.appState.systemModules;
    final activeModules = widget.appState.getActiveModulesForMosque(
      _targetMosqueId,
    );

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Konfigurasi Modul per Masjid',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 4),
          const Text(
            'Aktifkan atau nonaktifkan modul secara granular sesuai kebutuhan operasional masing-masing masjid.',
            style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
          ),
          const SizedBox(height: 20),

          // Selector Masjid Target
          CustomCard(
            padding: const EdgeInsets.all(18),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(10),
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
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'PILIH MASJID YANG DIKONFIGURASI',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                          color: AppColors.textMuted,
                        ),
                      ),
                      const SizedBox(height: 4),
                      DropdownButtonHideUnderline(
                        child: DropdownButton<String>(
                          value: _targetMosqueId,
                          isDense: true,
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            color: AppColors.textPrimary,
                          ),
                          items: mosques.map((m) {
                            return DropdownMenuItem<String>(
                              value: m.id,
                              child: Text('${m.name} (${m.type}) - ${m.city}'),
                            );
                          }).toList(),
                          onChanged: (newId) {
                            if (newId != null) {
                              setState(() => _targetMosqueId = newId);
                              widget.appState.setSelectedMosque(newId);
                            }
                          },
                        ),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 14,
                    vertical: 8,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.surfaceMuted,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: Row(
                    children: [
                      const Icon(
                        Icons.tune,
                        size: 16,
                        color: AppColors.primary,
                      ),
                      const SizedBox(width: 6),
                      Text(
                        '${activeModules.length} dari ${modules.length} Modul Aktif',
                        style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: AppColors.primary,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Daftar Modul & Sakelar Aktivasi
          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: modules.length,
            separatorBuilder: (context, index) => const SizedBox(height: 12),
            itemBuilder: (context, index) {
              final mod = modules[index];
              final isEnabled = widget.appState.isModuleActive(
                _targetMosqueId,
                mod.id,
              );

              return Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(
                    color: isEnabled
                        ? AppColors.accent.withValues(alpha: 0.5)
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
                              if (mod.isSystemCore) ...[
                                const SizedBox(width: 6),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 6,
                                    vertical: 2,
                                  ),
                                  decoration: BoxDecoration(
                                    color: AppColors.primaryContainer,
                                    borderRadius: BorderRadius.circular(4),
                                  ),
                                  child: const Text(
                                    'Disarankan Selalu Aktif',
                                    style: TextStyle(
                                      fontSize: 10,
                                      color: AppColors.primary,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                              ],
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
                          const SizedBox(height: 6),
                          Wrap(
                            spacing: 6,
                            runSpacing: 4,
                            children: mod.featuresIncluded.map((feat) {
                              return Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 6,
                                  vertical: 2,
                                ),
                                decoration: BoxDecoration(
                                  color: AppColors.surfaceMuted,
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: Text(
                                  '• $feat',
                                  style: const TextStyle(
                                    fontSize: 10,
                                    color: AppColors.textSecondary,
                                  ),
                                ),
                              );
                            }).toList(),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 16),
                    Switch(
                      value: isEnabled,
                      activeThumbColor: AppColors.primary,
                      onChanged: (val) => _toggleModule(mod, isEnabled),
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
