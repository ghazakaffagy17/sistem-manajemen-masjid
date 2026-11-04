import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../models/user_model.dart';
import '../../models/mosque_model.dart';

/// Dialog Form Tambah / Edit Pengguna Sistem
class UserFormDialog extends StatefulWidget {
  final UserModel? user;
  final List<MosqueModel> mosques;

  const UserFormDialog({super.key, this.user, required this.mosques});

  static Future<UserModel?> show(
    BuildContext context, {
    UserModel? user,
    required List<MosqueModel> mosques,
  }) {
    return showDialog<UserModel>(
      context: context,
      barrierDismissible: false,
      builder: (context) => UserFormDialog(user: user, mosques: mosques),
    );
  }

  @override
  State<UserFormDialog> createState() => _UserFormDialogState();
}

class _UserFormDialogState extends State<UserFormDialog> {
  final _formKey = GlobalKey<FormState>();

  late TextEditingController _nameController;
  late TextEditingController _emailController;
  late TextEditingController _phoneController;

  UserRole _selectedRole = UserRole.adminMasjid;
  String? _selectedMosqueId;
  bool _isActive = true;

  @override
  void initState() {
    super.initState();
    final u = widget.user;
    _nameController = TextEditingController(text: u?.name ?? '');
    _emailController = TextEditingController(text: u?.email ?? '');
    _phoneController = TextEditingController(text: u?.phone ?? '08');

    if (u != null) {
      _selectedRole = u.role;
      _selectedMosqueId = u.mosqueId;
      _isActive = u.isActive;
    } else {
      if (widget.mosques.isNotEmpty) {
        _selectedMosqueId = widget.mosques.first.id;
      }
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  void _save() {
    if (_formKey.currentState?.validate() ?? false) {
      final isEdit = widget.user != null;

      String? mosqueName;
      if (_selectedRole == UserRole.adminMasjid && _selectedMosqueId != null) {
        final found = widget.mosques
            .where((m) => m.id == _selectedMosqueId)
            .toList();
        if (found.isNotEmpty) mosqueName = found.first.name;
      }

      final result = UserModel(
        id: isEdit
            ? widget.user!.id
            : 'usr_${DateTime.now().millisecondsSinceEpoch}',
        name: _nameController.text.trim(),
        email: _emailController.text.trim(),
        role: _selectedRole,
        mosqueId: _selectedRole == UserRole.adminMasjid
            ? _selectedMosqueId
            : null,
        mosqueName: mosqueName,
        phone: _phoneController.text.trim(),
        isActive: _isActive,
        lastLogin: widget.user?.lastLogin ?? DateTime.now(),
      );

      Navigator.of(context).pop(result);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isEdit = widget.user != null;

    return AlertDialog(
      titlePadding: const EdgeInsets.fromLTRB(24, 20, 24, 12),
      contentPadding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
      actionsPadding: const EdgeInsets.fromLTRB(24, 16, 24, 20),
      title: Row(
        children: [
          Icon(
            isEdit ? Icons.manage_accounts : Icons.person_add,
            color: AppColors.primary,
            size: 24,
          ),
          const SizedBox(width: 10),
          Text(
            isEdit ? 'Edit Pengguna' : 'Tambah Pengguna Baru',
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
        ],
      ),
      content: SizedBox(
        width: 480,
        child: Form(
          key: _formKey,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Nama Lengkap
                TextFormField(
                  controller: _nameController,
                  decoration: const InputDecoration(
                    labelText: 'Nama Lengkap *',
                    hintText: 'Contoh: Ust. H. Abdullah, M.Pd.',
                    prefixIcon: Icon(Icons.person_outline, size: 20),
                  ),
                  validator: (val) {
                    if (val == null || val.trim().isEmpty) {
                      return 'Nama lengkap wajib diisi';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 14),

                // Email
                TextFormField(
                  controller: _emailController,
                  decoration: const InputDecoration(
                    labelText: 'Alamat Email *',
                    hintText: 'email@domain.com',
                    prefixIcon: Icon(Icons.email_outlined, size: 20),
                  ),
                  validator: (val) {
                    if (val == null ||
                        val.trim().isEmpty ||
                        !val.contains('@')) {
                      return 'Alamat email tidak valid';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 14),

                // Peran Pengguna
                DropdownButtonFormField<UserRole>(
                  initialValue: _selectedRole,
                  decoration: const InputDecoration(
                    labelText: 'Peran Hak Akses',
                    prefixIcon: Icon(Icons.shield_outlined, size: 20),
                  ),
                  items: const [
                    DropdownMenuItem(
                      value: UserRole.adminPlatform,
                      child: Text('Admin Platform (Pusat)'),
                    ),
                    DropdownMenuItem(
                      value: UserRole.adminMasjid,
                      child: Text('Admin Masjid (Takmir)'),
                    ),
                    DropdownMenuItem(
                      value: UserRole.jemaah,
                      child: Text('Jemaah Terdaftar'),
                    ),
                  ],
                  onChanged: (val) {
                    if (val != null) setState(() => _selectedRole = val);
                  },
                ),
                const SizedBox(height: 14),

                // Jika Admin Masjid, pilih Masjid Ditugaskan
                if (_selectedRole == UserRole.adminMasjid) ...[
                  DropdownButtonFormField<String>(
                    initialValue: _selectedMosqueId,
                    decoration: const InputDecoration(
                      labelText: 'Masjid Ditugaskan *',
                      prefixIcon: Icon(Icons.mosque_outlined, size: 20),
                    ),
                    items: widget.mosques.map((m) {
                      return DropdownMenuItem<String>(
                        value: m.id,
                        child: Text(m.name),
                      );
                    }).toList(),
                    onChanged: (val) {
                      if (val != null) setState(() => _selectedMosqueId = val);
                    },
                    validator: (val) {
                      if (_selectedRole == UserRole.adminMasjid &&
                          (val == null || val.isEmpty)) {
                        return 'Pilih masjid yang dikelola';
                      }
                      return null;
                    },
                  ),
                  const SizedBox(height: 14),
                ],

                // Nomor Telepon / WA
                TextFormField(
                  controller: _phoneController,
                  decoration: const InputDecoration(
                    labelText: 'Nomor WhatsApp / HP',
                    prefixIcon: Icon(Icons.phone_outlined, size: 20),
                  ),
                ),
                const SizedBox(height: 14),

                // Status Aktif Switch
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
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Akun Aktif & Dapat Login',
                        style: TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                      Switch(
                        value: _isActive,
                        activeThumbColor: AppColors.primary,
                        onChanged: (val) => setState(() => _isActive = val),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
      actions: [
        OutlinedButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Batal'),
        ),
        ElevatedButton.icon(
          onPressed: _save,
          icon: const Icon(Icons.save, size: 18),
          label: Text(isEdit ? 'Simpan' : 'Tambah Pengguna'),
        ),
      ],
    );
  }
}
