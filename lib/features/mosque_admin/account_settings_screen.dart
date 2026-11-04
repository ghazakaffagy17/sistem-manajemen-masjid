import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/notification_toast.dart';
import '../../services/app_state.dart';

/// Halaman Pengaturan Akun Admin Masjid
class AccountSettingsScreen extends StatefulWidget {
  final AppState appState;

  const AccountSettingsScreen({super.key, required this.appState});

  @override
  State<AccountSettingsScreen> createState() => _AccountSettingsScreenState();
}

class _AccountSettingsScreenState extends State<AccountSettingsScreen> {
  final _profileFormKey = GlobalKey<FormState>();
  final _passwordFormKey = GlobalKey<FormState>();

  late TextEditingController _nameController;
  late TextEditingController _emailController;
  late TextEditingController _phoneController;

  final TextEditingController _currentPassController = TextEditingController();
  final TextEditingController _newPassController = TextEditingController();
  final TextEditingController _confirmPassController = TextEditingController();

  @override
  void initState() {
    super.initState();
    final u = widget.appState.currentUser;
    _nameController = TextEditingController(text: u.name);
    _emailController = TextEditingController(text: u.email);
    _phoneController = TextEditingController(text: u.phone);
  }

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _currentPassController.dispose();
    _newPassController.dispose();
    _confirmPassController.dispose();
    super.dispose();
  }

  void _saveProfile() async {
    if (_profileFormKey.currentState?.validate() ?? false) {
      final current = widget.appState.currentUser;
      final updated = current.copyWith(
        name: _nameController.text.trim(),
        email: _emailController.text.trim(),
        phone: _phoneController.text.trim(),
      );

      await widget.appState.updateUser(updated);

      if (mounted) {
        NotificationToast.showSuccess(
          context,
          'Data profil akun berhasil disimpan.',
        );
      }
    }
  }

  void _changePassword() {
    if (_passwordFormKey.currentState?.validate() ?? false) {
      if (_newPassController.text != _confirmPassController.text) {
        NotificationToast.showError(
          context,
          'Konfirmasi kata sandi baru tidak cocok.',
        );
        return;
      }

      _currentPassController.clear();
      _newPassController.clear();
      _confirmPassController.clear();

      NotificationToast.showSuccess(
        context,
        'Kata sandi berhasil diperbarui (Simulasi).',
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = widget.appState.currentUser;
    final mosque = widget.appState.selectedMosque;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Pengaturan Akun Takmir',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 4),
          const Text(
            'Kelola data profil pengguna, alamat email kontak, serta keamanan akun.',
            style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
          ),
          const SizedBox(height: 20),

          // Profil Singkat
          CustomCard(
            title: 'Informasi Akun & Peran',
            subtitle: 'Hak akses yang terdaftar dalam sesi saat ini',
            child: Row(
              children: [
                CircleAvatar(
                  radius: 28,
                  backgroundColor: AppColors.primary,
                  child: Text(
                    user.name.isNotEmpty ? user.name[0].toUpperCase() : 'U',
                    style: const TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        user.name,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          color: AppColors.textPrimary,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${user.role.displayName} • Ditugaskan di: ${mosque.name}',
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Status: Akun Terverifikasi Aktif (Frontend Demo Session)',
                        style: const TextStyle(
                          fontSize: 11,
                          color: AppColors.success,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Form Edit Profil
          CustomCard(
            title: 'Edit Data Pengguna',
            subtitle: 'Perbarui nama lengkap dan nomor kontak',
            headerAction: ElevatedButton.icon(
              onPressed: _saveProfile,
              icon: const Icon(Icons.save, size: 16),
              label: const Text('Simpan'),
            ),
            child: Form(
              key: _profileFormKey,
              child: Column(
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          controller: _nameController,
                          decoration: const InputDecoration(
                            labelText: 'Nama Lengkap *',
                            prefixIcon: Icon(Icons.person_outline, size: 20),
                          ),
                          validator: (val) => val == null || val.isEmpty
                              ? 'Nama wajib diisi'
                              : null,
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: TextFormField(
                          controller: _phoneController,
                          decoration: const InputDecoration(
                            labelText: 'Nomor WhatsApp / HP',
                            prefixIcon: Icon(Icons.phone_outlined, size: 20),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),
                  TextFormField(
                    controller: _emailController,
                    decoration: const InputDecoration(
                      labelText: 'Alamat Email *',
                      prefixIcon: Icon(Icons.email_outlined, size: 20),
                    ),
                    validator: (val) => val == null || !val.contains('@')
                        ? 'Email tidak valid'
                        : null,
                  ),
                ],
              ),
            ),
          ),

          const SizedBox(height: 20),

          // Ganti Kata Sandi (Simulasi)
          CustomCard(
            title: 'Ubah Kata Sandi (Simulasi)',
            subtitle: 'Pastikan menggunakan kata sandi yang kuat',
            headerAction: ElevatedButton.icon(
              onPressed: _changePassword,
              icon: const Icon(Icons.lock_reset, size: 16),
              label: const Text('Perbarui Kata Sandi'),
            ),
            child: Form(
              key: _passwordFormKey,
              child: Column(
                children: [
                  TextFormField(
                    controller: _currentPassController,
                    obscureText: true,
                    decoration: const InputDecoration(
                      labelText: 'Kata Sandi Saat Ini',
                      prefixIcon: Icon(Icons.lock_outline, size: 20),
                    ),
                  ),
                  const SizedBox(height: 14),
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          controller: _newPassController,
                          obscureText: true,
                          decoration: const InputDecoration(
                            labelText: 'Kata Sandi Baru',
                            prefixIcon: Icon(Icons.key, size: 20),
                          ),
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: TextFormField(
                          controller: _confirmPassController,
                          obscureText: true,
                          decoration: const InputDecoration(
                            labelText: 'Konfirmasi Kata Sandi Baru',
                            prefixIcon: Icon(Icons.key_outlined, size: 20),
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
