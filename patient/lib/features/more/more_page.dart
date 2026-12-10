import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../app/routes.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/confirm.dart';
import '../documents/documents_page.dart';
import '../payments/payments_page.dart';
import '../profile/profile_page.dart';
import 'server_dialog.dart';

/// Everything that is not used many times a day.
class MorePage extends StatelessWidget {
  const MorePage({super.key});

  @override
  Widget build(BuildContext context) {
    final session = Get.find<SessionController>();
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Obx(
          () => Text(
            session.name,
            style: Theme.of(context).textTheme.titleMedium,
          ),
        ),
        Obx(
          () => Text(
            session.mobile,
            style: const TextStyle(color: AppColors.textMuted),
          ),
        ),
        const SizedBox(height: 8),
        Card(
          child: Column(
            children: [
              ListTile(
                leading: const Icon(
                  Icons.person_outline,
                  color: AppColors.brand,
                ),
                title: Text('more.profile'.tr),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => Get.to<void>(() => const ProfilePage()),
              ),
              ListTile(
                leading: const Icon(Icons.folder_open, color: AppColors.brand),
                title: Text('docs.title'.tr),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => Get.to<void>(() => const DocumentsPage()),
              ),
              ListTile(
                leading: const Icon(Icons.receipt_long, color: AppColors.brand),
                title: Text('pay.list'.tr),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => Get.to<void>(() => const PaymentsPage()),
              ),
            ],
          ),
        ),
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
