import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../appointments/appointment_parts.dart';
import 'call_page.dart';

String _clock(int seconds) =>
    '${seconds ~/ 60}:${(seconds % 60).toString().padLeft(2, '0')}';

/// Online visit: buttons to call the patient, and every call made so far.
class CallCard extends StatefulWidget {
  const CallCard({
    super.key,
    required this.appointmentId,
    required this.patientName,
    required this.status,
  });

  final int appointmentId;
  final String patientName;

  /// Appointment status: calls are only possible while it is in progress.
  final String status;

  @override
  State<CallCard> createState() => _CallCardState();
}

class _CallCardState extends State<CallCard> {
  var _version = 0;

  Future<void> _call(String kind) async {
    await Get.to<void>(
      () => CallPage(
        appointmentId: widget.appointmentId,
        kind: kind,
        patientName: widget.patientName,
      ),
    );
    if (mounted) setState(() => _version++);
  }

  @override
  Widget build(BuildContext context) {
    if (!const {
      'CONFIRMED',
      'IN_PROGRESS',
      'ON_HOLD',
    }.contains(widget.status)) {
      return const SizedBox.shrink();
    }
    final ready = widget.status == 'IN_PROGRESS';
    return FutureBuilder<Json>(
      key: ValueKey(_version),
      future: Get.find<ApiClient>()
          .get('doctor/call/appointment/${widget.appointmentId}')
          .then((v) => v as Json),
      builder: (context, snapshot) {
        final log = snapshot.data;
        final calls = ((log?['calls'] as List?) ?? const []).cast<Json>();
        final summary = log?['summary'] as Json?;
        return SectionCard(
          title: 'call.title'.tr,
          children: [
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                FilledButton.icon(
                  onPressed: ready ? () => _call('AUDIO') : null,
                  icon: const Icon(Icons.call),
                  label: Text('call.audio'.tr),
                ),
                FilledButton.tonalIcon(
                  onPressed: ready ? () => _call('VIDEO') : null,
                  icon: const Icon(Icons.videocam),
                  label: Text('call.video'.tr),
                ),
              ],
            ),
            if (!ready)
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: Text(
                  widget.status == 'ON_HOLD'
                      ? 'call.resumeFirst'.tr
                      : 'call.startFirst'.tr,
                  style: const TextStyle(color: AppColors.textMuted),
                ),
              ),
            if (summary != null && calls.isNotEmpty) ...[
              const SizedBox(height: 12),
              Text(
                '${'call.attempts'.tr}: ${summary['attempts']} · '
                '${'call.answered'.tr}: ${summary['answered']} · '
                '${'call.talkTime'.tr}: ${_clock((summary['totalSeconds'] as num).toInt())}',
                style: const TextStyle(fontWeight: FontWeight.w600),
              ),
              for (final c in calls)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 4),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${'call.kind.${c['kind']}'.tr} · ${'call.status.${c['status']}'.tr}'
                        '${(c['durationSeconds'] as num) > 0 ? ' · ${_clock((c['durationSeconds'] as num).toInt())}' : ''}',
                      ),
                      Text(
                        fmtMoment(c['initiatedAt'] as String?),
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textMuted,
                        ),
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
}
