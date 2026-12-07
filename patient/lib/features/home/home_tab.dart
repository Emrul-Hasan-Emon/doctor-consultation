import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_detail_page.dart';
import '../appointments/appointment_parts.dart';
import '../appointments/booking_page.dart';

/// The chosen doctor and the next appointments.
class HomeTab extends StatelessWidget {
  const HomeTab({super.key});

  @override
  Widget build(BuildContext context) {
    final api = Get.find<ApiClient>();
    final session = Get.find<SessionController>();
    return AsyncBody<({Json doctor, List<Json> next})>(
      load: () async {
        final doctor = await api.get('patient/doctor/current') as Json;
        final page = await api.get(
          'patient/appointment',
          query: {'from': todayDhaka(), 'limit': 5},
        ) as Json;
        final next = (page['items'] as List)
            .cast<Json>()
            .where((a) => a['status'] != 'CANCELLED')
            .toList();
        return (doctor: doctor, next: next);
      },
      builder: (context, data, reload) {
        final d = data.doctor;
        return ListView(
          padding: const EdgeInsets.only(bottom: 24),
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
              child: Obx(
                () => Text(
                  '${'home.hello'.tr}, ${session.name}',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
              ),
            ),
            SectionCard(
              title: 'home.doctor'.tr,
              children: [
                Text(
                  doctorName(d),
                  style: Theme.of(context).textTheme.titleMedium,
                ),
                Text(
                  ((d['specialities'] as List).cast<Json>())
                      .map((s) => '${s['name']}')
                      .join(', '),
                  style: const TextStyle(color: AppColors.textMuted),
                ),
                Text(
                  ((d['degrees'] as List).cast<Json>())
                      .map((s) => '${s['name']}')
                      .join(', '),
                  style: const TextStyle(
                    color: AppColors.textMuted,
                    fontSize: 12,
                  ),
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(12, 8, 12, 4),
              child: FilledButton.icon(
                onPressed: () async {
                  await Get.to<void>(() => const BookingPage());
                  await reload();
                },
                icon: const Icon(Icons.event_available),
                label: Text('booking.title'.tr),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
              child: Text(
                'home.next'.tr,
                style: Theme.of(context).textTheme.titleSmall,
              ),
            ),
            if (data.next.isEmpty)
              Padding(
                padding: const EdgeInsets.all(16),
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
                  await reload();
                },
              ),
          ],
        );
      },
    );
  }
}
