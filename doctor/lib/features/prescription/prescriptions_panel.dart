import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_parts.dart';
import 'prescription_page.dart';

class PrescriptionRow {
  PrescriptionRow(Json j)
    : id = j['id'] as int,
      sequence = j['sequence'] as int,
      completed = j['status'] == 'COMPLETED',
      completedAt = j['completedAt'] as String?;

  final int id;
  final int sequence;
  final bool completed;
  final String? completedAt;
}

/// Every prescription of one visit (up to three), with a way to write another.
class PrescriptionsPanel extends StatefulWidget {
  const PrescriptionsPanel({
    super.key,
    required this.appointmentId,
    required this.written,
  });

  final int appointmentId;

  /// The visit has started, so a prescription may be written.
  final bool written;

  @override
  State<PrescriptionsPanel> createState() => _PrescriptionsPanelState();
}

class _PrescriptionsPanelState extends State<PrescriptionsPanel> {
  final _api = Get.find<ApiClient>();
  late Future<List<PrescriptionRow>> _future = _load();
  var _busy = false;

  Future<List<PrescriptionRow>> _load() async => ((await _api.get(
    'doctor/diagnosis/appointment/${widget.appointmentId}/all',
  )) as List).cast<Json>().map(PrescriptionRow.new).toList();

  void _refresh() => setState(() => _future = _load());

  Future<void> _open(PrescriptionRow p) async {
    await Get.to<void>(
      () => PrescriptionPage(
        appointmentId: widget.appointmentId,
        // A finished one is read by its number; a draft is continued.
        sequence: p.completed ? p.sequence : null,
      ),
    );
    if (mounted) _refresh();
  }

  Future<void> _another() async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      await _api.post(
        'doctor/diagnosis/appointment/${widget.appointmentId}/another',
      );
      if (!mounted) return;
      await Get.to<void>(
        () => PrescriptionPage(appointmentId: widget.appointmentId),
      );
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) {
        setState(() => _busy = false);
        _refresh();
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<PrescriptionRow>>(
      future: _future,
      builder: (context, s) {
        final rows = s.data ?? const <PrescriptionRow>[];
        if (rows.isEmpty) return const SizedBox.shrink();
        final canAnother =
            rows.length < 3 && rows.every((p) => p.completed) && widget.written;
        return SectionCard(
          title: 'rx.panel'.tr,
          children: [
            Text(
              'rx.upToThree'.tr,
              style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
            ),
            for (final p in rows)
              ListTile(
                contentPadding: EdgeInsets.zero,
                title: Text('${'rx.title'.tr} ${p.sequence}'),
                subtitle: Text(
                  p.completed
                      ? '${'rx.completedOn'.tr} ${fmtMoment(p.completedAt)}'
                      : 'rx.draftNotDone'.tr,
                ),
                trailing: TextButton(
                  onPressed: () => _open(p),
                  child: Text(p.completed ? 'rx.view'.tr : 'rx.continue'.tr),
                ),
              ),
            if (canAnother)
              OutlinedButton(
                onPressed: _busy ? null : _another,
                child: Text('rx.another'.tr),
              ),
          ],
        );
      },
    );
  }
}
