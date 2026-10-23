import 'package:flutter/material.dart';
import '../constants/app_colors.dart';

/// Baris pencarian, filter kategori, dan tombol aksi untuk tabel manajemen
class SearchFilterBar extends StatelessWidget {
  final String searchHint;
  final ValueChanged<String>? onSearchChanged;
  final TextEditingController? searchController;
  final String? filterValue;
  final List<String>? filterOptions;
  final ValueChanged<String?>? onFilterChanged;
  final String? actionLabel;
  final IconData? actionIcon;
  final VoidCallback? onActionPressed;
  final Widget? extraFilter;

  const SearchFilterBar({
    super.key,
    this.searchHint = 'Cari data...',
    this.onSearchChanged,
    this.searchController,
    this.filterValue,
    this.filterOptions,
    this.onFilterChanged,
    this.actionLabel,
    this.actionIcon = Icons.add,
    this.onActionPressed,
    this.extraFilter,
  });

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final isSmall = constraints.maxWidth < 700;

        if (isSmall) {
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              _buildSearchField(),
              const SizedBox(height: 10),
              Row(
                children: [
                  if (filterOptions != null)
                    Expanded(child: _buildFilterDropdown()),
                  if (extraFilter != null) ...[
                    const SizedBox(width: 8),
                    extraFilter!,
                  ],
                  if (actionLabel != null && onActionPressed != null) ...[
                    const SizedBox(width: 8),
                    _buildActionButton(),
                  ],
                ],
              ),
            ],
          );
        }

        return Row(
          children: [
            Expanded(
              flex: 3,
              child: _buildSearchField(),
            ),
            const SizedBox(width: 12),
            if (filterOptions != null) ...[
              SizedBox(
                width: 180,
                child: _buildFilterDropdown(),
              ),
              const SizedBox(width: 12),
            ],
            if (extraFilter != null) ...[
              extraFilter!,
              const SizedBox(width: 12),
            ],
            if (actionLabel != null && onActionPressed != null)
              _buildActionButton(),
          ],
        );
      },
    );
  }

  Widget _buildSearchField() {
    return TextField(
      controller: searchController,
      onChanged: onSearchChanged,
      decoration: InputDecoration(
        hintText: searchHint,
        prefixIcon: const Icon(Icons.search, size: 20, color: AppColors.textMuted),
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        isDense: true,
      ),
    );
  }

  Widget _buildFilterDropdown() {
    return DropdownButtonFormField<String>(
      initialValue: filterValue,
      isExpanded: true,
      decoration: const InputDecoration(
        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
        isDense: true,
      ),
      items: filterOptions!.map((opt) {
        return DropdownMenuItem<String>(
          value: opt,
          child: Text(
            opt,
            style: const TextStyle(fontSize: 13, color: AppColors.textPrimary),
            overflow: TextOverflow.ellipsis,
          ),
        );
      }).toList(),
      onChanged: onFilterChanged,
    );
  }

  Widget _buildActionButton() {
    return ElevatedButton.icon(
      onPressed: onActionPressed,
      icon: Icon(actionIcon, size: 18),
      label: Text(actionLabel!),
      style: ElevatedButton.styleFrom(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      ),
    );
  }
}
