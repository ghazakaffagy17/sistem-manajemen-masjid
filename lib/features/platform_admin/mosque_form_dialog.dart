import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../models/mosque_model.dart';

/// Dialog Form Tambah / Edit Data Masjid (Data Dummy Interaktif)
class MosqueFormDialog extends StatefulWidget {
  final MosqueModel? mosque;

  const MosqueFormDialog({super.key, this.mosque});

  static Future<MosqueModel?> show(
    BuildContext context, {
    MosqueModel? mosque,
  }) {
    return showDialog<MosqueModel>(
      context: context,
      barrierDismissible: false,
      builder: (context) => MosqueFormDialog(mosque: mosque),
    );
  }

  @override
  State<MosqueFormDialog> createState() => _MosqueFormDialogState();
}

class _MosqueFormDialogState extends State<MosqueFormDialog> {
  final _formKey = GlobalKey<FormState>();

  late TextEditingController _nameController;
  late TextEditingController _addressController;
  late TextEditingController _cityController;
  late TextEditingController _provinceController;
  late TextEditingController _phoneController;
  late TextEditingController _emailController;
  late TextEditingController _leaderController;
  late TextEditingController _bankAccountController;
  late TextEditingController _descController;

  String _selectedType = 'Masjid Umum';
  bool _isActive = true;

  final List<String> _typeOptions = [
    'Masjid Umum',
    'Masjid Kampus',
    'Masjid Pesantren',
  ];

  @override
  void initState() {
    super.initState();
    final m = widget.mosque;
    _nameController = TextEditingController(text: m?.name ?? '');
    _addressController = TextEditingController(text: m?.address ?? '');
    _cityController = TextEditingController(text: m?.city ?? 'Kota Surabaya');
    _provinceController = TextEditingController(
      text: m?.province ?? 'Jawa Timur',
    );
    _phoneController = TextEditingController(text: m?.phone ?? '031-');
    _emailController = TextEditingController(text: m?.email ?? '');
    _leaderController = TextEditingController(text: m?.takmirLeader ?? '');
    _bankAccountController = TextEditingController(text: m?.bankAccount ?? '');
    _descController = TextEditingController(text: m?.description ?? '');

    if (m != null) {
      _selectedType = m.type;
      _isActive = m.isActive;
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _addressController.dispose();
    _cityController.dispose();
    _provinceController.dispose();
    _phoneController.dispose();
    _emailController.dispose();
    _leaderController.dispose();
    _bankAccountController.dispose();
    _descController.dispose();
    super.dispose();
  }

  void _save() {
    if (_formKey.currentState?.validate() ?? false) {
      final isEdit = widget.mosque != null;
      final result = MosqueModel(
        id: isEdit
            ? widget.mosque!.id
            : 'msq_${DateTime.now().millisecondsSinceEpoch}',
        name: _nameController.text.trim(),
        type: _selectedType,
        address: _addressController.text.trim(),
        city: _cityController.text.trim(),
        province: _provinceController.text.trim(),
        postalCode: widget.mosque?.postalCode ?? '60000',
        phone: _phoneController.text.trim(),
        email: _emailController.text.trim(),
        website: widget.mosque?.website ?? 'www.masjid-demo.id',
        foundedYear: widget.mosque?.foundedYear ?? DateTime.now().year,
        takmirLeader: _leaderController.text.trim(),
        bankAccount: _bankAccountController.text.trim(),
        bankName: 'Bank Syariah Indonesia (BSI)',
        description: _descController.text.trim(),
        isActive: _isActive,
        createdAt: widget.mosque?.createdAt ?? DateTime.now(),
      );

      Navigator.of(context).pop(result);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isEdit = widget.mosque != null;

    return AlertDialog(
      titlePadding: const EdgeInsets.fromLTRB(24, 20, 24, 12),
      contentPadding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
      actionsPadding: const EdgeInsets.fromLTRB(24, 16, 24, 20),
      title: Row(
        children: [
          Icon(
            isEdit ? Icons.edit_note : Icons.add_business,
            color: AppColors.primary,
            size: 24,
          ),
          const SizedBox(width: 10),
          Text(
            isEdit ? 'Edit Data Masjid' : 'Tambah Masjid Baru',
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
        ],
      ),
      content: SizedBox(
        width: 600,
        child: Form(
          key: _formKey,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Nama Masjid
                TextFormField(
                  controller: _nameController,
                  decoration: const InputDecoration(
                    labelText: 'Nama Masjid *',
                    hintText: 'Contoh: Masjid Raya Al-Muhajirin',
                    prefixIcon: Icon(Icons.mosque_outlined, size: 20),
                  ),
                  validator: (val) {
                    if (val == null || val.trim().isEmpty) {
                      return 'Nama masjid wajib diisi';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 14),

                // Baris: Tipe Masjid & Status
                Row(
                  children: [
                    Expanded(
                      flex: 2,
                      child: DropdownButtonFormField<String>(
                        initialValue: _selectedType,
                        decoration: const InputDecoration(
                          labelText: 'Tipe Masjid',
                          prefixIcon: Icon(Icons.category_outlined, size: 20),
                        ),
                        items: _typeOptions.map((t) {
                          return DropdownMenuItem<String>(
                            value: t,
                            child: Text(t),
                          );
                        }).toList(),
                        onChanged: (val) {
                          if (val != null) setState(() => _selectedType = val);
                        },
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      flex: 1,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 6,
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
                              'Status Aktif',
                              style: TextStyle(fontSize: 12),
                            ),
                            Switch(
                              value: _isActive,
                              activeThumbColor: AppColors.primary,
                              onChanged: (val) =>
                                  setState(() => _isActive = val),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),

                // Alamat Lengkap
                TextFormField(
                  controller: _addressController,
                  decoration: const InputDecoration(
                    labelText: 'Alamat Lengkap *',
                    hintText: 'Nama jalan, nomor, kecamatan',
                    prefixIcon: Icon(Icons.location_on_outlined, size: 20),
                  ),
                  validator: (val) {
                    if (val == null || val.trim().isEmpty) {
                      return 'Alamat masjid wajib diisi';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 14),

                // Baris: Kota & Provinsi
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
                        validator: (val) => val == null || val.isEmpty
                            ? 'Kota wajib diisi'
                            : null,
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
                        validator: (val) => val == null || val.isEmpty
                            ? 'Provinsi wajib diisi'
                            : null,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),

                // Baris: Kontak & Email
                Row(
                  children: [
                    Expanded(
                      child: TextFormField(
                        controller: _phoneController,
                        decoration: const InputDecoration(
                          labelText: 'Nomor Telepon / WA',
                          prefixIcon: Icon(Icons.phone_outlined, size: 20),
                        ),
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: TextFormField(
                        controller: _emailController,
                        decoration: const InputDecoration(
                          labelText: 'Email Resmi',
                          prefixIcon: Icon(Icons.email_outlined, size: 20),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),

                // Ketua Takmir & Rekening Donasi
                Row(
                  children: [
                    Expanded(
                      child: TextFormField(
                        controller: _leaderController,
                        decoration: const InputDecoration(
                          labelText: 'Ketua Takmir / Pengurus',
                          prefixIcon: Icon(Icons.person_outline, size: 20),
                        ),
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: TextFormField(
                        controller: _bankAccountController,
                        decoration: const InputDecoration(
                          labelText: 'No. Rekening Donasi (BSI)',
                          prefixIcon: Icon(
                            Icons.credit_card_outlined,
                            size: 20,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),

                // Deskripsi Singkat
                TextFormField(
                  controller: _descController,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Deskripsi & Profil Singkat',
                    hintText:
                        'Fokus kegiatan dakwah, kapasitas jemaah, atau ciri khas masjid...',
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
          label: Text(isEdit ? 'Simpan Perubahan' : 'Daftarkan Masjid'),
        ),
      ],
    );
  }
}
