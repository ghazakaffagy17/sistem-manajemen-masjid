import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../models/announcement_model.dart';

/// Dialog Form Tambah / Edit Pengumuman Jemaah
class AnnouncementFormDialog extends StatefulWidget {
  final AnnouncementModel? announcement;
  final String mosqueId;

  const AnnouncementFormDialog({
    super.key,
    this.announcement,
    required this.mosqueId,
  });

  static Future<AnnouncementModel?> show(
    BuildContext context, {
    AnnouncementModel? announcement,
    required String mosqueId,
  }) {
    return showDialog<AnnouncementModel>(
      context: context,
      barrierDismissible: false,
      builder: (context) => AnnouncementFormDialog(
        announcement: announcement,
        mosqueId: mosqueId,
      ),
    );
  }

  @override
  State<AnnouncementFormDialog> createState() => _AnnouncementFormDialogState();
}

class _AnnouncementFormDialogState extends State<AnnouncementFormDialog> {
  final _formKey = GlobalKey<FormState>();

  late TextEditingController _titleController;
  late TextEditingController _contentController;
  late TextEditingController _authorController;

  String _selectedCategory = 'Informasi Umum';
  bool _isPinned = false;
  bool _isPublic = true;

  final List<String> _categoryOptions = [
    'Informasi Umum',
    'Jadwal Khusus',
    'Laporan Transparansi',
    'Pemberitahuan Duka',
    'Kegiatan Sosial',
  ];

  @override
  void initState() {
    super.initState();
    final a = widget.announcement;
    _titleController = TextEditingController(text: a?.title ?? '');
    _contentController = TextEditingController(text: a?.content ?? '');
    _authorController = TextEditingController(
      text: a?.author ?? 'Sekretariat Takmir',
    );

    if (a != null) {
      _selectedCategory = a.category;
      _isPinned = a.isPinned;
      _isPublic = a.isPublic;
    }
  }

  @override
  void dispose() {
    _titleController.dispose();
    _contentController.dispose();
    _authorController.dispose();
    super.dispose();
  }

  void _save() {
    if (_formKey.currentState?.validate() ?? false) {
      final isEdit = widget.announcement != null;
      final result = AnnouncementModel(
        id: isEdit
            ? widget.announcement!.id
            : 'ann_${DateTime.now().millisecondsSinceEpoch}',
        mosqueId: widget.mosqueId,
        title: _titleController.text.trim(),
        content: _contentController.text.trim(),
        date: widget.announcement?.date ?? DateTime.now(),
        author: _authorController.text.trim(),
        isPinned: _isPinned,
        isPublic: _isPublic,
        category: _selectedCategory,
      );

      Navigator.of(context).pop(result);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isEdit = widget.announcement != null;

    return AlertDialog(
      titlePadding: const EdgeInsets.fromLTRB(24, 20, 24, 12),
      contentPadding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
      actionsPadding: const EdgeInsets.fromLTRB(24, 16, 24, 20),
      title: Row(
        children: [
          Icon(
            isEdit ? Icons.edit_note : Icons.campaign_outlined,
            color: AppColors.primary,
            size: 24,
          ),
          const SizedBox(width: 10),
          Text(
            isEdit ? 'Edit Pengumuman' : 'Buat Pengumuman Baru',
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
        ],
      ),
      content: SizedBox(
        width: 520,
        child: Form(
          key: _formKey,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Judul Pengumuman
                TextFormField(
                  controller: _titleController,
                  decoration: const InputDecoration(
                    labelText: 'Judul Pengumuman / Warta *',
                    hintText: 'Contoh: Jadwal Shalat Gerhana Bulan & Khutbah',
                    prefixIcon: Icon(Icons.title, size: 20),
                  ),
                  validator: (val) {
                    if (val == null || val.trim().isEmpty) {
                      return 'Judul pengumuman wajib diisi';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 14),

                // Baris Kategori & Penulis
                Row(
                  children: [
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: _selectedCategory,
                        decoration: const InputDecoration(
                          labelText: 'Kategori Warta',
                          prefixIcon: Icon(Icons.category_outlined, size: 20),
                        ),
                        items: _categoryOptions.map((c) {
                          return DropdownMenuItem<String>(
                            value: c,
                            child: Text(c),
                          );
                        }).toList(),
                        onChanged: (val) {
                          if (val != null) {
                            setState(() => _selectedCategory = val);
                          }
                        },
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: TextFormField(
                        controller: _authorController,
                        decoration: const InputDecoration(
                          labelText: 'Pengirim / Penulis',
                          prefixIcon: Icon(Icons.person_outline, size: 20),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),

                // Isi Pengumuman
                TextFormField(
                  controller: _contentController,
                  maxLines: 4,
                  decoration: const InputDecoration(
                    labelText: 'Isi Pengumuman Lengkap *',
                    hintText:
                        'Tuliskan informasi penting yang ingin disampaikan kepada jemaah...',
                  ),
                  validator: (val) {
                    if (val == null || val.trim().isEmpty) {
                      return 'Isi pengumuman wajib diisi';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 14),

                // Opsi Sematkan (Pin) dan Publikasi
                Row(
                  children: [
                    Expanded(
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 4,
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
                              'Sematkan (Pin)',
                              style: TextStyle(fontSize: 12),
                            ),
                            Switch(
                              value: _isPinned,
                              activeThumbColor: AppColors.warning,
                              onChanged: (val) =>
                                  setState(() => _isPinned = val),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 4,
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
                              'Tampil Publik',
                              style: TextStyle(fontSize: 12),
                            ),
                            Switch(
                              value: _isPublic,
                              activeThumbColor: AppColors.primary,
                              onChanged: (val) =>
                                  setState(() => _isPublic = val),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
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
          icon: const Icon(Icons.send, size: 18),
          label: Text(isEdit ? 'Simpan' : 'Terbitkan Pengumuman'),
        ),
      ],
    );
  }
}
