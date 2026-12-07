import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/confirm.dart';
import '../../core/widgets/status_chip.dart';
import 'appointment_parts.dart';

class AppointmentDetailPage extends StatefulWidget {
  const AppointmentDetailPage({super.key, required this.id});

  final int id;

  @override
  State<AppointmentDetailPage> createState() => _AppointmentDetailPageState();
}

class _AppointmentDetailPageState extends State<AppointmentDetailPage> {
  var _tick = 0;

  Future<void> _cancel() async {
    final reason = await askReason('act.cancelTitle'.tr, 'act.cancel'.tr);
    if (reason == null) return;
    try {
      await Get.find<ApiClient>().post(
        'patient/appointment/${widget.id}/cancel',
        body: {if (reason.isNotEmpty) 'reason': reason},
      );
      showDone('act.cancelled'.tr);
      if (mounted) setState(() => _tick++);
    } catch (e) {
      showError(e);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('appt.detail'.tr)),
      body: AsyncBody<Json>(
        key: ValueKey(_tick),
        load: () async =>
            await Get.find<ApiClient>().get('patient/appointment/${widget.id}')
                as Json,
        builder: (context, a, reload) {
          final status = a['status'] as String;
          final chamber = a['chamber'] as Json;
          final log = (a['statusLog'] as List).cast<Json>();
          final open = status == 'PENDING' || status == 'CONFIRMED';
          return ListView(
            padding: const EdgeInsets.only(bottom: 24),
            children: [
              if (status == 'PENDING')
                Padding(
                  padding: const EdgeInsets.fromLTRB(12, 8, 12, 0),
                  child: Text(
                    'appt.pendingNote'.tr,
                    style: const TextStyle(color: AppColors.textMuted),
                  ),
                ),
              SectionCard(
                title: 'appt.detail'.tr,
                children: [
                  Align(
                    alignment: Alignment.centerLeft,
                    child: StatusChip(status),
                  ),
                  const SizedBox(height: 6),
                  InfoRow('appt.doctor'.tr, doctorName(a['doctor'] as Json)),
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
                  InfoRow(
                    'appt.address'.tr,
                    pick(
                      chamber['address'] as String?,
                      chamber['addressBN'] as String?,
                      isBangla,
                    ),
                  ),
                  if (status == 'CANCELLED')
                    InfoRow(
                      'appt.cancelReason'.tr,
                      '${a['cancelReason'] ?? ''}',
                    ),
                ],
              ),
              SectionCard(
                title: 'appt.history'.tr,
                children: [
                  for (final l in log)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 3),
                      child: Text(
                        '${l['fromStatus'] == null ? 'appt.requested'.tr : 'status.${l['toStatus']}'.tr}'
                        ' · ${fmtMoment(l['createdAt'] as String?)}'
                        '${l['reason'] != null ? ' · ${l['reason']}' : ''}',
                      ),
                    ),
                ],
              ),
              if (open)
                Padding(
                  padding: const EdgeInsets.all(12),
                  child: OutlinedButton(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: AppColors.danger,
                      minimumSize: const Size.fromHeight(48),
                    ),
                    onPressed: _cancel,
                    child: Text('act.cancel'.tr),
                  ),
                ),
            ],
          );
        },
      ),
    );
  }
}
