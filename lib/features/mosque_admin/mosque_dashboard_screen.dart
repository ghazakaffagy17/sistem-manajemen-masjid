import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/utils/currency_formatter.dart';
import '../../core/utils/date_formatter.dart';
import '../../core/widgets/custom_card.dart';
import '../../core/widgets/stat_card.dart';
import '../../models/activity_model.dart';
import '../../models/finance_model.dart';
import '../../services/app_state.dart';

/// Halaman Dashboard Admin Masjid
class MosqueDashboardScreen extends StatelessWidget {
  final AppState appState;

  const MosqueDashboardScreen({super.key, required this.appState});

  @override
  Widget build(BuildContext context) {
    final mosque = appState.selectedMosque;
    final activities = appState.selectedMosqueActivities;
    final finances = appState.selectedMosqueFinances;
    final announcements = appState.selectedMosqueAnnouncements;

    final balance = appState.getMosqueBalance(mosque.id);
    final totalIncome = appState.getMosqueIncome(mosque.id);
    final totalExpense = appState.getMosqueExpense(mosque.id);

    final upcomingActivities = activities
        .where(
          (a) =>
              a.status == ActivityStatus.terencana ||
              a.status == ActivityStatus.berlangsung,
        )
        .toList();

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Banner Konteks Masjid
          Container(
            padding: const EdgeInsets.all(22),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [AppColors.primary, Color(0xFF0F766E)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(14),
              boxShadow: [
                BoxShadow(
                  color: AppColors.primary.withValues(alpha: 0.15),
                  blurRadius: 8,
                  offset: const Offset(0, 3),
                ),
              ],
            ),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Icon(
                    Icons.mosque,
                    color: Colors.white,
                    size: 36,
                  ),
                ),
                const SizedBox(width: 18),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 3,
                            ),
                            decoration: BoxDecoration(
                              color: AppColors.accent,
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Text(
                              mosque.type,
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Text(
                            'Takmir: ${mosque.takmirLeader}',
                            style: const TextStyle(
                              color: Colors.white70,
                              fontSize: 11,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(
                        mosque.name,
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 22,
                          fontWeight: FontWeight.bold,
                          letterSpacing: -0.5,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '${mosque.address}, ${mosque.city}',
                        style: const TextStyle(
                          color: Color(0xFFE2E8F0),
                          fontSize: 12,
                        ),
                      ),
                    ],
                  ),
                ),
                // Tombol aksi cepat
                OutlinedButton.icon(
                  onPressed: () => appState.setNavIndex(1), // Profil Masjid
                  icon: const Icon(
                    Icons.edit_outlined,
                    size: 16,
                    color: Colors.white,
                  ),
                  label: const Text(
                    'Edit Profil',
                    style: TextStyle(color: Colors.white),
                  ),
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: Colors.white60),
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 24),

          // Metrik Keuangan & Operasional
          LayoutBuilder(
            builder: (context, constraints) {
              final isWide = constraints.maxWidth > 900;
              final isMedium = constraints.maxWidth > 600 && !isWide;
              final crossAxisCount = isWide ? 4 : (isMedium ? 2 : 1);

              return GridView.count(
                crossAxisCount: crossAxisCount,
                crossAxisSpacing: 16,
                mainAxisSpacing: 16,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                childAspectRatio: isWide ? 1.8 : 2.2,
                children: [
                  StatCard(
                    title: 'Saldo Kas Masjid',
                    value: CurrencyFormatter.formatRupiah(balance),
                    icon: Icons.account_balance_wallet,
                    iconColor: AppColors.primary,
                    subtitle: 'Akumulasi kas real-time',
                    onTap: () => appState.setNavIndex(3), // Keuangan
                  ),
                  StatCard(
                    title: 'Total Pemasukan Kas',
                    value: CurrencyFormatter.formatRupiah(totalIncome),
                    icon: Icons.arrow_downward,
                    iconColor: AppColors.success,
                    subtitle: 'Infaq, sedekah & donasi',
                    onTap: () => appState.setNavIndex(3),
                  ),
                  StatCard(
                    title: 'Total Pengeluaran Kas',
                    value: CurrencyFormatter.formatRupiah(totalExpense),
                    icon: Icons.arrow_upward,
                    iconColor: AppColors.danger,
                    subtitle: 'Operasional & pemeliharaan',
                    onTap: () => appState.setNavIndex(3),
                  ),
                  StatCard(
                    title: 'Agenda Kegiatan Aktif',
                    value: '${upcomingActivities.length}',
                    icon: Icons.event,
                    iconColor: AppColors.info,
                    subtitle: 'Kajian & dakwah terjadwal',
                    onTap: () => appState.setNavIndex(2), // Kegiatan
                  ),
                ],
              );
            },
          ),

          const SizedBox(height: 24),

          // Baris 2 Kolom: Kegiatan Terdekat & Transaksi Terbaru
          LayoutBuilder(
            builder: (context, constraints) {
              final isWide = constraints.maxWidth > 900;

              if (isWide) {
                return Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      flex: 5,
                      child: _buildUpcomingActivitiesCard(
                        context,
                        upcomingActivities,
                      ),
                    ),
                    const SizedBox(width: 20),
                    Expanded(
                      flex: 5,
                      child: _buildRecentTransactionsCard(context, finances),
                    ),
                  ],
                );
              }

              return Column(
                children: [
                  _buildUpcomingActivitiesCard(context, upcomingActivities),
                  const SizedBox(height: 20),
                  _buildRecentTransactionsCard(context, finances),
                ],
              );
            },
          ),

          const SizedBox(height: 24),

          // Papan Pengumuman Aktif
          CustomCard(
            title: 'Pengumuman Jemaah Aktif',
            subtitle: 'Informasi dan warta masjid yang terpublikasi',
            headerAction: TextButton.icon(
              onPressed: () => appState.setNavIndex(4), // Informasi Publik
              icon: const Icon(Icons.arrow_forward, size: 16),
              label: const Text('Kelola Warta'),
            ),
            child: announcements.isEmpty
                ? const Center(
                    child: Padding(
                      padding: EdgeInsets.all(16.0),
                      child: Text(
                        'Belum ada pengumuman untuk masjid ini.',
                        style: TextStyle(color: AppColors.textMuted),
                      ),
                    ),
                  )
                : ListView.separated(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: announcements.length > 2
                        ? 2
                        : announcements.length,
                    separatorBuilder: (context, index) =>
                        const Divider(height: 16, color: AppColors.border),
                    itemBuilder: (context, index) {
                      final ann = announcements[index];
                      return Row(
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
                                          borderRadius: BorderRadius.circular(
                                            4,
                                          ),
                                        ),
                                        child: const Text(
                                          'PINNED',
                                          style: TextStyle(
                                            fontSize: 9,
                                            fontWeight: FontWeight.bold,
                                            color: AppColors.warning,
                                          ),
                                        ),
                                      ),
                                    ],
                                    Expanded(
                                      child: Text(
                                        ann.title,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.bold,
                                          fontSize: 13,
                                          color: AppColors.textPrimary,
                                        ),
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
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
                                  ),
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ],
                            ),
                          ),
                        ],
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildUpcomingActivitiesCard(
    BuildContext context,
    List<ActivityModel> activities,
  ) {
    return CustomCard(
      title: 'Agenda Kegiatan Mendatang',
      subtitle: 'Kajian rutin dan tabligh akbar terdekat',
      headerAction: TextButton.icon(
        onPressed: () => appState.setNavIndex(2),
        icon: const Icon(Icons.arrow_forward, size: 16),
        label: const Text('Semua Kegiatan'),
      ),
      padding: EdgeInsets.zero,
      child: activities.isEmpty
          ? const Padding(
              padding: EdgeInsets.all(24.0),
              child: Center(
                child: Text(
                  'Belum ada agenda kegiatan terdekat.',
                  style: TextStyle(color: AppColors.textMuted),
                ),
              ),
            )
          : ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: activities.length > 3 ? 3 : activities.length,
              separatorBuilder: (context, index) =>
                  const Divider(height: 1, color: AppColors.border),
              itemBuilder: (context, index) {
                final act = activities[index];
                return ListTile(
                  contentPadding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 6,
                  ),
                  leading: Container(
                    width: 44,
                    height: 44,
                    decoration: BoxDecoration(
                      color: AppColors.surfaceMuted,
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: AppColors.border),
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Text(
                          '${act.date.day}',
                          style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 14,
                            color: AppColors.primary,
                          ),
                        ),
                        Text(
                          DateFormatter.formatShortDate(act.date).split(' ')[1],
                          style: const TextStyle(
                            fontSize: 9,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                  title: Text(
                    act.title,
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 13,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  subtitle: Text(
                    '${act.time} • ${act.speaker}',
                    style: const TextStyle(
                      fontSize: 11,
                      color: AppColors.textSecondary,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  trailing: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 6,
                      vertical: 2,
                    ),
                    decoration: BoxDecoration(
                      color: AppColors.primaryContainer,
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      act.category,
                      style: const TextStyle(
                        fontSize: 10,
                        color: AppColors.primary,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                );
              },
            ),
    );
  }

  Widget _buildRecentTransactionsCard(
    BuildContext context,
    List<FinanceModel> finances,
  ) {
    return CustomCard(
      title: 'Transaksi Kas Terbaru',
      subtitle: 'Arus kas masuk dan keluar terakhir',
      headerAction: TextButton.icon(
        onPressed: () => appState.setNavIndex(3),
        icon: const Icon(Icons.arrow_forward, size: 16),
        label: const Text('Buku Kas'),
      ),
      padding: EdgeInsets.zero,
      child: finances.isEmpty
          ? const Padding(
              padding: EdgeInsets.all(24.0),
              child: Center(
                child: Text(
                  'Belum ada transaksi kas tercatat.',
                  style: TextStyle(color: AppColors.textMuted),
                ),
              ),
            )
          : ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: finances.length > 3 ? 3 : finances.length,
              separatorBuilder: (context, index) =>
                  const Divider(height: 1, color: AppColors.border),
              itemBuilder: (context, index) {
                final fin = finances[index];
                final isIncome = fin.type == FinanceType.income;

                return ListTile(
                  contentPadding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 6,
                  ),
                  leading: CircleAvatar(
                    radius: 16,
                    backgroundColor: isIncome
                        ? AppColors.successLight
                        : AppColors.dangerLight,
                    child: Icon(
                      isIncome ? Icons.arrow_downward : Icons.arrow_upward,
                      color: isIncome ? AppColors.success : AppColors.danger,
                      size: 16,
                    ),
                  ),
                  title: Text(
                    fin.category,
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 13,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  subtitle: Text(
                    '${DateFormatter.formatShortDate(fin.date)} • ${fin.receiptNumber}',
                    style: const TextStyle(
                      fontSize: 11,
                      color: AppColors.textMuted,
                    ),
                  ),
                  trailing: Text(
                    '${isIncome ? "+" : "-"} ${CurrencyFormatter.formatRupiah(fin.amount)}',
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 13,
                      color: isIncome ? AppColors.success : AppColors.danger,
                    ),
                  ),
                );
              },
            ),
    );
  }
}
