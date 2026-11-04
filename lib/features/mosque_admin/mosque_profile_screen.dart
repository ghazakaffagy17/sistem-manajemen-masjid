import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/notification_toast.dart';
import '../../services/app_state.dart';

/// Halaman Profil Masjid (Admin Masjid)
class MosqueProfileScreen extends StatefulWidget {
  final AppState appState;

  const MosqueProfileScreen({super.key, required this.appState});

  @override
  State<MosqueProfileScreen> createState() => _MosqueProfileScreenState();
}

class _MosqueProfileScreenState extends State<MosqueProfileScreen> {
  final _formKey = GlobalKey<FormState>();

  late TextEditingController _nameController;
  late TextEditingController _addressController;
  late TextEditingController _cityController;
  late TextEditingController _provinceController;
  late TextEditingController _postalCodeController;
  late TextEditingController _phoneController;
  late TextEditingController _emailController;
  late TextEditingController _websiteController;
  late TextEditingController _leaderController;
  late TextEditingController _bankAccountController;
  late TextEditingController _bankNameController;
  late TextEditingController _descController;

  @override
  void initState() {
    super.initState();
    _loadMosqueData();
  }

  @override
  void didUpdateWidget(covariant MosqueProfileScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.appState.selectedMosqueId !=
        widget.appState.selectedMosqueId) {
      _loadMosqueData();
    }
  }

  void _loadMosqueData() {
    final m = widget.appState.selectedMosque;
    _nameController = TextEditingController(text: m.name);
    _addressController = TextEditingController(text: m.address);
    _cityController = TextEditingController(text: m.city);
    _provinceController = TextEditingController(text: m.province);
    _postalCodeController = TextEditingController(text: m.postalCode);
    _phoneController = TextEditingController(text: m.phone);
    _emailController = TextEditingController(text: m.email);
    _websiteController = TextEditingController(text: m.website);
    _leaderController = TextEditingController(text: m.takmirLeader);
    _bankAccountController = TextEditingController(text: m.bankAccount);
    _bankNameController = TextEditingController(text: m.bankName);
    _descController = TextEditingController(text: m.description);
  }

  @override
  void dispose() {
    _nameController.dispose();
    _addressController.dispose();
    _cityController.dispose();
    _provinceController.dispose();
    _postalCodeController.dispose();
    _phoneController.dispose();
    _emailController.dispose();
    _websiteController.dispose();
    _leaderController.dispose();
    _bankAccountController.dispose();
    _bankNameController.dispose();
    _descController.dispose();
    super.dispose();
  }

  void _saveProfile() async {
    if (_formKey.currentState?.validate() ?? false) {
      final current = widget.appState.selectedMosque;
      final updated = current.copyWith(
        name: _nameController.text.trim(),
        address: _addressController.text.trim(),
        city: _cityController.text.trim(),
        province: _provinceController.text.trim(),
        postalCode: _postalCodeController.text.trim(),
        phone: _phoneController.text.trim(),
        email: _emailController.text.trim(),
        website: _websiteController.text.trim(),
        takmirLeader: _leaderController.text.trim(),
        bankAccount: _bankAccountController.text.trim(),
        bankName: _bankNameController.text.trim(),
        description: _descController.text.trim(),
      );

      await widget.appState.updateMosque(updated);

      if (mounted) {
        NotificationToast.showSuccess(
          context,
          'Profil masjid berhasil diperbarui.',
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final mosque = widget.appState.selectedMosque;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Form(
        key: _formKey,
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
                      'Profil & Legalitas ${mosque.name}',
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Perbarui identitas resmi, alamat, kontak takmir, dan nomor rekening infaq.',
                      style: TextStyle(
                        fontSize: 13,
                        color: AppColors.textSecondary,
                      ),
                    ),
                  ],
                ),
                ElevatedButton.icon(
                  onPressed: _saveProfile,
                  icon: const Icon(Icons.save, size: 18),
                  label: const Text('Simpan Perubahan'),
                ),
              ],
            ),
            const SizedBox(height: 20),

            // Card Identitas Utama
            CustomCard(
              title: 'Identitas Resmi Masjid',
              subtitle: 'Informasi dasar yang terdaftar di sistem',
              child: Column(
                children: [
                  Row(
                    children: [
                      Expanded(
                        flex: 2,
                        child: TextFormField(
                          controller: _nameController,
                          decoration: const InputDecoration(
                            labelText: 'Nama Masjid *',
                            prefixIcon: Icon(Icons.mosque_outlined, size: 20),
                          ),
                          validator: (val) => val == null || val.isEmpty
                              ? 'Nama wajib diisi'
                              : null,
                        ),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: TextFormField(
                          initialValue: mosque.type,
                          readOnly: true,
                          decoration: const InputDecoration(
                            labelText: 'Tipe Masjid (Ditetapkan Platform)',
                            prefixIcon: Icon(Icons.category_outlined, size: 20),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  TextFormField(
                    controller: _descController,
                    maxLines: 3,
                    decoration: const InputDecoration(
                      labelText: 'Deskripsi & Profil Singkat',
                      hintText:
                          'Tuliskan sejarah singkat, visi, atau keistimewaan masjid...',
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),

            // Card Alamat & Lokasi
            CustomCard(
              title: 'Alamat & Lokasi Fisik',
              subtitle: 'Informasi navigasi dan lokasi jemaah',
              child: Column(
                children: [
                  TextFormField(
                    controller: _addressController,
                    decoration: const InputDecoration(
                      labelText: 'Alamat Lengkap *',
                      prefixIcon: Icon(Icons.location_on_outlined, size: 20),
                    ),
                    validator: (val) => val == null || val.isEmpty
                        ? 'Alamat wajib diisi'
                        : null,
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          controller: _cityController,
                          decoration: const InputDecoration(
                            labelText: 'Kota / Kabupaten *',
                            prefixIcon: Icon(
                              Icons.location_city_outlined,
                              size: 20,
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: TextFormField(
                          controller: _provinceController,
                          decoration: const InputDecoration(
                            labelText: 'Provinsi *',
                            prefixIcon: Icon(Icons.map_outlined, size: 20),
                          ),
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: TextFormField(
                          controller: _postalCodeController,
                          decoration: const InputDecoration(
                            labelText: 'Kode Pos',
                            prefixIcon: Icon(
                              Icons.markunread_mailbox_outlined,
                              size: 20,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),

            const SizedBox(height: 20),

            // Card Kepengurusan & Donasi
            CustomCard(
              title: 'Takmir & Rekening Infaq / Sedekah',
              subtitle: 'Penanggung jawab operasional dan kanal donasi jemaah',
              child: Column(
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          controller: _leaderController,
                          decoration: const InputDecoration(
                            labelText: 'Ketua Takmir / Pengurus Inti *',
                            prefixIcon: Icon(Icons.person_outline, size: 20),
                          ),
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: TextFormField(
                          controller: _phoneController,
                          decoration: const InputDecoration(
                            labelText: 'Telepon / WhatsApp Takmir',
                            prefixIcon: Icon(Icons.phone_outlined, size: 20),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          controller: _emailController,
                          decoration: const InputDecoration(
                            labelText: 'Email Resmi',
                            prefixIcon: Icon(Icons.email_outlined, size: 20),
                          ),
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: TextFormField(
                          controller: _websiteController,
                          decoration: const InputDecoration(
                            labelText: 'Situs Web Resmi',
                            prefixIcon: Icon(Icons.language_outlined, size: 20),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          controller: _bankNameController,
                          decoration: const InputDecoration(
                            labelText: 'Nama Bank Rekening Donasi',
                            prefixIcon: Icon(
                              Icons.account_balance_outlined,
                              size: 20,
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: TextFormField(
                          controller: _bankAccountController,
                          decoration: const InputDecoration(
                            labelText: 'Nomor Rekening Kas / Infaq',
                            prefixIcon: Icon(
                              Icons.credit_card_outlined,
                              size: 20,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
