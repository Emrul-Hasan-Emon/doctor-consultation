import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/confirm.dart';

/// Days off: list, add (with the option to cancel that day's bookings) and
/// remove.
class SchedulePage extends StatefulWidget {
  const SchedulePage({super.key});

  @override
  State<SchedulePage> createState() => _SchedulePageState();
}

class _SchedulePageState extends State<SchedulePage> {
  var _tick = 0;

  ApiClient get _api => Get.find<ApiClient>();

  Future<void> _add() async {
    final today = DateTime.now();
    final date = await showDatePicker(
      context: context,
      initialDate: today,
      firstDate: today,
      lastDate: today.add(const Duration(days: 365)),
    );
    if (date == null || !mounted) return;
    final iso =
        '${date.year.toString().padLeft(4, '0')}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';
    final reason = await askReason('off.add'.tr, 'common.save'.tr);
    if (reason == null || !mounted) return;
    Future<void> send(bool cancel) => _api.post(
      'doctor/schedule/off-dates',
      body: {
        'date': iso,
        if (reason.isNotEmpty) 'reason': reason,
        if (cancel) 'cancelAppointments': true,
      },
    );
    try {
      await send(false);
      showDone('off.added'.tr);
    } on ApiException catch (e) {
      // The day has bookings: offer to cancel them.
      if (e.status == 409 || e.status == 400) {
        if (!mounted) return;
        final yes = await confirmDialog(
          'off.cancelTitle'.tr,
          e.message,
          'off.cancelYes'.tr,
        );
        if (!yes) return;
        try {
          await send(true);
          showDone('off.added'.tr);
        } catch (e2) {
          showError(e2);
        }
      } else {
        showError(e);
      }
    }
    if (mounted) setState(() => _tick++);
  }

  Future<void> _remove(Json off) async {
    final yes = await confirmDialog(
      'off.remove'.tr,
      fmtDate(off['date'] as String?),
      'off.remove'.tr,
    );
    if (!yes) return;
    try {
      await _api.delete('doctor/schedule/off-dates/${off['id']}');
      if (mounted) setState(() => _tick++);
    } catch (e) {
      showError(e);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('more.schedule'.tr)),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _add,
        icon: const Icon(Icons.event_busy),
        label: Text('off.add'.tr),
      ),
      body: AsyncBody<List<Json>>(
        key: ValueKey(_tick),
        load: () async {
          final data = await _api.get('doctor/schedule') as Json;
          return (data['offDates'] as List).cast<Json>();
        },
        builder: (context, items, reload) {
          if (items.isEmpty) return EmptyView(text: 'off.none'.tr);
          return ListView(
            padding: const EdgeInsets.only(bottom: 90),
            children: [
              for (final o in items)
                ListTile(
                  leading: const Icon(Icons.event_busy_outlined),
                  title: Text(fmtDate(o['date'] as String?)),
                  subtitle: Text('${o['reason'] ?? ''}'),
                  trailing: IconButton(
                    icon: const Icon(Icons.delete_outline),
                    onPressed: () => _remove(o),
                  ),
                ),
            ],
          );
        },
      ),
    );
  }
}
