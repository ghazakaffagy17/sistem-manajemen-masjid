import 'package:flutter/material.dart';
import '../constants/app_colors.dart';

enum BadgeType { success, warning, danger, info, neutral, primary }

typedef StatusBadgeColor = BadgeType;

/// Badge status pill untuk menampilkan status modul, kegiatan, transaksi, atau masjid
class StatusBadge extends StatelessWidget {
  final String label;
  final BadgeType type;
  final IconData? icon;
  final bool isDense;

  const StatusBadge({
    super.key,
    String? label,
    String? text,
    BadgeType? type,
    BadgeType? color,
    this.icon,
    this.isDense = false,
  }) : label = label ?? text ?? '',
       type = type ?? color ?? BadgeType.neutral;

  /// Factory untuk status aktif/nonaktif modul atau entitas
  factory StatusBadge.active(
    bool isActive, {
    String activeText = 'Aktif',
    String inactiveText = 'Nonaktif',
  }) {
    return StatusBadge(
      label: isActive ? activeText : inactiveText,
      type: isActive ? BadgeType.success : BadgeType.neutral,
      icon: isActive ? Icons.check_circle_outline : Icons.cancel_outlined,
    );
  }

  /// Factory untuk status transaksi keuangan
  factory StatusBadge.finance(bool isIncome) {
    return StatusBadge(
      label: isIncome ? 'Pemasukan' : 'Pengeluaran',
      type: isIncome ? BadgeType.success : BadgeType.danger,
      icon: isIncome ? Icons.arrow_downward : Icons.arrow_upward,
    );
  }

  @override
  Widget build(BuildContext context) {
    Color bg;
    Color text;
    Color border;

    switch (type) {
      case BadgeType.success:
        bg = AppColors.successLight;
        text = AppColors.success;
        border = AppColors.success.withValues(alpha: 0.3);
        break;
      case BadgeType.warning:
        bg = AppColors.warningLight;
        text = AppColors.warning;
        border = AppColors.warning.withValues(alpha: 0.3);
        break;
      case BadgeType.danger:
        bg = AppColors.dangerLight;
        text = AppColors.danger;
        border = AppColors.danger.withValues(alpha: 0.3);
        break;
      case BadgeType.info:
        bg = AppColors.infoLight;
        text = AppColors.info;
        border = AppColors.info.withValues(alpha: 0.3);
        break;
      case BadgeType.primary:
        bg = AppColors.primaryContainer;
        text = AppColors.primary;
        border = AppColors.primary.withValues(alpha: 0.3);
        break;
      case BadgeType.neutral:
        bg = AppColors.surfaceMuted;
        text = AppColors.textSecondary;
        border = AppColors.border;
        break;
    }

    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: isDense ? 8 : 10,
        vertical: isDense ? 2 : 4,
      ),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: border, width: 0.8),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[
            Icon(icon, size: isDense ? 12 : 14, color: text),
            const SizedBox(width: 4),
          ],
          Text(
            label,
            style: TextStyle(
              color: text,
              fontSize: isDense ? 11 : 12,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }
}
