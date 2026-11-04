import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import '../../core/utils/responsive_layout.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/notification_toast.dart';
import '../../models/mosque_model.dart';
import '../../services/app_state.dart';

/// Halaman Pendaftaran Admin Masjid
/// Menyediakan alur:
/// 1. Daftarkan Masjid Baru beserta Akun Pengelola Takmir
/// 2. Ajukan Akses ke Masjid yang Sudah Terdaftar dalam Sistem
class MosqueRegistrationScreen extends StatefulWidget {
  final AppState appState;

  const MosqueRegistrationScreen({super.key, required this.appState});

  @override
  State<MosqueRegistrationScreen> createState() =>
      _MosqueRegistrationScreenState();
}

class _MosqueRegistrationScreenState extends State<MosqueRegistrationScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final ScrollController _scrollController = ScrollController();

  // Tab 1: Daftarkan Masjid Baru
  final _newMosqueFormKey = GlobalKey<FormState>();
  final _adminNameController = TextEditingController();
  final _adminEmailController = TextEditingController();
  final _adminPhoneController = TextEditingController();
  final _adminPasswordController = TextEditingController();
  final _adminConfirmPasswordController = TextEditingController();

  final _mosqueNameController = TextEditingController();
  final _mosqueAddressController = TextEditingController();
  final _mosqueCityController = TextEditingController();
  final _mosqueProvinceController = TextEditingController(text: 'Jawa Timur');
  final _mosquePhoneController = TextEditingController();
  String _selectedMosqueType = 'Masjid Umum';

  bool _obscureNewPass = true;
  bool _obscureNewConfirm = true;

  // Tab 2: Ajukan Akses ke Masjid Terdaftar
  final _accessFormKey = GlobalKey<FormState>();
  final _applicantNameController = TextEditingController();
  final _applicantEmailController = TextEditingController();
  final _applicantPhoneController = TextEditingController();
  final _applicantPasswordController = TextEditingController();
  final _applicantNotesController = TextEditingController();
  final _mosqueSearchController = TextEditingController();

  String _applicantRoleTitle = 'Ketua Takmir';
  String? _selectedExistingMosqueId;
  String _mosqueSearchQuery = '';
  bool _obscureAccessPass = true;

  bool _isSubmitting = false;

  final List<String> _mosqueTypes = [
    'Masjid Umum',
    'Masjid Kampus',
    'Masjid Pesantren',
    'Masjid Perumahan',
    'Masjid Bersejarah',
    'Musholla / Langgar',
  ];

  final List<String> _takmirRoles = [
    'Ketua Takmir',
    'Sekretaris Takmir',
    'Bendahara Takmir',
    'Ketua Bidang Dakwah & Ibadah',
    'Pengurus Sarana & Prasarana',
    'Staf Operasional',
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    if (widget.appState.mosques.isNotEmpty) {
      _selectedExistingMosqueId = widget.appState.mosques.first.id;
    }
  }

  @override
  void dispose() {
    _tabController.dispose();
    _scrollController.dispose();
    _adminNameController.dispose();
    _adminEmailController.dispose();
    _adminPhoneController.dispose();
    _adminPasswordController.dispose();
    _adminConfirmPasswordController.dispose();
    _mosqueNameController.dispose();
    _mosqueAddressController.dispose();
    _mosqueCityController.dispose();
    _mosqueProvinceController.dispose();
    _mosquePhoneController.dispose();
    _applicantNameController.dispose();
    _applicantEmailController.dispose();
    _applicantPhoneController.dispose();
    _applicantPasswordController.dispose();
    _applicantNotesController.dispose();
    _mosqueSearchController.dispose();
    super.dispose();
  }

  List<MosqueModel> get _searchedMosques {
    if (_mosqueSearchQuery.trim().isEmpty) {
      return widget.appState.mosques;
    }
    return widget.appState.mosques.where((m) {
      final query = _mosqueSearchQuery.toLowerCase();
      return m.name.toLowerCase().contains(query) ||
          m.city.toLowerCase().contains(query) ||
          m.type.toLowerCase().contains(query);
    }).toList();
  }

  Future<void> _handleRegisterNewMosque() async {
    if (!(_newMosqueFormKey.currentState?.validate() ?? false)) return;

    if (_adminPasswordController.text != _adminConfirmPasswordController.text) {
      NotificationToast.showError(
        context,
        'Konfirmasi kata sandi tidak cocok.',
      );
      return;
    }

    setState(() => _isSubmitting = true);

    final res = await widget.appState.registerNewMosqueAndAdmin(
      mosqueName: _mosqueNameController.text,
      mosqueType: _selectedMosqueType,
      address: _mosqueAddressController.text,
      city: _mosqueCityController.text,
      province: _mosqueProvinceController.text,
      contactPhone: _mosquePhoneController.text.isNotEmpty
          ? _mosquePhoneController.text
          : _adminPhoneController.text,
      contactEmail: _adminEmailController.text,
      adminName: _adminNameController.text,
      adminEmail: _adminEmailController.text,
      adminPassword: _adminPasswordController.text,
      adminPhone: _adminPhoneController.text,
    );

    if (!mounted) return;
    setState(() => _isSubmitting = false);

    if (res['success'] == true) {
      _showRegistrationSuccessDialog(
        title: 'Pengajuan Pendaftaran Berhasil',
        message:
            'Data pendaftaran masjid "${_mosqueNameController.text}" dan akun pengelola atas nama "${_adminNameController.text}" telah dicatat.\n\nCatatan Integrasi: Pada tahap ini data tersimpan di state simulasi frontend. Verifikasi legalitas takmir dan penyimpanan permanen akan diproses oleh backend Node.js + MySQL di masa mendatang.',
        onProceed: () => widget.appState.openMosqueAdminLogin(),
      );
    } else {
      NotificationToast.showError(
        context,
        res['message'] as String? ?? 'Pendaftaran gagal.',
      );
    }
  }

  Future<void> _handleSubmitAccessRequest() async {
    if (!(_accessFormKey.currentState?.validate() ?? false)) return;

    if (_selectedExistingMosqueId == null) {
      NotificationToast.showError(
        context,
        'Pilih masjid yang diajukan terlebih dahulu.',
      );
      return;
    }

    setState(() => _isSubmitting = true);

    final res = await widget.appState.submitMosqueAccessRequest(
      applicantName: _applicantNameController.text,
      email: _applicantEmailController.text,
      phone: _applicantPhoneController.text,
      targetMosqueId: _selectedExistingMosqueId!,
      takmirRoleTitle: _applicantRoleTitle,
      notes: _applicantNotesController.text,
    );

    if (!mounted) return;
    setState(() => _isSubmitting = false);

    if (res['success'] == true) {
      _showRegistrationSuccessDialog(
        title: 'Pengajuan Akses Berhasil Dikirim',
        message:
            'Permintaan akses pengelolaan untuk "${res['mosqueName']}" atas nama "${_applicantNameController.text}" telah diajukan.\n\nPENTING: Hak akses administratif TIDAK diberikan secara otomatis. Permintaan Anda saat ini berstatus "Menunggu Verifikasi" dan memerlukan persetujuan dari Admin Platform atau pengurus takmir berwenang.',
        onProceed: () => widget.appState.openMosqueAdminLogin(),
      );
    } else {
      NotificationToast.showError(
        context,
        res['message'] as String? ?? 'Pengajuan gagal.',
      );
    }
  }

  void _showRegistrationSuccessDialog({
    required String title,
    required String message,
    required VoidCallback onProceed,
  }) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) {
        return AlertDialog(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          title: Row(
            children: [
              const Icon(
                Icons.check_circle_outline,
                color: AppColors.success,
                size: 26,
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  title,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),
          content: SingleChildScrollView(
            child: Text(
              message,
              style: const TextStyle(
                fontSize: 13,
                height: 1.5,
                color: AppColors.textPrimary,
              ),
            ),
          ),
          actions: [
            ElevatedButton(
              onPressed: () {
                Navigator.pop(context);
                onProceed();
              },
              child: const Text('Menuju Halaman Login'),
            ),
          ],
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDesktop = ResponsiveLayout.isDesktop(context);

    return Scaffold(
      backgroundColor: const Color(0xFFF1F5F9),
      body: Center(
        child: SingleChildScrollView(
          controller: _scrollController,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 32),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 680),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                // Navigasi Kembali
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    TextButton.icon(
                      onPressed: () => widget.appState.openMosqueAdminLogin(),
                      icon: const Icon(
                        Icons.arrow_back,
                        size: 16,
                        color: AppColors.textSecondary,
                      ),
                      label: const Text(
                        'Kembali ke Login Admin Masjid',
                        style: TextStyle(
                          color: AppColors.textSecondary,
                          fontSize: 13,
                        ),
                      ),
                    ),
                    TextButton(
                      onPressed: () =>
                          widget.appState.navigateTo(AppView.landing),
                      child: const Text(
                        'Beranda Utama',
                        style: TextStyle(fontSize: 13),
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 12),

                // Card Utama Registrasi
                CustomCard(
                  padding: EdgeInsets.all(isDesktop ? 36 : 22),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      // Header Identitas
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: AppColors.primary,
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: const Icon(
                              Icons.app_registration,
                              color: Colors.white,
                              size: 24,
                            ),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  AppConstants.appName,
                                  style: const TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.bold,
                                    color: AppColors.primary,
                                  ),
                                ),
                                const Text(
                                  'Portal Pendaftaran Masjid & Pengelola Takmir',
                                  style: TextStyle(
                                    fontSize: 11.5,
                                    color: AppColors.textSecondary,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),

                      const SizedBox(height: 20),

                      // Tab Switcher 2 Alur Pendaftaran
                      Container(
                        height: 44,
                        decoration: BoxDecoration(
                          color: AppColors.surfaceMuted,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: TabBar(
                          controller: _tabController,
                          indicatorSize: TabBarIndicatorSize.tab,
                          dividerColor: Colors.transparent,
                          indicator: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(8),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withValues(alpha: 0.05),
                                blurRadius: 4,
                                offset: const Offset(0, 1),
                              ),
                            ],
                          ),
                          labelColor: AppColors.primary,
                          unselectedLabelColor: AppColors.textSecondary,
                          labelStyle: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 12.5,
                          ),
                          tabs: const [
                            Tab(text: 'Daftarkan Masjid Baru'),
                            Tab(text: 'Ajukan Akses ke Masjid Terdaftar'),
                          ],
                        ),
                      ),

                      const SizedBox(height: 24),

                      // Tab View Contents
                      AnimatedBuilder(
                        animation: _tabController,
                        builder: (context, _) {
                          if (_tabController.index == 0) {
                            return _buildNewMosqueTab();
                          } else {
                            return _buildRequestAccessTab();
                          }
                        },
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  // --- TAB 1: FORM DAFTARKAN MASJID BARU ---
  Widget _buildNewMosqueTab() {
    return Form(
      key: _newMosqueFormKey,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _buildSectionHeader(
            '1. Data Pengelola Takmir Utama',
            Icons.person_outline,
          ),
          const SizedBox(height: 12),

          TextFormField(
            controller: _adminNameController,
            decoration: const InputDecoration(
              labelText: 'Nama Lengkap Pengelola *',
              hintText: 'Contoh: H. Abdul Rahman, S.Ag.',
              prefixIcon: Icon(Icons.badge_outlined, size: 20),
            ),
            validator: (val) => val == null || val.trim().isEmpty
                ? 'Nama pengelola wajib diisi'
                : null,
          ),
          const SizedBox(height: 12),

          Row(
            children: [
              Expanded(
                child: TextFormField(
                  controller: _adminEmailController,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(
                    labelText: 'Email Pengelola *',
                    hintText: 'nama@masjid.id',
                    prefixIcon: Icon(Icons.email_outlined, size: 20),
                  ),
                  validator: (val) {
                    if (val == null || val.trim().isEmpty) {
                      return 'Email wajib diisi';
                    }
                    if (!val.contains('@')) {
                      return 'Format email tidak valid';
                    }
                    return null;
                  },
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: TextFormField(
                  controller: _adminPhoneController,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(
                    labelText: 'No. WhatsApp / HP *',
                    hintText: '0812-3456-7890',
                    prefixIcon: Icon(Icons.phone_outlined, size: 20),
                  ),
                  validator: (val) => val == null || val.trim().isEmpty
                      ? 'Nomor HP wajib diisi'
                      : null,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          Row(
            children: [
              Expanded(
                child: TextFormField(
                  controller: _adminPasswordController,
                  obscureText: _obscureNewPass,
                  decoration: InputDecoration(
                    labelText: 'Kata Sandi *',
                    hintText: 'Minimal 6 karakter',
                    prefixIcon: const Icon(Icons.lock_outline, size: 20),
                    suffixIcon: IconButton(
                      icon: Icon(
                        _obscureNewPass
                            ? Icons.visibility_off
                            : Icons.visibility,
                        size: 18,
                      ),
                      onPressed: () =>
                          setState(() => _obscureNewPass = !_obscureNewPass),
                    ),
                  ),
                  validator: (val) {
                    if (val == null || val.isEmpty) {
                      return 'Kata sandi wajib diisi';
                    }
                    if (val.length < 6) {
                      return 'Minimal 6 karakter';
                    }
                    return null;
                  },
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: TextFormField(
                  controller: _adminConfirmPasswordController,
                  obscureText: _obscureNewConfirm,
                  decoration: InputDecoration(
                    labelText: 'Konfirmasi Sandi *',
                    hintText: 'Ulangi kata sandi',
                    prefixIcon: const Icon(Icons.lock_reset, size: 20),
                    suffixIcon: IconButton(
                      icon: Icon(
                        _obscureNewConfirm
                            ? Icons.visibility_off
                            : Icons.visibility,
                        size: 18,
                      ),
                      onPressed: () => setState(
                        () => _obscureNewConfirm = !_obscureNewConfirm,
                      ),
                    ),
                  ),
                  validator: (val) => val == null || val.isEmpty
                      ? 'Konfirmasi kata sandi wajib diisi'
                      : null,
                ),
              ),
            ],
          ),

          const SizedBox(height: 24),
          _buildSectionHeader(
            '2. Profil & Identitas Masjid',
            Icons.mosque_outlined,
          ),
          const SizedBox(height: 12),

          TextFormField(
            controller: _mosqueNameController,
            decoration: const InputDecoration(
              labelText: 'Nama Masjid *',
              hintText: 'Contoh: Masjid Agung Al-Muhajirin',
              prefixIcon: Icon(Icons.location_city, size: 20),
            ),
            validator: (val) => val == null || val.trim().isEmpty
                ? 'Nama masjid wajib diisi'
                : null,
          ),
          const SizedBox(height: 12),

          DropdownButtonFormField<String>(
            initialValue: _selectedMosqueType,
            decoration: const InputDecoration(
              labelText: 'Jenis / Karakteristik Masjid *',
              prefixIcon: Icon(Icons.category_outlined, size: 20),
              contentPadding: EdgeInsets.symmetric(
                horizontal: 14,
                vertical: 12,
              ),
            ),
            items: _mosqueTypes.map((t) {
              return DropdownMenuItem(
                value: t,
                child: Text(t, style: const TextStyle(fontSize: 13)),
              );
            }).toList(),
            onChanged: (val) {
              if (val != null) setState(() => _selectedMosqueType = val);
            },
          ),
          const SizedBox(height: 12),

          TextFormField(
            controller: _mosqueAddressController,
            decoration: const InputDecoration(
              labelText: 'Alamat Lengkap Masjid *',
              hintText: 'Jl. Ahmad Yani No. 100, Kelurahan, Kecamatan',
              prefixIcon: Icon(Icons.place_outlined, size: 20),
            ),
            validator: (val) => val == null || val.trim().isEmpty
                ? 'Alamat masjid wajib diisi'
                : null,
          ),
          const SizedBox(height: 12),

          Row(
            children: [
              Expanded(
                child: TextFormField(
                  controller: _mosqueCityController,
                  decoration: const InputDecoration(
                    labelText: 'Kota / Kabupaten *',
                    hintText: 'Kota Surabaya',
                    prefixIcon: Icon(Icons.map_outlined, size: 20),
                  ),
                  validator: (val) => val == null || val.trim().isEmpty
                      ? 'Kota wajib diisi'
                      : null,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: TextFormField(
                  controller: _mosqueProvinceController,
                  decoration: const InputDecoration(
                    labelText: 'Provinsi *',
                    hintText: 'Jawa Timur',
                    prefixIcon: Icon(Icons.public, size: 20),
                  ),
                  validator: (val) => val == null || val.trim().isEmpty
                      ? 'Provinsi wajib diisi'
                      : null,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          TextFormField(
            controller: _mosquePhoneController,
            decoration: const InputDecoration(
              labelText: 'Nomor Telepon Kantor / Sekretariat (Opsional)',
              hintText: '031-1234567',
              prefixIcon: Icon(Icons.contact_phone_outlined, size: 20),
            ),
          ),

          const SizedBox(height: 24),

          // Tombol Daftarkan Masjid
          ElevatedButton(
            onPressed: _isSubmitting ? null : _handleRegisterNewMosque,
            style: ElevatedButton.styleFrom(
              padding: const EdgeInsets.symmetric(vertical: 14),
            ),
            child: _isSubmitting
                ? const SizedBox(
                    height: 20,
                    width: 20,
                    child: CircularProgressIndicator(
                      strokeWidth: 2,
                      color: Colors.white,
                    ),
                  )
                : const Text(
                    'Daftarkan Masjid Baru & Buat Akun Takmir',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                  ),
          ),
        ],
      ),
    );
  }

  // --- TAB 2: FORM AJUKAN AKSES KE MASJID TERDAFTAR ---
  Widget _buildRequestAccessTab() {
    final searchedList = _searchedMosques;

    return Form(
      key: _accessFormKey,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _buildSectionHeader(
            '1. Pilih Masjid Terdaftar yang Ingin Dikelola',
            Icons.search,
          ),
          const SizedBox(height: 8),
          const Text(
            'Daftar masjid diambil secara dinamis dari sistem. Cari nama atau kota masjid Anda:',
            style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
          ),
          const SizedBox(height: 10),

          // Kotak Pencarian Masjid Dinamis
          TextField(
            controller: _mosqueSearchController,
            decoration: InputDecoration(
              hintText: 'Ketik nama masjid atau kota...',
              prefixIcon: const Icon(Icons.search, size: 20),
              suffixIcon: _mosqueSearchQuery.isNotEmpty
                  ? IconButton(
                      icon: const Icon(Icons.clear, size: 18),
                      onPressed: () {
                        setState(() {
                          _mosqueSearchController.clear();
                          _mosqueSearchQuery = '';
                        });
                      },
                    )
                  : null,
              contentPadding: const EdgeInsets.symmetric(
                horizontal: 14,
                vertical: 10,
              ),
            ),
            onChanged: (val) {
              setState(() => _mosqueSearchQuery = val);
            },
          ),
          const SizedBox(height: 12),

          // Dynamic Mosque Selector / Empty State
          if (searchedList.isEmpty)
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppColors.surfaceMuted,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: AppColors.border),
              ),
              child: Column(
                children: [
                  const Icon(
                    Icons.info_outline,
                    color: AppColors.textSecondary,
                    size: 24,
                  ),
                  const SizedBox(height: 6),
                  Text(
                    'Tidak ditemukan masjid dengan kata kunci "$_mosqueSearchQuery".',
                    style: const TextStyle(
                      fontSize: 12,
                      color: AppColors.textSecondary,
                    ),
                  ),
                  const SizedBox(height: 8),
                  TextButton(
                    onPressed: () => _tabController.animateTo(0),
                    child: const Text(
                      'Daftarkan Masjid Baru di Tab Sebelah →',
                      style: TextStyle(fontSize: 12),
                    ),
                  ),
                ],
              ),
            )
          else
            DropdownButtonFormField<String>(
              key: ValueKey(_selectedExistingMosqueId ?? 'none'),
              initialValue:
                  searchedList.any((m) => m.id == _selectedExistingMosqueId)
                  ? _selectedExistingMosqueId
                  : searchedList.first.id,
              decoration: const InputDecoration(
                labelText: 'Pilih Masjid yang Dituju *',
                prefixIcon: Icon(
                  Icons.mosque,
                  color: AppColors.primary,
                  size: 20,
                ),
              ),
              items: searchedList.map((m) {
                return DropdownMenuItem<String>(
                  value: m.id,
                  child: Text(
                    '${m.name} (${m.type}) — ${m.city}',
                    style: const TextStyle(fontSize: 13),
                    overflow: TextOverflow.ellipsis,
                  ),
                );
              }).toList(),
              onChanged: (val) {
                if (val != null) {
                  setState(() => _selectedExistingMosqueId = val);
                }
              },
            ),

          const SizedBox(height: 24),
          _buildSectionHeader('2. Data Pemohon Akses', Icons.badge_outlined),
          const SizedBox(height: 12),

          TextFormField(
            controller: _applicantNameController,
            decoration: const InputDecoration(
              labelText: 'Nama Lengkap Pemohon *',
              hintText: 'Contoh: Ahmad Zakaria',
              prefixIcon: Icon(Icons.person_outline, size: 20),
            ),
            validator: (val) => val == null || val.trim().isEmpty
                ? 'Nama pemohon wajib diisi'
                : null,
          ),
          const SizedBox(height: 12),

          Row(
            children: [
              Expanded(
                child: TextFormField(
                  controller: _applicantEmailController,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(
                    labelText: 'Email Pemohon *',
                    hintText: 'email@domain.com',
                    prefixIcon: Icon(Icons.email_outlined, size: 20),
                  ),
                  validator: (val) {
                    if (val == null || val.trim().isEmpty) {
                      return 'Email wajib diisi';
                    }
                    if (!val.contains('@')) {
                      return 'Format email tidak valid';
                    }
                    return null;
                  },
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: TextFormField(
                  controller: _applicantPhoneController,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(
                    labelText: 'No. WhatsApp *',
                    hintText: '0812-xxxx-xxxx',
                    prefixIcon: Icon(Icons.phone_outlined, size: 20),
                  ),
                  validator: (val) => val == null || val.trim().isEmpty
                      ? 'Nomor WhatsApp wajib diisi'
                      : null,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          DropdownButtonFormField<String>(
            initialValue: _applicantRoleTitle,
            decoration: const InputDecoration(
              labelText: 'Jabatan dalam Takmir *',
              prefixIcon: Icon(Icons.assignment_ind_outlined, size: 20),
            ),
            items: _takmirRoles.map((r) {
              return DropdownMenuItem(
                value: r,
                child: Text(r, style: const TextStyle(fontSize: 13)),
              );
            }).toList(),
            onChanged: (val) {
              if (val != null) setState(() => _applicantRoleTitle = val);
            },
          ),
          const SizedBox(height: 12),

          TextFormField(
            controller: _applicantPasswordController,
            obscureText: _obscureAccessPass,
            decoration: InputDecoration(
              labelText: 'Buat Kata Sandi Akun *',
              hintText: 'Minimal 6 karakter',
              prefixIcon: const Icon(Icons.lock_outline, size: 20),
              suffixIcon: IconButton(
                icon: Icon(
                  _obscureAccessPass ? Icons.visibility_off : Icons.visibility,
                  size: 18,
                ),
                onPressed: () =>
                    setState(() => _obscureAccessPass = !_obscureAccessPass),
              ),
            ),
            validator: (val) =>
                val == null || val.length < 6 ? 'Minimal 6 karakter' : null,
          ),
          const SizedBox(height: 12),

          TextFormField(
            controller: _applicantNotesController,
            maxLines: 2,
            decoration: const InputDecoration(
              labelText: 'Catatan Pengajuan / Keterangan Penugasan (Opsional)',
              hintText:
                  'Sebutkan nomor SK Takmir atau pengurus yang mereferensikan...',
              prefixIcon: Icon(Icons.note_alt_outlined, size: 20),
            ),
          ),

          const SizedBox(height: 16),

          // Peringatan Keamanan Akses
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: const Color(0xFFFEF3C7),
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: const Color(0xFFFDE68A)),
            ),
            child: const Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(
                  Icons.warning_amber_rounded,
                  size: 18,
                  color: Color(0xFFB45309),
                ),
                SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Kewenangan akses tidak langsung diberikan secara otomatis saat Anda memilih nama masjid. Permintaan akan ditinjau dan divalidasi oleh Admin Platform atau Ketua Takmir masjid terkait.',
                    style: TextStyle(
                      fontSize: 11.5,
                      color: Color(0xFF92400E),
                      height: 1.4,
                    ),
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Tombol Kirim Pengajuan Akses
          ElevatedButton(
            onPressed: _isSubmitting ? null : _handleSubmitAccessRequest,
            style: ElevatedButton.styleFrom(
              padding: const EdgeInsets.symmetric(vertical: 14),
            ),
            child: _isSubmitting
                ? const SizedBox(
                    height: 20,
                    width: 20,
                    child: CircularProgressIndicator(
                      strokeWidth: 2,
                      color: Colors.white,
                    ),
                  )
                : const Text(
                    'Kirim Permohonan Akses Pengelolaan',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionHeader(String title, IconData icon) {
    return Row(
      children: [
        Icon(icon, size: 18, color: AppColors.primary),
        const SizedBox(width: 8),
        Text(
          title,
          style: const TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.bold,
            color: AppColors.textPrimary,
          ),
        ),
      ],
    );
  }
}
