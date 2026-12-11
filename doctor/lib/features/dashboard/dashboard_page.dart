import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../more/staff_page.dart';
import '../appointments/appointment_detail_page.dart';
import '../appointments/appointment_parts.dart';
import '../appointments/appointments_page.dart';
import '../appointments/booking_page.dart';
import '../patients/add_patient_page.dart';

/// The statuses of the "Consultations by status" list, in the web's order:
/// the status, the key in the summary's all-time counts, an icon.
const _statusRows = [
  ('PENDING', 'pending', Icons.hourglass_empty),
  ('CONFIRMED', 'confirmed', Icons.how_to_reg_outlined),
  ('IN_PROGRESS', 'inProgress', Icons.play_circle_outline),
  ('ON_HOLD', 'onHold', Icons.pause_circle_outline),
  ('COMPLETED', 'completed', Icons.check_circle_outline),
  ('CANCELLED', 'cancelled', Icons.cancel_outlined),
  ('NO_SHOW', 'noShow', Icons.person_off_outlined),
];

/// Today at a glance.
class DashboardPage extends StatelessWidget {
  const DashboardPage({super.key});

  /// The summary, the doctor's code and the bookings after today, together.
  Future<Json> _load() async {
    final api = Get.find<ApiClient>();
    final tomorrow = addDays(todayDhaka(), 1);
    final results = await Future.wait<Object?>([
      api.get('doctor/appointment/summary'),
      // The code and the long list are extras: a failure must not hide the
      // numbers the doctor came for.
      api
          .get('doctor/doctor/profile')
          .then<Object?>((v) => v)
          .catchError((Object _) => null),
      api
          .get(
            'doctor/appointment',
            query: {'from': tomorrow, 'order': 'asc', 'limit': 10},
          )
          .then<Object?>((v) => v)
          .catchError((Object _) => null),
    ]);
    final summary = results[0] as Json;
    final profile = results[1] as Json?;
    final remaining = results[2] as Json?;
    return {
      ...summary,
      'accessKey': profile?['accessKey'],
      'remaining': remaining == null
          ? <Object?>[]
          : (remaining['items'] as List),
      'remainingTotal': remaining == null
          ? 0
          : ((remaining['meta'] as Json)['total'] as int),
    };
  }

  @override
  Widget build(BuildContext context) {
    return AsyncBody<Json>(
      load: _load,
      builder: (context, data, reload) {
        final today = data['today'] as Json;
        final allTime = data['allTime'] as Json?;
        final todays = (data['appointments'] as List).cast<Json>();
        final remaining = (data['remaining'] as List).cast<Json>();
        final remainingTotal = data['remainingTotal'] as int;
        Widget stat(String label, Object? value, {VoidCallback? onTap}) =>
            Expanded(
              child: Card(
                clipBehavior: Clip.antiAlias,
                child: InkWell(
                  onTap: onTap,
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      vertical: 14,
                      horizontal: 8,
                    ),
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
              ),
            );
        final waiting =
            (today['confirmed'] as int) +
            (today['inProgress'] as int) +
            (today['onHold'] as int);
        return ListView(
          padding: const EdgeInsets.fromLTRB(8, 8, 8, 24),
          children: [
            _CodeCard(code: data['accessKey'] as String?),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 4),
              child: Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  OutlinedButton.icon(
                    onPressed: () async {
                      await Get.to<bool>(() => const BookingPage());
                      await reload();
                    },
                    icon: const Icon(Icons.event_available_outlined),
                    label: Text('booking.title'.tr),
                  ),
                  OutlinedButton.icon(
                    onPressed: () async {
                      await Get.to<void>(() => const AddPatientPage());
                      await reload();
                    },
                    icon: const Icon(Icons.person_add_alt),
                    label: Text('patient.add'.tr),
                  ),
                ],
              ),
            ),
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
                stat(
                  'dash.staff'.tr,
                  data['staff'],
                  onTap: () => Get.to<void>(() => const StaffPage()),
                ),
              ],
            ),
            Row(children: [stat('dash.next7'.tr, data['next7Days'])]),
            _heading(context, 'dash.today'.tr),
            if (todays.isEmpty) _none('dash.noneToday'.tr),
            for (final a in todays) _tile(a, reload, showDate: false),
            _heading(context, 'dash.remaining'.tr),
            if (remainingTotal > remaining.length)
              Padding(
                padding: const EdgeInsets.fromLTRB(8, 0, 8, 4),
                child: Text(
                  'dash.remainingOf'.trParams({
                    'n': '${remaining.length}',
                    'total': '$remainingTotal',
                  }),
                  style: const TextStyle(
                    fontSize: 12,
                    color: AppColors.textMuted,
                  ),
                ),
              ),
            if (remaining.isEmpty) _none('dash.noneRemaining'.tr),
            for (final a in remaining) _tile(a, reload),
            if (remainingTotal > remaining.length)
              TextButton(
                onPressed: () async {
                  await Get.to<void>(
                    () => Scaffold(
                      appBar: AppBar(title: Text('dash.remaining'.tr)),
                      body: const AppointmentsPage(initialTab: 1),
                    ),
                  );
                  await reload();
                },
                child: Text(
                  'dash.viewAll'.trParams({'total': '$remainingTotal'}),
                ),
              ),
            if (allTime != null) ...[
              _heading(context, 'dash.byStatus'.tr),
              Padding(
                padding: const EdgeInsets.fromLTRB(8, 0, 8, 4),
                child: Text(
                  'dash.byStatusNote'.tr,
                  style: const TextStyle(
                    fontSize: 12,
                    color: AppColors.textMuted,
                  ),
                ),
              ),
              Card(
                child: Column(
                  children: [
                    for (final (status, key, icon) in _statusRows)
                      ListTile(
                        leading: Icon(icon, color: AppColors.brand),
                        title: Text('status.$status'.tr),
                        trailing: Text(
                          '${allTime[key] ?? 0}',
                          style: const TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        onTap: () async {
                          await Get.to<void>(
                            () => Scaffold(
                              appBar: AppBar(title: Text('status.$status'.tr)),
                              body: AppointmentsPage(initialStatus: status),
                            ),
                          );
                          await reload();
                        },
                      ),
                  ],
                ),
              ),
            ],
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

/// The doctor's key patients enter to ask to join them.
class _CodeCard extends StatelessWidget {
  const _CodeCard({required this.code});

  final String? code;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'dash.code'.tr,
              style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
            ),
            Row(
              children: [
                Expanded(
                  child: Text(
                    code ?? '------',
                    style: const TextStyle(
                      fontSize: 28,
                      fontWeight: FontWeight.w700,
                      letterSpacing: 4,
                      fontFamily: 'monospace',
                    ),
                  ),
                ),
                IconButton(
                  tooltip: 'common.copy'.tr,
                  icon: const Icon(Icons.copy),
                  onPressed: code == null
                      ? null
                      : () async {
                          await Clipboard.setData(ClipboardData(text: code!));
                          showDone('profile.keyCopied'.tr);
                        },
                ),
              ],
            ),
            Text(
              'dash.codeNote'.tr,
              style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
            ),
          ],
        ),
      ),
    );
  }
}
