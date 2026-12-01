import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/theme/app_colors.dart';
import '../../core/widgets/coming_soon.dart';
import '../../core/widgets/language_switch.dart';

/// Everything that is not used many times a day.
class MorePage extends StatelessWidget {
  const MorePage({super.key});

  static const _items = [
    (key: 'more.profile', icon: Icons.person_outline),
    (key: 'more.chambers', icon: Icons.apartment_outlined),
    (key: 'more.schedule', icon: Icons.calendar_month_outlined),
    (key: 'more.staff', icon: Icons.group_outlined),
    (key: 'more.medicines', icon: Icons.medication_outlined),
  ];

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Column(
            children: [
              for (final item in _items)
                ListTile(
                  leading: Icon(item.icon, color: AppColors.brand),
                  title: Text(item.key.tr),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () => Get.to<void>(
                    () => Scaffold(
                      appBar: AppBar(title: Text(item.key.tr)),
                      body: ComingSoon(icon: item.icon),
                    ),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 24),
        Text(
          'language.title'.tr,
          style: Theme.of(context).textTheme.titleSmall,
        ),
        const SizedBox(height: 8),
        const LanguageSwitch(),
      ],
    );
  }
}
