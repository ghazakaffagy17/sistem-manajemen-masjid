import 'package:flutter/material.dart';
import '../../core/constants/api_endpoints.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import '../../core/widgets/confirmation_dialog.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/notification_toast.dart';
import '../../services/app_state.dart';

/// Halaman Pengaturan Platform & Kesiapan Integrasi REST API Express.js
class PlatformSettingsScreen extends StatefulWidget {
  final AppState appState;

  const PlatformSettingsScreen({super.key, required this.appState});

  @override
  State<PlatformSettingsScreen> createState() => _PlatformSettingsScreenState();
}

class _PlatformSettingsScreenState extends State<PlatformSettingsScreen> {
  late TextEditingController _baseUrlController;
  bool _isTestingConnection = false;
  String _connectionStatus = 'Mode Simulasi Data Lokal (In-Memory)';

  @override
  void initState() {
    super.initState();
    _baseUrlController = TextEditingController(text: ApiEndpoints.baseUrl);
  }

  @override
  void dispose() {
    _baseUrlController.dispose();
    super.dispose();
  }

  void _testConnection() async {
    setState(() {
      _isTestingConnection = true;
      _connectionStatus = 'Menghubungkan ke ${_baseUrlController.text}...';
    });

    await Future.delayed(const Duration(seconds: 1));

    setState(() {
      _isTestingConnection = false;
      _connectionStatus =
          'Backend Node.js belum aktif. Frontend tetap berjalan sempurna menggunakan data dummy lokal.';
    });

    if (mounted) {
      NotificationToast.showInfo(
        context,
        'Frontend siap disambungkan ke Express.js ketika server backend dijalankan.',
      );
    }
  }

  void _resetDummyData() async {
    final confirm = await ConfirmationDialog.show(
      context,
      title: 'Reset Data Demonstrasi',
      message:
          'Apakah Anda ingin mengembalikan seluruh data dummy (masjid, kegiatan, modul, transaksi) ke kondisi default awal?',
      confirmLabel: 'Reset Data',
      isDestructive: true,
    );

    if (confirm && mounted) {
      widget.appState.resetToDefault();
      NotificationToast.showSuccess(
        context,
        'Data simulasi berhasil direset ke status awal.',
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Pengaturan Platform & Kesiapan REST API',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 4),
          const Text(
            'Konfigurasi titik integrasi backend Node.js + Express.js dan pemeliharaan data demo.',
            style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
          ),
          const SizedBox(height: 20),

          // Card Informasi Tugas Akhir
          CustomCard(
            title: 'Informasi Proyek Tugas Akhir',
            subtitle: AppConstants.thesisTitle,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildInfoRow('Nama Aplikasi', AppConstants.appName),
                _buildInfoRow('Singkatan', AppConstants.appShortName),
                _buildInfoRow('Versi Frontend', AppConstants.appVersion),
                _buildInfoRow(
                  'Stack Frontend',
                  'Flutter Web (Dart 3.9.2, Material 3)',
                ),
                _buildInfoRow(
                  'Rencana Stack Backend',
                  'Node.js + Express.js + MySQL',
                ),
                _buildInfoRow(
                  'Metodologi Riset',
                  'Agile Scrum (Sprint Iterative)',
                ),
                const SizedBox(height: 8),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppColors.primaryContainer,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(
                      color: AppColors.primary.withValues(alpha: 0.2),
                    ),
                  ),
                  child: const Row(
                    children: [
                      Icon(
                        Icons.info_outline,
                        color: AppColors.primary,
                        size: 20,
                      ),
                      SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          AppConstants.simulationDisclaimer,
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
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Card Konfigurasi REST API
          CustomCard(
            title: 'Konfigurasi Titik Akhir REST API Backend',
            subtitle:
                'Base URL terpusat untuk komunikasi dengan server Express.js',
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _baseUrlController,
                        decoration: const InputDecoration(
                          labelText: 'Base URL Express.js API',
                          hintText: 'http://localhost:5000/api',
                          prefixIcon: Icon(Icons.link, size: 20),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    ElevatedButton.icon(
                      onPressed: _isTestingConnection ? null : _testConnection,
                      icon: _isTestingConnection
                          ? const SizedBox(
                              width: 16,
                              height: 16,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : const Icon(Icons.sync, size: 18),
                      label: const Text('Uji Koneksi'),
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 14,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    const Icon(
                      Icons.sensors,
                      size: 16,
                      color: AppColors.warning,
                    ),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        'Status: $_connectionStatus',
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                const Text(
                  'Daftar Endpoint Terdefinisi:',
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.bold,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 8),
                _buildEndpointRow(
                  'GET / POST',
                  ApiEndpoints.mosques,
                  'Koleksi data seluruh masjid',
                ),
                _buildEndpointRow(
                  'GET / PUT',
                  '${ApiEndpoints.mosques}/:id/modules',
                  'Status konfigurasi modul masjid',
                ),
                _buildEndpointRow(
                  'GET / POST',
                  '${ApiEndpoints.mosques}/:id/activities',
                  'Manajemen kegiatan dakwah',
                ),
                _buildEndpointRow(
                  'GET / POST',
                  '${ApiEndpoints.mosques}/:id/finances',
                  'Pencatatan kas pemasukan/pengeluaran',
                ),
                _buildEndpointRow(
                  'GET',
                  '${ApiEndpoints.baseUrl}/public/mosques/:id',
                  'Data terbuka untuk portal publik',
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Pemeliharaan Data Demonstrasi
          CustomCard(
            title: 'Pemeliharaan Sesi Demonstrasi',
            subtitle:
                'Kontrol reset data lokal untuk kebutuhan presentasi sidang tugas akhir',
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Kembalikan Data Dummy ke Status Awal',
                      style: TextStyle(
                        fontWeight: FontWeight.w600,
                        fontSize: 13,
                      ),
                    ),
                    SizedBox(height: 2),
                    Text(
                      'Menghapus seluruh perubahan lokal dan memuat ulang 3 masjid default.',
                      style: TextStyle(
                        color: AppColors.textMuted,
                        fontSize: 11,
                      ),
                    ),
                  ],
                ),
                OutlinedButton.icon(
                  onPressed: _resetDummyData,
                  icon: const Icon(
                    Icons.restart_alt,
                    size: 18,
                    color: AppColors.danger,
                  ),
                  label: const Text(
                    'Reset Data Demo',
                    style: TextStyle(color: AppColors.danger),
                  ),
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: AppColors.danger),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 180,
            child: Text(
              label,
              style: const TextStyle(
                color: AppColors.textSecondary,
                fontSize: 12,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(
                fontWeight: FontWeight.w600,
                fontSize: 12,
                color: AppColors.textPrimary,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEndpointRow(String method, String url, String desc) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 6.0),
      child: Row(
        children: [
          Container(
            width: 80,
            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
            decoration: BoxDecoration(
              color: AppColors.surfaceMuted,
              borderRadius: BorderRadius.circular(4),
              border: Border.all(color: AppColors.border),
            ),
            child: Text(
              method,
              style: const TextStyle(
                fontSize: 10,
                fontWeight: FontWeight.bold,
                color: AppColors.primary,
              ),
              textAlign: TextAlign.center,
            ),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              url,
              style: const TextStyle(
                fontSize: 11,
                fontFamily: 'monospace',
                color: AppColors.textPrimary,
              ),
              overflow: TextOverflow.ellipsis,
            ),
          ),
          Text(
            desc,
            style: const TextStyle(fontSize: 11, color: AppColors.textMuted),
          ),
        ],
      ),
    );
  }
}
