import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../app/routes.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/coming_soon.dart';
import '../../core/widgets/confirm.dart';
import '../../core/widgets/language_switch.dart';
import 'activity_page.dart';
import '../payments/payments_page.dart';
import 'chambers_page.dart';
import 'profile_page.dart';
import 'schedule_page.dart';
import 'server_dialog.dart';
import 'staff_page.dart';

/// Everything that is not used many times a day.
class MorePage extends StatelessWidget {
  const MorePage({super.key});

  @override
  Widget build(BuildContext context) {
    final session = Get.find<SessionController>();
    final items = <({String key, IconData icon, Widget Function() page})>[
      (
        key: 'more.profile',
        icon: Icons.person_outline,
        page: () => const ProfilePage(),
      ),
      (
        key: 'more.chambers',
        icon: Icons.apartment_outlined,
        page: () => const ChambersPage(),
      ),
      (
        key: 'pay.list',
        icon: Icons.receipt_long_outlined,
        page: () => const PaymentsPage(),
      ),
      (
        key: 'more.schedule',
        icon: Icons.calendar_month_outlined,
        page: () => const SchedulePage(),
      ),
      if (!session.isStaff)
        (
          key: 'more.staff',
          icon: Icons.group_outlined,
          page: () => const StaffPage(),
        ),
      (
        key: 'activity.title',
        icon: Icons.history,
        page: () => const ActivityPage(),
      ),
      (
        key: 'more.medicines',
        icon: Icons.medication_outlined,
        page: () => Scaffold(
          appBar: AppBar(title: Text('more.medicines'.tr)),
          body: const ComingSoon(icon: Icons.medication_outlined),
        ),
      ),
    ];
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Obx(
          () => Text(
            session.name,
            style: Theme.of(context).textTheme.titleMedium,
          ),
        ),
        const SizedBox(height: 8),
        Card(
          child: Column(
            children: [
              for (final item in items)
                ListTile(
                  leading: Icon(item.icon, color: AppColors.brand),
                  title: Text(item.key.tr),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () => Get.to<void>(item.page),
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
        const SizedBox(height: 16),
        Card(
          child: Column(
            children: [
              ListTile(
                leading: const Icon(Icons.dns_outlined, color: AppColors.brand),
                title: Text('server.title'.tr),
                onTap: () => showServerDialog(),
              ),
              ListTile(
                leading: const Icon(Icons.logout, color: AppColors.danger),
                title: Text('more.signOut'.tr),
                onTap: () async {
                  if (!await confirmDialog(
                    'more.signOut'.tr,
                    'more.signOutAsk'.tr,
                    'more.signOut'.tr,
                  )) {
                    return;
                  }
                  await session.signOut();
                  await Get.offAllNamed<void>(Routes.login);
                },
              ),
            ],
          ),
        ),
      ],
    );
  }
}
