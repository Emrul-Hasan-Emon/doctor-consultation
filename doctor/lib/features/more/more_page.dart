import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../app/routes.dart';
import '../../core/api/api_client.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/confirm.dart';
import '../../core/widgets/language_switch.dart';
import 'activity_page.dart';
import '../payments/payments_page.dart';
import 'chambers_page.dart';
import '../patients/join_requests_page.dart';
import '../prescription/medicines_page.dart';
import '../queue/queue_page.dart';
import 'profile_page.dart';
import 'schedule_page.dart';
import 'server_dialog.dart';
import 'staff_page.dart';

/// Everything that is not used many times a day.
class MorePage extends StatefulWidget {
  const MorePage({super.key});

  @override
  State<MorePage> createState() => _MorePageState();
}

class _MorePageState extends State<MorePage> {
  // Bumped when a screen closes, so the join request count is read again.
  var _version = 0;

  @override
  Widget build(BuildContext context) {
    final session = Get.find<SessionController>();
    final items = <({String key, IconData icon, Widget Function() page})>[
      (
        key: 'queue.title',
        icon: Icons.format_list_numbered,
        page: () => const QueuePage(),
      ),
      (
        key: 'join.title',
        icon: Icons.person_add_alt_outlined,
        page: () => const JoinRequestsPage(),
      ),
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
        page: () => const MedicinesPage(),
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
                  trailing: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      if (item.key == 'join.title')
                        _WaitingCount(key: ValueKey(_version)),
                      const Icon(Icons.chevron_right),
                    ],
                  ),
                  onTap: () async {
                    await Get.to<void>(item.page);
                    if (mounted) setState(() => _version++);
                  },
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

/// How many patients are waiting to be let in. Shows nothing when there are
/// none, or when the count cannot be read.
class _WaitingCount extends StatefulWidget {
  const _WaitingCount({super.key});

  @override
  State<_WaitingCount> createState() => _WaitingCountState();
}

class _WaitingCountState extends State<_WaitingCount> {
  int _count = 0;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final page = await Get.find<ApiClient>().get(
        'doctor/patient-request',
        query: {'approval': 'PENDING', 'limit': 1},
      ) as Json;
      final total = (page['meta'] as Json)['total'] as int;
      if (mounted) setState(() => _count = total);
    } catch (_) {
      // The badge is a hint; the screen itself reports real errors.
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_count == 0) return const SizedBox.shrink();
    return Badge(
      label: Text('$_count'),
      backgroundColor: AppColors.brand,
      child: const SizedBox(width: 12),
    );
  }
}
