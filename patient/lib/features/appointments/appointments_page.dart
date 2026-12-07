import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/widgets/async_body.dart';
import 'appointment_detail_page.dart';
import 'appointment_parts.dart';
import 'booking_page.dart';

/// The patient's appointments: upcoming and past.
class AppointmentsPage extends StatefulWidget {
  const AppointmentsPage({super.key});

  @override
  State<AppointmentsPage> createState() => _AppointmentsPageState();
}

class _AppointmentsPageState extends State<AppointmentsPage> {
  var _past = false;
  var _tick = 0;

  Future<List<Json>> _load() async {
    final today = todayDhaka();
    final data = await Get.find<ApiClient>().get(
      'patient/appointment',
      query: {
        'limit': 50,
        if (_past) 'to': addDays(today, -1) else 'from': today,
      },
    ) as Json;
    return (data['items'] as List).cast<Json>();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () async {
          await Get.to<void>(() => const BookingPage());
          if (mounted) setState(() => _tick++);
        },
        icon: const Icon(Icons.event_available),
        label: Text('booking.title'.tr),
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: SegmentedButton<bool>(
              segments: [
                ButtonSegment(value: false, label: Text('appt.upcoming'.tr)),
                ButtonSegment(value: true, label: Text('appt.past'.tr)),
              ],
              selected: {_past},
              onSelectionChanged: (v) => setState(() => _past = v.single),
            ),
          ),
          Expanded(
            child: AsyncBody<List<Json>>(
              key: ValueKey('$_past-$_tick'),
              load: _load,
              builder: (context, items, reload) {
                if (items.isEmpty) return EmptyView(text: 'appt.none'.tr);
                return ListView(
                  padding: const EdgeInsets.only(bottom: 90),
                  children: [
                    for (final a in items)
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
            ),
          ),
        ],
      ),
    );
  }
}
