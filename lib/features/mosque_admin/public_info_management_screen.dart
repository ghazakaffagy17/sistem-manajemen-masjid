import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/utils/date_formatter.dart';
import '../../core/widgets/confirmation_dialog.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/empty_state_view.dart';
import '../../core/widgets/notification_toast.dart';
import '../../core/widgets/status_badge.dart';
import '../../models/announcement_model.dart';
import '../../services/app_state.dart';
import 'announcement_form_dialog.dart';

/// Halaman Manajemen Informasi Publik & Warta Jemaah (Admin Masjid)
class PublicInfoManagementScreen extends StatefulWidget {
  final AppState appState;

  const PublicInfoManagementScreen({super.key, required this.appState});

  @override
  State<PublicInfoManagementScreen> createState() =>
      _PublicInfoManagementScreenState();
}

class _PublicInfoManagementScreenState extends State<PublicInfoManagementScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  void _openAddAnnouncement() async {
    final result = await AnnouncementFormDialog.show(
      context,
      mosqueId: widget.appState.selectedMosqueId,
    );
    if (result != null && mounted) {
      await widget.appState.addAnnouncement(result);
      if (mounted) {
        NotificationToast.showSuccess(
          context,
          'Pengumuman "${result.title}" berhasil diterbitkan.',
        );
      }
    }
  }

  void _openEditAnnouncement(AnnouncementModel ann) async {
    final result = await AnnouncementFormDialog.show(
      context,
      announcement: ann,
      mosqueId: widget.appState.selectedMosqueId,
    );
    if (result != null && mounted) {
      await widget.appState.updateAnnouncement(result);
      if (mounted) {
        NotificationToast.showSuccess(
          context,
          'Pengumuman berhasil diperbarui.',
        );
      }
    }
  }

  void _deleteAnnouncement(AnnouncementModel ann) async {
    final confirm = await ConfirmationDialog.show(
      context,
      title: 'Hapus Pengumuman',
      message: 'Apakah Anda yakin ingin menghapus warta "${ann.title}"?',
      confirmLabel: 'Hapus Pengumuman',
      isDestructive: true,
    );

    if (confirm && mounted) {
      await widget.appState.deleteAnnouncement(ann.id);
      if (mounted) {
        NotificationToast.showWarning(context, 'Pengumuman telah dihapus.');
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final mosque = widget.appState.selectedMosque;
    final announcements = widget.appState.selectedMosqueAnnouncements;
    final publicActivities = widget.appState.selectedMosqueActivities
        .where((a) => a.isPublic)
        .toList();

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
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
                    'Informasi Publik & Warta Jemaah (${mosque.name})',
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Kelola pengumuman resmi dan kegiatan yang dapat diakses publik tanpa login.',
                    style: TextStyle(
                      fontSize: 13,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
              Row(
                children: [
                  OutlinedButton.icon(
                    onPressed: () {
                      widget.appState.enterAsGuest(
                        mosqueId: widget.appState.selectedMosqueId,
                      );
                      NotificationToast.showInfo(
                        context,
                        'Membuka pratinjau portal web publik...',
                      );
                    },
                    icon: const Icon(Icons.open_in_new, size: 16),
                    label: const Text('Buka Portal Publik'),
                  ),
                  const SizedBox(width: 10),
                  ElevatedButton.icon(
                    onPressed: _openAddAnnouncement,
                    icon: const Icon(Icons.add, size: 18),
                    label: const Text('Buat Pengumuman'),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 20),

          // Tab Bar Navigasi Sub-Konten
          Container(
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: AppColors.border),
            ),
            child: TabBar(
              controller: _tabController,
              labelColor: AppColors.primary,
              unselectedLabelColor: AppColors.textSecondary,
              indicatorColor: AppColors.primary,
              indicatorWeight: 3,
              tabs: [
                Tab(
                  icon: const Icon(Icons.campaign_outlined, size: 18),
                  text: 'Papan Pengumuman (${announcements.length})',
                ),
                Tab(
                  icon: const Icon(Icons.event_outlined, size: 18),
                  text: 'Kegiatan Terpublikasi (${publicActivities.length})',
                ),
                const Tab(
                  icon: Icon(Icons.preview_outlined, size: 18),
                  text: 'Pratinjau Informasi Publik',
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Tab Content
          SizedBox(
            height: 520,
            child: TabBarView(
              controller: _tabController,
              children: [
                _buildAnnouncementsTab(announcements),
                _buildPublicActivitiesTab(publicActivities),
                _buildPublicPreviewTab(mosque),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAnnouncementsTab(List<AnnouncementModel> announcements) {
    if (announcements.isEmpty) {
      return const CustomCard(
        child: EmptyStateView(
          icon: Icons.campaign_outlined,
          title: 'Belum Ada Pengumuman',
          message:
              'Buat pengumuman pertama Anda untuk menginformasikan agenda ibadah kepada jemaah.',
        ),
      );
    }

    return ListView.separated(
      itemCount: announcements.length,
      separatorBuilder: (context, index) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        final ann = announcements[index];

        return Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(
              color: ann.isPinned
                  ? AppColors.warning.withValues(alpha: 0.5)
                  : AppColors.border,
              width: ann.isPinned ? 1.5 : 1.0,
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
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
                      size: 20,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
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
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 6,
                                vertical: 2,
                              ),
                              decoration: BoxDecoration(
                                color: AppColors.surfaceMuted,
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: Text(
                                ann.category,
                                style: const TextStyle(
                                  fontSize: 10,
                                  color: AppColors.textSecondary,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ),
                            const Spacer(),
                            Text(
                              DateFormatter.formatFullDate(ann.date),
                              style: const TextStyle(
                                fontSize: 11,
                                color: AppColors.textMuted,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text(
                          ann.title,
                          style: const TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.bold,
                            color: AppColors.textPrimary,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Padding(
                padding: const EdgeInsets.only(left: 40.0),
                child: Text(
                  ann.content,
                  style: const TextStyle(
                    fontSize: 13,
                    color: AppColors.textSecondary,
                    height: 1.4,
                  ),
                ),
              ),
              const SizedBox(height: 12),
              const Divider(height: 1, color: AppColors.borderLight),
              const SizedBox(height: 8),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Padding(
                    padding: const EdgeInsets.only(left: 40.0),
                    child: Text(
                      'Diterbitkan oleh: ${ann.author}',
                      style: const TextStyle(
                        fontSize: 11,
                        color: AppColors.textMuted,
                      ),
                    ),
                  ),
                  Row(
                    children: [
                      TextButton.icon(
                        onPressed: () =>
                            widget.appState.togglePinAnnouncement(ann.id),
                        icon: Icon(
                          ann.isPinned
                              ? Icons.push_pin
                              : Icons.push_pin_outlined,
                          size: 16,
                        ),
                        label: Text(
                          ann.isPinned ? 'Lepas Sematan' : 'Sematkan',
                        ),
                      ),
                      IconButton(
                        icon: const Icon(
                          Icons.edit_outlined,
                          size: 18,
                          color: AppColors.warning,
                        ),
                        tooltip: 'Edit Pengumuman',
                        onPressed: () => _openEditAnnouncement(ann),
                      ),
                      IconButton(
                        icon: const Icon(
                          Icons.delete_outline,
                          size: 18,
                          color: AppColors.danger,
                        ),
                        tooltip: 'Hapus Pengumuman',
                        onPressed: () => _deleteAnnouncement(ann),
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildPublicActivitiesTab(List publicActivities) {
    if (publicActivities.isEmpty) {
      return const CustomCard(
        child: EmptyStateView(
          icon: Icons.event_available,
          title: 'Tidak Ada Kegiatan Terpublikasi',
          message:
              'Buka menu Kegiatan dan aktifkan tombol "Tampil di Portal Publik" untuk mempublikasikan agenda.',
        ),
      );
    }

    return ListView.separated(
      itemCount: publicActivities.length,
      separatorBuilder: (context, index) => const SizedBox(height: 10),
      itemBuilder: (context, index) {
        final act = publicActivities[index];
        return Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: AppColors.border),
          ),
          child: Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: AppColors.primaryContainer,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      '${act.date.day}',
                      style: const TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 16,
                        color: AppColors.primary,
                      ),
                    ),
                    Text(
                      DateFormatter.formatShortDate(act.date).split(' ')[1],
                      style: const TextStyle(
                        fontSize: 10,
                        color: AppColors.primary,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(
                          act.title,
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 14,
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
                      '${act.time} • ${act.speaker} • ${act.location}',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                    ),
                  ],
                ),
              ),
              const StatusBadge(
                label: 'Tampil di Publik',
                type: BadgeType.success,
                isDense: true,
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildPublicPreviewTab(mosque) {
    return CustomCard(
      title: 'Pratinjau Halaman Informasi Publik',
      subtitle:
          'Tampilan profil yang akan dilihat jemaah pada portal publik tanpa autentikasi login',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppColors.surfaceMuted,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: AppColors.border),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    const Icon(
                      Icons.mosque,
                      color: AppColors.primary,
                      size: 28,
                    ),
                    const SizedBox(width: 12),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          mosque.name,
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        Text(
                          '${mosque.address}, ${mosque.city}',
                          style: const TextStyle(
                            fontSize: 12,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Text(
                  mosque.description,
                  style: const TextStyle(
                    fontSize: 13,
                    color: AppColors.textSecondary,
                    height: 1.4,
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    const Icon(
                      Icons.phone,
                      size: 14,
                      color: AppColors.textMuted,
                    ),
                    const SizedBox(width: 4),
                    Text(mosque.phone, style: const TextStyle(fontSize: 12)),
                    const SizedBox(width: 16),
                    const Icon(
                      Icons.credit_card,
                      size: 14,
                      color: AppColors.textMuted,
                    ),
                    const SizedBox(width: 4),
                    Text(
                      '${mosque.bankName}: ${mosque.bankAccount}',
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          Center(
            child: ElevatedButton.icon(
              onPressed: () {
                widget.appState.enterAsGuest(
                  mosqueId: widget.appState.selectedMosqueId,
                );
              },
              icon: const Icon(Icons.visibility, size: 18),
              label: const Text('Buka Halaman Publik Penuh'),
            ),
          ),
        ],
      ),
    );
  }
}
