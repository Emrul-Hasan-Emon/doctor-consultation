import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/cursor_list.dart';
import '../home/home_nav.dart';
import 'appointment_detail_page.dart';
import 'appointment_parts.dart';
import 'booking_page.dart';

const _statuses = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

/// The patient's bookings, newest first, with filters for when and for status.
class AppointmentsPage extends StatefulWidget {
  const AppointmentsPage({super.key});

  @override
  State<AppointmentsPage> createState() => _AppointmentsPageState();
}

class _AppointmentsPageState extends State<AppointmentsPage> {
  final _list = GlobalKey<CursorListState>();
  String _when = 'all';
  String? _status;

  Future<CursorPage> _load(int? cursor) async {
    final today = todayDhaka();
    return readPage(
      await Get.find<ApiClient>().get(
        'patient/appointment/feed',
        query: {
          'cursor': cursor,
          'limit': 15,
          'status': _status,
          if (_when == 'upcoming') 'from': today,
          if (_when == 'past') 'to': addDays(today, -1),
        },
      ),
    );
  }

  void _change(void Function() f) {
    setState(f);
    _list.currentState?.reload();
  }

  Future<void> _book() async {
    final session = Get.find<SessionController>();
    if (session.doctorId == null) {
      // Choose a doctor first: that is what the Doctors tab is for.
      Get.find<HomeNav>().tab.value = HomeNav.doctors;
      showError(ApiException(400, ['booking.pickDoctor'.tr]));
      return;
    }
    await Get.to<void>(() => const BookingPage());
    _list.currentState?.reload();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _book,
        icon: const Icon(Icons.event_available),
        label: Text('booking.title'.tr),
      ),
      body: CursorList(
        key: _list,
        emptyText: 'appt.none'.tr,
        padding: const EdgeInsets.only(bottom: 96),
        load: _load,
        header: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(12, 12, 12, 4),
              child: SegmentedButton<String>(
                showSelectedIcon: false,
                segments: [
                  ButtonSegment(value: 'all', label: Text('appt.all'.tr)),
                  ButtonSegment(
                    value: 'upcoming',
                    label: Text('appt.upcoming'.tr),
                  ),
                  ButtonSegment(value: 'past', label: Text('appt.past'.tr)),
                ],
                selected: {_when},
                onSelectionChanged: (v) => _change(() => _when = v.single),
              ),
            ),
            SizedBox(
              height: 46,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 10),
                children: [
                  for (final s in _statuses)
                    Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 3,
                        vertical: 6,
                      ),
                      child: FilterChip(
                        label: Text('status.$s'.tr),
                        selected: _status == s,
                        selectedColor: AppColors.brandTint,
                        onSelected: (on) =>
                            _change(() => _status = on ? s : null),
                      ),
                    ),
                ],
              ),
            ),
          ],
        ),
        itemBuilder: (context, a) => AppointmentTile(
          item: a,
          onTap: () async {
            await Get.to<void>(() => AppointmentDetailPage(id: a['id'] as int));
            _list.currentState?.reload();
          },
        ),
      ),
    );
  }
}
