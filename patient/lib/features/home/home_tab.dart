import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_detail_page.dart';
import '../appointments/appointment_parts.dart';
import '../doctors/join_card.dart';
import 'home_nav.dart';

/// The landing page: a greeting, the key to join a doctor, requests that
/// wait, and the next appointments.
class HomeTab extends StatefulWidget {
  const HomeTab({super.key});

  @override
  State<HomeTab> createState() => _HomeTabState();
}

class _HomeTabState extends State<HomeTab> {
  var _tick = 0;

  @override
  Widget build(BuildContext context) {
    final api = Get.find<ApiClient>();
    final session = Get.find<SessionController>();
    return AsyncBody<({List<Json> requests, List<Json> next})>(
      key: ValueKey(_tick),
      load: () async {
        final results = await Future.wait([
          api.get('patient/patient/requests'),
          api.get(
            'patient/appointment/feed',
            query: {'limit': 5, 'status': 'CONFIRMED'},
          ),
          api.get(
            'patient/appointment/feed',
            query: {'limit': 5, 'status': 'PENDING'},
          ),
        ]);
        final requests = (results[0] as List)
            .cast<Json>()
            .where((r) => r['approval'] != 'APPROVED')
            .toList();
        final next =
            [
              ...((results[1] as Json)['items'] as List).cast<Json>(),
              ...((results[2] as Json)['items'] as List).cast<Json>(),
            ]..sort(
              (a, b) => '${a['appointmentDate']}${a['slotStartTime']}'
                  .compareTo('${b['appointmentDate']}${b['slotStartTime']}'),
            );
        return (requests: requests, next: next);
      },
      builder: (context, data, reload) {
        return ListView(
          padding: const EdgeInsets.all(12),
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(4, 4, 4, 12),
              child: Obx(
                () => Text(
                  '${'home.hello'.tr}, ${session.name}',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
              ),
            ),
            JoinCard(onSent: () async => setState(() => _tick++)),
            for (final r in data.requests) RequestTile(request: r),
            Row(
              children: [
                Expanded(
                  child: FilledButton.icon(
                    onPressed: () =>
                        Get.find<HomeNav>().tab.value = HomeNav.doctors,
                    icon: const Icon(Icons.medical_services_outlined),
                    label: Text('nav.doctors'.tr),
                  ),
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(4, 16, 4, 4),
              child: Text(
                'home.next'.tr,
                style: Theme.of(context).textTheme.titleSmall,
              ),
            ),
            if (data.next.isEmpty)
              Padding(
                padding: const EdgeInsets.all(8),
                child: Text(
                  'home.none'.tr,
                  style: const TextStyle(color: AppColors.textMuted),
                ),
              ),
            for (final a in data.next)
              AppointmentTile(
                item: a,
                onTap: () async {
                  await Get.to<void>(
                    () => AppointmentDetailPage(id: a['id'] as int),
                  );
                  if (mounted) setState(() => _tick++);
                },
              ),
          ],
        );
      },
    );
  }
}
