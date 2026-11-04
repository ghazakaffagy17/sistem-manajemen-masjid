import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/utils/date_formatter.dart';
import '../../models/activity_model.dart';

/// Dialog Form Tambah / Edit Kegiatan Masjid
class ActivityFormDialog extends StatefulWidget {
  final ActivityModel? activity;
  final String mosqueId;

  const ActivityFormDialog({super.key, this.activity, required this.mosqueId});

  static Future<ActivityModel?> show(
    BuildContext context, {
    ActivityModel? activity,
    required String mosqueId,
  }) {
    return showDialog<ActivityModel>(
      context: context,
      barrierDismissible: false,
      builder: (context) =>
          ActivityFormDialog(activity: activity, mosqueId: mosqueId),
    );
  }

  @override
  State<ActivityFormDialog> createState() => _ActivityFormDialogState();
}

class _ActivityFormDialogState extends State<ActivityFormDialog> {
  final _formKey = GlobalKey<FormState>();

  late TextEditingController _titleController;
  late TextEditingController _speakerController;
  late TextEditingController _timeController;
  late TextEditingController _locationController;
  late TextEditingController _descController;

  DateTime _selectedDate = DateTime.now().add(const Duration(days: 2));
  String _selectedCategory = 'Kajian Rutin';
  String _selectedAudience = 'Umum';
  ActivityStatus _selectedStatus = ActivityStatus.terencana;
  bool _isPublic = true;

  final List<String> _categoryOptions = [
    'Kajian Rutin',
    'Tabligh Akbar',
    'Peringatan Hari Besar',
    'Bakti Sosial',
    'Remaja Masjid',
    'Tahsin/Tahfidz',
  ];

  final List<String> _audienceOptions = [
    'Umum',
    'Ikhwan (Laki-laki)',
    'Akhwat (Perempuan)',
    'Remaja',
    'Anak-anak',
    'Mahasiswa & Santri',
  ];

  @override
  void initState() {
    super.initState();
    final a = widget.activity;
    _titleController = TextEditingController(text: a?.title ?? '');
    _speakerController = TextEditingController(text: a?.speaker ?? '');
    _timeController = TextEditingController(
      text: a?.time ?? '18:30 - 20:00 WIB',
    );
    _locationController = TextEditingController(
      text: a?.location ?? 'Ruang Utama Masjid',
    );
    _descController = TextEditingController(text: a?.description ?? '');

    if (a != null) {
      _selectedDate = a.date;
      _selectedCategory = a.category;
      _selectedAudience = a.targetAudience;
      _selectedStatus = a.status;
      _isPublic = a.isPublic;
    }
  }

  @override
  void dispose() {
    _titleController.dispose();
    _speakerController.dispose();
    _timeController.dispose();
    _locationController.dispose();
    _descController.dispose();
    super.dispose();
  }

  void _pickDate() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: _selectedDate,
      firstDate: DateTime(2025),
      lastDate: DateTime(2030),
      builder: (context, child) {
        return Theme(
          data: ThemeData.light().copyWith(
            colorScheme: const ColorScheme.light(
              primary: AppColors.primary,
              onPrimary: Colors.white,
            ),
          ),
          child: child!,
        );
      },
    );

    if (picked != null) {
      setState(() => _selectedDate = picked);
    }
  }

  void _save() {
    if (_formKey.currentState?.validate() ?? false) {
      final isEdit = widget.activity != null;
      final result = ActivityModel(
        id: isEdit
            ? widget.activity!.id
            : 'act_${DateTime.now().millisecondsSinceEpoch}',
        mosqueId: widget.mosqueId,
        title: _titleController.text.trim(),
        category: _selectedCategory,
        date: _selectedDate,
        time: _timeController.text.trim(),
        location: _locationController.text.trim(),
        speaker: _speakerController.text.trim(),
        description: _descController.text.trim(),
        targetAudience: _selectedAudience,
        isPublic: _isPublic,
        status: _selectedStatus,
      );

      Navigator.of(context).pop(result);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isEdit = widget.activity != null;

    return AlertDialog(
      titlePadding: const EdgeInsets.fromLTRB(24, 20, 24, 12),
      contentPadding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
      actionsPadding: const EdgeInsets.fromLTRB(24, 16, 24, 20),
      title: Row(
        children: [
          Icon(
            isEdit ? Icons.edit_calendar : Icons.add_circle_outline,
            color: AppColors.primary,
            size: 24,
          ),
          const SizedBox(width: 10),
          Text(
            isEdit ? 'Edit Kegiatan Masjid' : 'Tambah Agenda Kegiatan Baru',
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
        ],
      ),
      content: SizedBox(
        width: 580,
        child: Form(
          key: _formKey,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Judul Kegiatan
                TextFormField(
                  controller: _titleController,
                  decoration: const InputDecoration(
                    labelText: 'Nama / Judul Kegiatan *',
                    hintText: 'Contoh: Kajian Tafsir Al-Qur\'an Juz \'Amma',
                    prefixIcon: Icon(Icons.event_note, size: 20),
                  ),
                  validator: (val) {
                    if (val == null || val.trim().isEmpty) {
                      return 'Nama kegiatan wajib diisi';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 14),

                // Kategori & Sasaran Jemaah
                Row(
                  children: [
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: _selectedCategory,
                        decoration: const InputDecoration(
                          labelText: 'Kategori Agenda',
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
                      child: DropdownButtonFormField<String>(
                        initialValue: _selectedAudience,
                        decoration: const InputDecoration(
                          labelText: 'Sasaran Peserta',
                          prefixIcon: Icon(Icons.group_outlined, size: 20),
                        ),
                        items: _audienceOptions.map((a) {
                          return DropdownMenuItem<String>(
                            value: a,
                            child: Text(a),
                          );
                        }).toList(),
                        onChanged: (val) {
                          if (val != null) {
                            setState(() => _selectedAudience = val);
                          }
                        },
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),

                // Tanggal & Waktu Pelaksanaan
                Row(
                  children: [
                    Expanded(
                      child: InkWell(
                        onTap: _pickDate,
                        borderRadius: BorderRadius.circular(8),
                        child: InputDecorator(
                          decoration: const InputDecoration(
                            labelText: 'Tanggal Pelaksanaan *',
                            prefixIcon: Icon(
                              Icons.calendar_today_outlined,
                              size: 20,
                            ),
                          ),
                          child: Text(
                            DateFormatter.formatFullDate(_selectedDate),
                            style: const TextStyle(
                              fontSize: 13,
                              color: AppColors.textPrimary,
                            ),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: TextFormField(
                        controller: _timeController,
                        decoration: const InputDecoration(
                          labelText: 'Waktu / Jam *',
                          hintText: '18:30 - 20:00 WIB',
                          prefixIcon: Icon(Icons.access_time, size: 20),
                        ),
                        validator: (val) => val == null || val.isEmpty
                            ? 'Waktu wajib diisi'
                            : null,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),

                // Penceramah / Narasumber & Lokasi
                Row(
                  children: [
                    Expanded(
                      child: TextFormField(
                        controller: _speakerController,
                        decoration: const InputDecoration(
                          labelText: 'Penceramah / Narasumber *',
                          hintText: 'Ust. Fulan, Lc., M.A.',
                          prefixIcon: Icon(
                            Icons.record_voice_over_outlined,
                            size: 20,
                          ),
                        ),
                        validator: (val) => val == null || val.isEmpty
                            ? 'Narasumber wajib diisi'
                            : null,
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: TextFormField(
                        controller: _locationController,
                        decoration: const InputDecoration(
                          labelText: 'Lokasi Tempat *',
                          hintText: 'Ruang Utama Masjid',
                          prefixIcon: Icon(Icons.place_outlined, size: 20),
                        ),
                        validator: (val) => val == null || val.isEmpty
                            ? 'Lokasi wajib diisi'
                            : null,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),

                // Status & Publikasi Portal
                Row(
                  children: [
                    Expanded(
                      child: DropdownButtonFormField<ActivityStatus>(
                        initialValue: _selectedStatus,
                        decoration: const InputDecoration(
                          labelText: 'Status Progres',
                          prefixIcon: Icon(Icons.flag_outlined, size: 20),
                        ),
                        items: ActivityStatus.values.map((s) {
                          return DropdownMenuItem<ActivityStatus>(
                            value: s,
                            child: Text(s.displayName),
                          );
                        }).toList(),
                        onChanged: (val) {
                          if (val != null) {
                            setState(() => _selectedStatus = val);
                          }
                        },
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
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
                              'Tampil di Portal Publik',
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
                const SizedBox(height: 14),

                // Deskripsi Kegiatan
                TextFormField(
                  controller: _descController,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Deskripsi & Catatan Kegiatan',
                    hintText:
                        'Materi kajian, kitab yang dibahas, fasilitas konsumsi, dll.',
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
          label: Text(isEdit ? 'Simpan' : 'Jadwalkan Kegiatan'),
        ),
      ],
    );
  }
}
