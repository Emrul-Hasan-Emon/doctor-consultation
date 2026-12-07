import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_detail_page.dart';
import '../appointments/appointment_parts.dart';

/// Today at a glance.
class DashboardPage extends StatelessWidget {
  const DashboardPage({super.key});

  @override
  Widget build(BuildContext context) {
    return AsyncBody<Json>(
      load: () async =>
          await Get.find<ApiClient>().get('doctor/appointment/summary') as Json,
      builder: (context, data, reload) {
        final today = data['today'] as Json;
        final todays = (data['appointments'] as List).cast<Json>();
        final upcoming = (data['upcoming'] as List).cast<Json>();
        Widget stat(String label, Object? value) => Expanded(
          child: Card(
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 8),
              child: Column(
                children: [
                  Text(
                    '$value',
                    style: const TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w700,
                      color: AppColors.brand,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    label,
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                      fontSize: 12,
                      color: AppColors.textMuted,
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
        final waiting =
            (today['confirmed'] as int) +
            (today['inProgress'] as int) +
            (today['onHold'] as int);
        return ListView(
          padding: const EdgeInsets.fromLTRB(8, 8, 8, 24),
          children: [
            Row(
              children: [
                stat('dash.toSee'.tr, waiting),
                stat('dash.completed'.tr, today['completed']),
                stat('dash.pending'.tr, today['pending']),
              ],
            ),
            Row(
              children: [
                stat('dash.patients'.tr, data['patients']),
                stat('dash.chambers'.tr, data['chambers']),
                stat('dash.next7'.tr, data['next7Days']),
              ],
            ),
            _heading(context, 'dash.today'.tr),
            if (todays.isEmpty) _none('dash.noneToday'.tr),
            for (final a in todays) _tile(a, reload, showDate: false),
            _heading(context, 'dash.upcoming'.tr),
            if (upcoming.isEmpty) _none('dash.noneUpcoming'.tr),
            for (final a in upcoming) _tile(a, reload),
          ],
        );
      },
    );
  }

  Widget _heading(BuildContext context, String text) => Padding(
    padding: const EdgeInsets.fromLTRB(8, 16, 8, 4),
    child: Text(text, style: Theme.of(context).textTheme.titleSmall),
  );

  Widget _none(String text) => Padding(
    padding: const EdgeInsets.all(12),
    child: Text(text, style: const TextStyle(color: AppColors.textMuted)),
  );

  Widget _tile(
    Json a,
    Future<void> Function() reload, {
    bool showDate = true,
  }) => AppointmentTile(
    item: a,
    showDate: showDate,
    onTap: () async {
      await Get.to<void>(() => AppointmentDetailPage(id: a['id'] as int));
      await reload();
    },
  );
}
