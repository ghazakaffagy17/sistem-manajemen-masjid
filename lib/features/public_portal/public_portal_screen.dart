import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import '../../core/utils/date_formatter.dart';
import '../../core/utils/responsive_layout.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/notification_toast.dart';
import '../../core/widgets/status_badge.dart';
import '../../models/user_model.dart';
import '../../services/app_state.dart';

/// Halaman Portal Publik / Jemaah (Tanpa Login)
class PublicPortalScreen extends StatefulWidget {
  final AppState appState;

  const PublicPortalScreen({super.key, required this.appState});

  @override
  State<PublicPortalScreen> createState() => _PublicPortalScreenState();
}

class _PublicPortalScreenState extends State<PublicPortalScreen> {
  int _activeTab =
      0; // 0: Beranda, 1: Profil, 2: Kegiatan, 3: Pengumuman, 4: Kontak & Infaq
  final TextEditingController _activitySearchController =
      TextEditingController();
  String _activitySearchQuery = '';

  @override
  void dispose() {
    _activitySearchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final mosque = widget.appState.selectedMosque;
    final isDesktop = ResponsiveLayout.isDesktop(context);

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      body: Column(
        children: [
          // Navbar Publik
          _buildPublicNavbar(context, isDesktop),

          // Area Konten Utama
          Expanded(
            child: SingleChildScrollView(
              child: Column(
                children: [
                  // Hero Header Banner Masjid
                  _buildHeroBanner(mosque),

                  // Jadwal Shalat Harian
                  _buildPrayerTimesBar(),

                  // Navigasi Tab Publik
                  _buildTabBarContainer(),

                  // Konten Tab
                  Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 24,
                      vertical: 20,
                    ),
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 1100),
                      child: _buildTabContent(),
                    ),
                  ),

                  // Footer Publik
                  _buildFooter(mosque),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPublicNavbar(BuildContext context, bool isDesktop) {
    return Container(
      height: 68,
      padding: const EdgeInsets.symmetric(horizontal: 24),
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(bottom: BorderSide(color: AppColors.border, width: 1)),
      ),
      child: Row(
        children: [
          // Logo & Nama
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: AppColors.primary,
              borderRadius: BorderRadius.circular(10),
            ),
            child: const Icon(Icons.mosque, color: Colors.white, size: 20),
          ),
          const SizedBox(width: 12),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                AppConstants.appShortName,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: AppColors.primary,
                  letterSpacing: 0.5,
                ),
              ),
              const Text(
                'Portal Informasi Jemaah',
                style: TextStyle(fontSize: 10, color: AppColors.textSecondary),
              ),
            ],
          ),

          const Spacer(),

          // Pemilih Masjid di Portal Publik
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              color: AppColors.surfaceMuted,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: AppColors.border),
            ),
            child: DropdownButtonHideUnderline(
              child: DropdownButton<String>(
                value: widget.appState.selectedMosqueId,
                isDense: true,
                items: widget.appState.mosques.map((m) {
                  return DropdownMenuItem<String>(
                    value: m.id,
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(
                          Icons.place,
                          size: 14,
                          color: AppColors.primary,
                        ),
                        const SizedBox(width: 6),
                        Text(
                          m.name,
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  );
                }).toList(),
                onChanged: (newId) {
                  if (newId != null) {
                    widget.appState.setSelectedMosque(newId);
                  }
                },
              ),
            ),
          ),

          const SizedBox(width: 16),

          // Tombol Kembali ke Beranda & Login Pengurus
          OutlinedButton.icon(
            onPressed: () => widget.appState.navigateTo(AppView.landing),
            icon: const Icon(Icons.arrow_back, size: 15),
            label: const Text('Beranda', style: TextStyle(fontSize: 12.5)),
            style: OutlinedButton.styleFrom(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            ),
          ),
          const SizedBox(width: 8),
          ElevatedButton.icon(
            onPressed: () => widget.appState.openMosqueAdminLogin(),
            icon: const Icon(Icons.lock_outline, size: 15),
            label: const Text(
              'Login Pengurus',
              style: TextStyle(fontSize: 12.5),
            ),
            style: ElevatedButton.styleFrom(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHeroBanner(mosque) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 40),
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          colors: [AppColors.primaryDark, AppColors.primary],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1100),
          child: Column(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 4,
                ),
                decoration: BoxDecoration(
                  color: AppColors.accent,
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  mosque.type,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 11,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
              const SizedBox(height: 12),
              Text(
                mosque.name,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 28,
                  fontWeight: FontWeight.bold,
                  letterSpacing: -0.5,
                ),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(
                    Icons.location_on,
                    size: 16,
                    color: AppColors.accentLight,
                  ),
                  const SizedBox(width: 4),
                  Text(
                    '${mosque.address}, ${mosque.city}',
                    style: const TextStyle(
                      color: Color(0xFFE2E8F0),
                      fontSize: 13,
                    ),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
              const SizedBox(height: 14),
              ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 700),
                child: Text(
                  mosque.description,
                  style: const TextStyle(
                    color: Color(0xFFCBD5E1),
                    fontSize: 13,
                    height: 1.4,
                  ),
                  textAlign: TextAlign.center,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildPrayerTimesBar() {
    return Container(
      width: double.infinity,
      color: AppColors.sidebarSurface,
      padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 24),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 900),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _buildPrayerItem('Subuh', '04:12 WIB'),
              _buildPrayerItem('Terbit', '05:28 WIB'),
              _buildPrayerItem('Dzuhur', '11:35 WIB'),
              _buildPrayerItem('Ashar', '14:48 WIB'),
              _buildPrayerItem('Maghrib', '17:42 WIB', isNext: true),
              _buildPrayerItem('Isya', '18:52 WIB'),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildPrayerItem(String prayer, String time, {bool isNext = false}) {
    return Column(
      children: [
        Text(
          prayer,
          style: TextStyle(
            color: isNext ? AppColors.accent : Colors.white70,
            fontSize: 11,
            fontWeight: isNext ? FontWeight.bold : FontWeight.normal,
          ),
        ),
        const SizedBox(height: 2),
        Text(
          time,
          style: TextStyle(
            color: isNext ? Colors.white : const Color(0xFFE2E8F0),
            fontSize: 13,
            fontWeight: isNext ? FontWeight.bold : FontWeight.w500,
          ),
        ),
      ],
    );
  }

  Widget _buildTabBarContainer() {
    final tabs = [
      'Beranda',
      'Profil Masjid',
      'Jadwal Kegiatan',
      'Pengumuman',
      'Kontak & Infaq',
    ];

    return Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(bottom: BorderSide(color: AppColors.border, width: 1)),
      ),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1100),
          child: SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(tabs.length, (idx) {
                final isSelected = _activeTab == idx;
                return InkWell(
                  onTap: () => setState(() => _activeTab = idx),
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 24,
                      vertical: 16,
                    ),
                    decoration: BoxDecoration(
                      border: Border(
                        bottom: BorderSide(
                          color: isSelected
                              ? AppColors.primary
                              : Colors.transparent,
                          width: 3,
                        ),
                      ),
                    ),
                    child: Text(
                      tabs[idx],
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: isSelected
                            ? FontWeight.bold
                            : FontWeight.w500,
                        color: isSelected
                            ? AppColors.primary
                            : AppColors.textSecondary,
                      ),
                    ),
                  ),
                );
              }),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildTabContent() {
    switch (_activeTab) {
      case 0:
        return _buildHomeTab();
      case 1:
        return _buildProfileTab();
      case 2:
        return _buildActivitiesTab();
      case 3:
        return _buildAnnouncementsTab();
      case 4:
        return _buildContactTab();
      default:
        return _buildHomeTab();
    }
  }

  // --- Tab 1: Beranda ---
  Widget _buildHomeTab() {
    final publicActivities = widget.appState.selectedMosqueActivities
        .where((a) => a.isPublic)
        .toList();
    final announcements = widget.appState.selectedMosqueAnnouncements;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Ringkasan Pengumuman Terkini
        if (announcements.isNotEmpty) ...[
          const Text(
            'Warta & Informasi Terkini',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 12),
          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: announcements.length > 2 ? 2 : announcements.length,
            separatorBuilder: (context, index) => const SizedBox(height: 12),
            itemBuilder: (context, index) {
              final ann = announcements[index];
              return Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppColors.border),
                ),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: AppColors.primaryContainer,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: const Icon(
                        Icons.campaign,
                        color: AppColors.primary,
                        size: 22,
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                ann.title,
                                style: const TextStyle(
                                  fontWeight: FontWeight.bold,
                                  fontSize: 14,
                                ),
                              ),
                              Text(
                                DateFormatter.formatShortDate(ann.date),
                                style: const TextStyle(
                                  fontSize: 11,
                                  color: AppColors.textMuted,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 4),
                          Text(
                            ann.content,
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppColors.textSecondary,
                              height: 1.4,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
          const SizedBox(height: 28),
        ],

        // Agenda Kajian Terdekat
        const Text(
          'Jadwal Kegiatan & Dakwah Terdekat',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            color: AppColors.textPrimary,
          ),
        ),
        const SizedBox(height: 12),

        if (publicActivities.isEmpty)
          const CustomCard(
            child: Center(
              child: Padding(
                padding: EdgeInsets.all(24.0),
                child: Text(
                  'Belum ada agenda kajian terdekat.',
                  style: TextStyle(color: AppColors.textMuted),
                ),
              ),
            ),
          )
        else
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              crossAxisSpacing: 16,
              mainAxisSpacing: 16,
              mainAxisExtent: 170,
            ),
            itemCount: publicActivities.length > 4
                ? 4
                : publicActivities.length,
            itemBuilder: (context, index) {
              final act = publicActivities[index];

              return Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppColors.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 3,
                          ),
                          decoration: BoxDecoration(
                            color: AppColors.primaryContainer,
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: Text(
                            act.category,
                            style: const TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                              color: AppColors.primary,
                            ),
                          ),
                        ),
                        Text(
                          DateFormatter.formatShortDate(act.date),
                          style: const TextStyle(
                            fontSize: 11,
                            color: AppColors.textMuted,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(
                      act.title,
                      style: const TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 14,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Penceramah: ${act.speaker}',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const Spacer(),
                    Row(
                      children: [
                        const Icon(
                          Icons.access_time,
                          size: 14,
                          color: AppColors.textMuted,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          act.time,
                          style: const TextStyle(
                            fontSize: 11,
                            color: AppColors.textSecondary,
                          ),
                        ),
                        const SizedBox(width: 12),
                        const Icon(
                          Icons.place_outlined,
                          size: 14,
                          color: AppColors.textMuted,
                        ),
                        const SizedBox(width: 4),
                        Expanded(
                          child: Text(
                            act.location,
                            style: const TextStyle(
                              fontSize: 11,
                              color: AppColors.textSecondary,
                            ),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              );
            },
          ),
      ],
    );
  }

  // --- Tab 2: Profil Masjid ---
  Widget _buildProfileTab() {
    final mosque = widget.appState.selectedMosque;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        CustomCard(
          title: 'Sejarah & Profil Singkat',
          subtitle: 'Berdiri sejak tahun ${mosque.foundedYear}',
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                mosque.description,
                style: const TextStyle(
                  fontSize: 14,
                  color: AppColors.textSecondary,
                  height: 1.6,
                ),
              ),
              const SizedBox(height: 16),
              const Divider(color: AppColors.border),
              const SizedBox(height: 12),
              _buildProfileDetailRow('Nama Lembaga', mosque.name),
              _buildProfileDetailRow('Klasifikasi', mosque.type),
              _buildProfileDetailRow(
                'Alamat',
                '${mosque.address}, ${mosque.city}, ${mosque.province}',
              ),
              _buildProfileDetailRow('Ketua Takmir', mosque.takmirLeader),
              _buildProfileDetailRow('Kontak Resmi', mosque.phone),
              _buildProfileDetailRow('Email Takmir', mosque.email),
              _buildProfileDetailRow('Situs Web', mosque.website),
            ],
          ),
        ),
      ],
    );
  }

  // --- Tab 3: Jadwal & Daftar Kegiatan ---
  Widget _buildActivitiesTab() {
    final activities = widget.appState.selectedMosqueActivities
        .where((a) => a.isPublic)
        .where((a) {
          return a.title.toLowerCase().contains(
                _activitySearchQuery.toLowerCase(),
              ) ||
              a.speaker.toLowerCase().contains(
                _activitySearchQuery.toLowerCase(),
              );
        })
        .toList();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Expanded(
              child: TextField(
                controller: _activitySearchController,
                onChanged: (val) => setState(() => _activitySearchQuery = val),
                decoration: const InputDecoration(
                  hintText: 'Cari kajian, tema ceramah, atau ustadz...',
                  prefixIcon: Icon(Icons.search, size: 20),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),
        if (activities.isEmpty)
          const CustomCard(
            child: Center(
              child: Padding(
                padding: EdgeInsets.all(24.0),
                child: Text(
                  'Tidak ada kegiatan yang ditemukan.',
                  style: TextStyle(color: AppColors.textMuted),
                ),
              ),
            ),
          )
        else
          ListView.separated(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: activities.length,
            separatorBuilder: (context, index) => const SizedBox(height: 12),
            itemBuilder: (context, index) {
              final act = activities[index];

              return Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppColors.border),
                ),
                child: Row(
                  children: [
                    Container(
                      width: 56,
                      height: 56,
                      decoration: BoxDecoration(
                        color: AppColors.primaryContainer,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            '${act.date.day}',
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.bold,
                              color: AppColors.primary,
                            ),
                          ),
                          Text(
                            DateFormatter.formatShortDate(
                              act.date,
                            ).split(' ')[1],
                            style: const TextStyle(
                              fontSize: 11,
                              color: AppColors.primary,
                            ),
                          ),
                        ],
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
                                act.title,
                                style: const TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.bold,
                                  color: AppColors.textPrimary,
                                ),
                              ),
                              const SizedBox(width: 8),
                              StatusBadge(
                                label: act.category,
                                type: BadgeType.info,
                                isDense: true,
                              ),
                            ],
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Narasumber: ${act.speaker} • Sasaran: ${act.targetAudience}',
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppColors.textSecondary,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            '${act.time} • Bertempat di ${act.location}',
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppColors.textMuted,
                            ),
                          ),
                          if (act.description.isNotEmpty) ...[
                            const SizedBox(height: 6),
                            Text(
                              act.description,
                              style: const TextStyle(
                                fontSize: 12,
                                color: AppColors.textSecondary,
                              ),
                            ),
                          ],
                        ],
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
      ],
    );
  }

  // --- Tab 4: Pengumuman ---
  Widget _buildAnnouncementsTab() {
    final announcements = widget.appState.selectedMosqueAnnouncements;

    if (announcements.isEmpty) {
      return const CustomCard(
        child: Center(
          child: Padding(
            padding: EdgeInsets.all(24.0),
            child: Text(
              'Belum ada pengumuman jemaah saat ini.',
              style: TextStyle(color: AppColors.textMuted),
            ),
          ),
        ),
      );
    }

    return ListView.separated(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: announcements.length,
      separatorBuilder: (context, index) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        final ann = announcements[index];

        return Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(
              color: ann.isPinned
                  ? AppColors.warning.withValues(alpha: 0.5)
                  : AppColors.border,
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      if (ann.isPinned) ...[
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 6,
                            vertical: 2,
                          ),
                          margin: const EdgeInsets.only(right: 6),
                          decoration: BoxDecoration(
                            color: AppColors.warningLight,
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: const Text(
                            'DISEMATKAN',
                            style: TextStyle(
                              fontSize: 9,
                              fontWeight: FontWeight.bold,
                              color: AppColors.warning,
                            ),
                          ),
                        ),
                      ],
                      Text(
                        ann.title,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          color: AppColors.textPrimary,
                        ),
                      ),
                    ],
                  ),
                  Text(
                    DateFormatter.formatFullDate(ann.date),
                    style: const TextStyle(
                      fontSize: 11,
                      color: AppColors.textMuted,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                ann.content,
                style: const TextStyle(
                  fontSize: 13,
                  color: AppColors.textSecondary,
                  height: 1.5,
                ),
              ),
              const SizedBox(height: 12),
              Text(
                'Diterbitkan oleh: ${ann.author}',
                style: const TextStyle(
                  fontSize: 11,
                  color: AppColors.textMuted,
                  fontStyle: FontStyle.italic,
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  // --- Tab 5: Informasi Kontak & Infaq ---
  Widget _buildContactTab() {
    final mosque = widget.appState.selectedMosque;

    return Column(
      children: [
        CustomCard(
          title: 'Rekening Resmi Donasi, Infaq & Sedekah',
          subtitle:
              'Salurkan kepedulian Anda untuk kemakmuran masjid dan dakwah umat',
          child: Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: AppColors.primaryContainer,
              borderRadius: BorderRadius.circular(10),
              border: Border.all(
                color: AppColors.primary.withValues(alpha: 0.3),
              ),
            ),
            child: Row(
              children: [
                const Icon(
                  Icons.account_balance,
                  color: AppColors.primary,
                  size: 36,
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        mosque.bankName,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          color: AppColors.primary,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Nomor Rekening: ${mosque.bankAccount}',
                        style: const TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 1,
                        ),
                      ),
                      Text(
                        'Atas Nama: Kas ${mosque.name}',
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
                ElevatedButton.icon(
                  onPressed: () {
                    NotificationToast.showSuccess(
                      context,
                      'Nomor rekening ${mosque.bankAccount} berhasil disalin!',
                    );
                  },
                  icon: const Icon(Icons.copy, size: 16),
                  label: const Text('Salin Rekening'),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 20),
        CustomCard(
          title: 'Sekretariat Takmir & Layanan Jemaah',
          subtitle:
              'Kunjungi atau hubungi pengurus masjid untuk informasi lebih lanjut',
          child: Column(
            children: [
              _buildProfileDetailRow(
                'Alamat Sekretariat',
                '${mosque.address}, ${mosque.city}',
              ),
              _buildProfileDetailRow('Telepon / WhatsApp', mosque.phone),
              _buildProfileDetailRow('Email', mosque.email),
              _buildProfileDetailRow('Ketua Takmir', mosque.takmirLeader),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildProfileDetailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 160,
            child: Text(
              label,
              style: const TextStyle(color: AppColors.textMuted, fontSize: 13),
            ),
          ),
          Expanded(
            child: Text(
              value.isNotEmpty ? value : '-',
              style: const TextStyle(
                color: AppColors.textPrimary,
                fontSize: 13,
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFooter(mosque) {
    return Container(
      width: double.infinity,
      color: AppColors.sidebarBackground,
      padding: const EdgeInsets.symmetric(vertical: 30, horizontal: 24),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1100),
          child: Column(
            children: [
              Text(
                '${mosque.name} • Didukung oleh ${AppConstants.appName}',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 13,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 6),
              const Text(
                'Arsitektur Modular Bebas Tier • Pengembangan Tugas Akhir Sistem Manajemen Masjid Berbasis Web',
                style: TextStyle(color: AppColors.textMuted, fontSize: 11),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 10),
              TextButton(
                onPressed: () {
                  widget.appState.setRole(UserRole.adminPlatform);
                },
                child: const Text(
                  'Masuk sebagai Admin Platform',
                  style: TextStyle(color: AppColors.accent, fontSize: 12),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
