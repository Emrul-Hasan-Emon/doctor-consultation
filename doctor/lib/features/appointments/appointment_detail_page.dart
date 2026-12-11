import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/confirm.dart';
import '../../core/widgets/status_chip.dart';
import '../calls/call_card.dart';
import '../documents/documents_panel.dart';
import '../payments/payment_card.dart';
import '../prescription/prescriptions_panel.dart';
import 'appointment_parts.dart';
import '../prescription/prescription_page.dart';
import 'reschedule_page.dart';

/// What the buttons do, by status. The server has the last word.
const _forward = <String, List<(String status, String key)>>{
  'PENDING': [('CONFIRMED', 'act.confirm')],
  'CONFIRMED': [('IN_PROGRESS', 'act.start'), ('NO_SHOW', 'act.noShow')],
  'IN_PROGRESS': [('ON_HOLD', 'act.hold'), ('COMPLETED', 'act.complete')],
  'ON_HOLD': [('IN_PROGRESS', 'act.resume'), ('COMPLETED', 'act.complete')],
};

class AppointmentDetailPage extends StatefulWidget {
  const AppointmentDetailPage({super.key, required this.id});

  final int id;

  @override
  State<AppointmentDetailPage> createState() => _AppointmentDetailPageState();
}

class _AppointmentDetailPageState extends State<AppointmentDetailPage> {
  var _version = 0;
  var _busy = false;

  ApiClient get _api => Get.find<ApiClient>();

  Future<void> _run(Future<void> Function() action, String done) async {
    setState(() => _busy = true);
    try {
      await action();
      showDone(done);
      setState(() => _version++);
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _status(String status) => _run(
    () => _api.patch(
      'doctor/appointment/${widget.id}/status',
      body: {'status': status},
    ),
    'status.$status'.tr,
  );

  Future<void> _cancel() async {
    final reason = await askReason('act.cancelTitle'.tr, 'act.cancel'.tr);
    if (reason == null) return;
    await _run(
      () => _api.post(
        'doctor/appointment/${widget.id}/cancel',
        body: reason.isEmpty ? <String, Object?>{} : {'reason': reason},
      ),
      'status.CANCELLED'.tr,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('appt.detail'.tr)),
      body: AsyncBody<Json>(
        key: ValueKey(_version),
        load: () async =>
            await _api.get('doctor/appointment/${widget.id}') as Json,
        builder: (context, a, reload) {
          final status = a['status'] as String;
          final patient = a['patient'] as Json;
          final chamber = a['chamber'] as Json;
          final live = status == 'PENDING' || status == 'CONFIRMED';
          final log = (a['statusLog'] as List).cast<Json>();
          return ListView(
            padding: const EdgeInsets.only(bottom: 32),
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(
                        '${fmtDate(a['appointmentDate'] as String?)}, ${fmtTime(a['slotStartTime'] as String?)}',
                        style: Theme.of(context).textTheme.titleMedium,
                      ),
                    ),
                    StatusChip(status),
                  ],
                ),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 6,
                ),
                child: Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final (next, key)
                        in _forward[status] ?? const <(String, String)>[])
                      FilledButton(
                        onPressed: _busy ? null : () => _status(next),
                        child: Text(key.tr),
                      ),
                    if (status == 'IN_PROGRESS' ||
                        status == 'ON_HOLD' ||
                        status == 'COMPLETED')
                      FilledButton.tonal(
                        onPressed: () => Get.to<void>(
                          () => PrescriptionPage(appointmentId: widget.id),
                        ),
                        child: Text('rx.title'.tr),
                      ),
                    if (live)
                      OutlinedButton(
                        onPressed: _busy
                            ? null
                            : () async {
                                final moved = await Get.to<bool>(
                                  () => ReschedulePage(appointment: a),
                                );
                                if (moved == true) setState(() => _version++);
                              },
                        child: Text('act.reschedule'.tr),
                      ),
                    if (live)
                      OutlinedButton(
                        style: OutlinedButton.styleFrom(
                          foregroundColor: AppColors.danger,
                        ),
                        onPressed: _busy ? null : _cancel,
                        child: Text('act.cancel'.tr),
                      ),
                  ],
                ),
              ),
              if (chamber['chamberType'] == 'ONLINE')
                CallCard(
                  appointmentId: widget.id,
                  patientName: patientName(patient),
                  status: status,
                ),
              SectionCard(
                title: 'appt.detail'.tr,
                children: [
                  InfoRow(
                    'appt.date'.tr,
                    fmtDate(a['appointmentDate'] as String?),
                  ),
                  InfoRow(
                    'appt.time'.tr,
                    '${fmtTime(a['slotStartTime'] as String?)} - ${fmtTime(a['slotEndTime'] as String?)}',
                  ),
                  InfoRow('appt.serial'.tr, serialText(a)),
                  InfoRow(
                    'visit.type'.tr,
                    a['visitKind'] == 'REPORT'
                        ? 'visit.report'.tr
                        : 'visit.consultation'.tr,
                  ),
                  InfoRow('appt.fee'.tr, fmtMoney(a['fee'] as num?)),
                  InfoRow('appt.chamber'.tr, chamberName(chamber)),
                  if (a['cancelReason'] != null)
                    InfoRow('appt.cancelReason'.tr, '${a['cancelReason']}'),
                ],
              ),
              if (a['payment'] != null)
                PaymentCard(
                  payment: a['payment'] as Json,
                  appointmentId: widget.id,
                  onChanged: () {
                    if (mounted) setState(() => _version++);
                  },
                ),
              SectionCard(
                title: 'patient.title'.tr,
                children: [
                  InfoRow('patient.name'.tr, patientName(patient)),
                  InfoRow('patient.mobile'.tr, '${patient['mobile'] ?? ''}'),
                ],
              ),
              if (status == 'IN_PROGRESS' ||
                  status == 'ON_HOLD' ||
                  status == 'COMPLETED')
                PrescriptionsPanel(
                  key: ValueKey('rx$_version'),
                  appointmentId: widget.id,
                  written: true,
                ),
              DocumentsPanel(appointmentId: widget.id, canAdd: true),
              SectionCard(
                title: 'appt.history'.tr,
                children: [
                  for (final l in log)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 4),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            l['fromStatus'] == null
                                ? '${'appt.created'.tr} ${'status.${l['toStatus']}'.tr}'
                                : l['fromStatus'] == l['toStatus']
                                ? 'appt.rescheduled'.tr
                                : '${'status.${l['fromStatus']}'.tr} → ${'status.${l['toStatus']}'.tr}',
                            style: const TextStyle(fontWeight: FontWeight.w600),
                          ),
                          Text(
                            '${fmtMoment(l['createdAt'] as String?)}'
                            '${l['reason'] != null ? ' · ${l['reason']}' : ''}',
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppColors.textMuted,
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
              _ActivityCard(id: widget.id, version: _version),
            ],
          );
        },
      ),
    );
  }
}

/// Everything recorded about this appointment, with who did it.
class _ActivityCard extends StatelessWidget {
  const _ActivityCard({required this.id, required this.version});

  final int id;
  final int version;

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<Json>(
      key: ValueKey(version),
      future: Get.find<ApiClient>()
          .get(
            'doctor/activity',
            query: {'area': 'appointments', 'entityId': id, 'limit': 100},
          )
          .then((v) => v as Json),
      builder: (context, snapshot) {
        if (!snapshot.hasData) return const SizedBox.shrink();
        final items = (snapshot.data!['items'] as List)
            .cast<Json>()
            .reversed
            .toList();
        if (items.isEmpty) return const SizedBox.shrink();
        return SectionCard(
          title: 'activity.title'.tr,
          children: [
            for (final i in items) ActivityEntry(item: i, showRecord: false),
          ],
        );
      },
    );
  }
}

/// One line of the activity log.
class ActivityEntry extends StatelessWidget {
  const ActivityEntry({super.key, required this.item, this.showRecord = true});

  final Json item;
  final bool showRecord;

  @override
  Widget build(BuildContext context) {
    final actor = item['actor'] as Json;
    final about = item['appointment'] as Json?;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            item['label'] as String,
            style: const TextStyle(fontWeight: FontWeight.w600),
          ),
          if (item['detail'] != null) Text('${item['detail']}'),
          if (showRecord && about != null)
            Text(
              '${about['patientName'] ?? ''} · ${fmtDate(about['date'] as String?)} ${fmtTime(about['startTime'] as String?)}',
              style: const TextStyle(fontSize: 12),
            ),
          Text(
            '${fmtMoment(item['at'] as String?)} · ${'actor.${actor['type']}'.tr} ${actor['name'] ?? '#${actor['id']}'}',
            style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
          ),
        ],
      ),
    );
  }
}
