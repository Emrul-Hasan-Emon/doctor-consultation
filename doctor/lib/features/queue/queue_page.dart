import 'dart:async';

import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_detail_page.dart';
import '../appointments/appointment_parts.dart';
import '../prescription/prescription_page.dart';

const _amber = Color(0xFFB45309);
const _green = Color(0xFF15803D);

int _minutes(String time) =>
    int.parse(time.substring(0, 2)) * 60 + int.parse(time.substring(3, 5));

/// Minutes since midnight in Dhaka.
int _nowMinutes() {
  final at = DateTime.now().toUtc().add(const Duration(hours: 6));
  return at.hour * 60 + at.minute;
}

/// "25 min", "1 h 5 min".
String _span(int mins) => mins < 60
    ? '$mins ${'queue.min'.tr}'
    : '${mins ~/ 60} h ${mins % 60} ${'queue.min'.tr}';

int _bySlot(Json a, Json b) {
  final t = (a['slotStartTime'] as String).compareTo(
    b['slotStartTime'] as String,
  );
  return t != 0
      ? t
      : (a['slotNumber'] as int).compareTo(b['slotNumber'] as int);
}

/// Those who are here first, in the order they came; then the rest by slot.
int _byQueue(Json a, Json b) {
  final x = a['arrivedAt'] as String?;
  final y = b['arrivedAt'] as String?;
  if (x != null && y != null) {
    final c = x.compareTo(y);
    return c != 0 ? c : _bySlot(a, b);
  }
  if (x != null) return -1;
  if (y != null) return 1;
  return _bySlot(a, b);
}

/// Today's patients as a line: who is being seen, who is next, who is here.
class QueuePage extends StatefulWidget {
  const QueuePage({super.key});

  @override
  State<QueuePage> createState() => _QueuePageState();
}

class _QueuePageState extends State<QueuePage> {
  final _api = Get.find<ApiClient>();
  Future<void> Function()? _reload;
  var _busy = false;
  var _now = _nowMinutes();
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    // Staff note arrivals on another screen: stay current.
    _timer = Timer.periodic(const Duration(seconds: 30), (_) {
      if (!mounted) return;
      setState(() {
        _now = _nowMinutes();
      });
      if (!_busy) _reload?.call();
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _run(Future<void> Function() action) async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      await action();
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) {
        setState(() => _busy = false);
        await _reload?.call();
      }
    }
  }

  Future<void> _status(Json a, String status) => _run(
    () => _api.patch(
      'doctor/appointment/${a['id']}/status',
      body: {'status': status},
    ),
  );

  Future<void> _arrival(Json a) => _run(
    () => _api.post(
      'doctor/appointment/${a['id']}/arrival',
      body: {'arrived': a['arrivedAt'] == null},
    ),
  );

  Future<void> _open(Json a) async {
    await Get.to<void>(() => AppointmentDetailPage(id: a['id'] as int));
    if (mounted) await _reload?.call();
  }

  Future<void> _prescribe(Json a) async {
    await Get.to<void>(() => PrescriptionPage(appointmentId: a['id'] as int));
    if (mounted) await _reload?.call();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('queue.title'.tr)),
      body: AsyncBody<List<Json>>(
        load: () async {
          final data = await _api.get(
            'doctor/appointment',
            query: {'date': todayDhaka(), 'order': 'asc', 'limit': 100},
          ) as Json;
          return (data['items'] as List).cast<Json>();
        },
        builder: (context, rows, reload) {
          _reload = reload;
          if (rows.isEmpty) {
            return ListView(
              children: [
                Padding(
                  padding: const EdgeInsets.all(32),
                  child: Center(child: Text('queue.noneToday'.tr)),
                ),
              ],
            );
          }
          String status(Json a) => a['status'] as String;
          final seeing = rows.where((a) => status(a) == 'IN_PROGRESS').toList();
          final held = rows.where((a) => status(a) == 'ON_HOLD').toList();
          final waiting =
              rows
                  .where(
                    (a) => status(a) == 'PENDING' || status(a) == 'CONFIRMED',
                  )
                  .toList()
                ..sort(_byQueue);
          final seen = rows.where((a) => status(a) == 'COMPLETED').length;
          final gone = rows
              .where((a) => status(a) == 'NO_SHOW' || status(a) == 'CANCELLED')
              .length;
          final here = waiting.where((a) => a['arrivedAt'] != null).length;
          final next = waiting.isEmpty ? null : waiting.first;
          final behind = next == null
              ? 0
              : (_now - _minutes(next['slotStartTime'] as String)).clamp(
                  0,
                  1440,
                );

          Widget stat(String label, int value) => Expanded(
            child: Card(
              child: Padding(
                padding: const EdgeInsets.symmetric(
                  vertical: 12,
                  horizontal: 4,
                ),
                child: Column(
                  children: [
                    Text(
                      '$value',
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w700,
                        color: AppColors.brand,
                      ),
                    ),
                    Text(
                      label,
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: 11,
                        color: AppColors.textMuted,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          );

          return ListView(
            padding: const EdgeInsets.fromLTRB(8, 8, 8, 24),
            children: [
              Row(
                children: [
                  stat('queue.waiting'.tr, waiting.length),
                  stat('queue.arrived'.tr, here),
                  stat('queue.seen'.tr, seen),
                  stat('queue.gone'.tr, gone),
                ],
              ),
              if (behind >= 10 && seeing.isEmpty && next != null)
                Card(
                  color: const Color(0xFFFFFBEB),
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Text(
                      'queue.behind'.trParams({
                        'name': patientName(next['patient'] as Json),
                        'span': _span(behind),
                      }),
                    ),
                  ),
                ),
              _heading(context, 'queue.nowSeeing'.tr),
              if (seeing.isEmpty && next == null)
                _note('queue.nobodyWith'.tr)
              else if (seeing.isEmpty && next != null)
                Card(
                  margin: const EdgeInsets.symmetric(
                    horizontal: 4,
                    vertical: 4,
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'queue.nextIs'.trParams({
                                'name': patientName(next['patient'] as Json),
                              }) +
                              (next['arrivedAt'] != null
                                  ? ' ${'queue.isHere'.tr}'
                                  : ''),
                        ),
                        const SizedBox(height: 8),
                        FilledButton.icon(
                          onPressed: _busy
                              ? null
                              : () => _status(next, 'IN_PROGRESS'),
                          icon: const Icon(Icons.play_arrow),
                          label: Text('queue.startNext'.tr),
                        ),
                      ],
                    ),
                  ),
                ),
              for (final a in seeing) _seeingCard(a),
              _heading(context, 'queue.waitingList'.tr),
              if (waiting.isEmpty) _note('queue.noOne'.tr),
              for (var i = 0; i < waiting.length; i++)
                _waitingCard(waiting[i], i + 1),
              if (held.isNotEmpty) ...[
                _heading(context, 'queue.onHold'.tr),
                for (final a in held) _heldCard(a),
              ],
            ],
          );
        },
      ),
    );
  }

  Widget _heading(BuildContext context, String text) => Padding(
    padding: const EdgeInsets.fromLTRB(8, 16, 8, 4),
    child: Text(text, style: Theme.of(context).textTheme.titleSmall),
  );

  Widget _note(String text) => Padding(
    padding: const EdgeInsets.all(12),
    child: Text(text, style: const TextStyle(color: AppColors.textMuted)),
  );

  String _sub(Json a) =>
      '${serialText(a)} · ${fmtTime(a['slotStartTime'] as String?)} · '
      '${chamberName(a['chamber'] as Json)}';

  Widget _seeingCard(Json a) {
    final online = (a['chamber'] as Json)['chamberType'] == 'ONLINE';
    return Card(
      color: const Color(0xFFF0FDFA),
      margin: const EdgeInsets.symmetric(horizontal: 4, vertical: 4),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            InkWell(onTap: () => _open(a), child: _who(a)),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 4,
              children: [
                OutlinedButton.icon(
                  onPressed: () => _prescribe(a),
                  icon: const Icon(Icons.description_outlined),
                  label: Text('queue.prescription'.tr),
                ),
                if (online)
                  OutlinedButton.icon(
                    onPressed: () => _open(a),
                    icon: const Icon(Icons.videocam_outlined),
                    label: Text('queue.call'.tr),
                  ),
                OutlinedButton.icon(
                  onPressed: _busy ? null : () => _status(a, 'ON_HOLD'),
                  icon: const Icon(Icons.pause),
                  label: Text('queue.hold'.tr),
                ),
                FilledButton.icon(
                  onPressed: _busy ? null : () => _status(a, 'COMPLETED'),
                  icon: const Icon(Icons.check),
                  label: Text('queue.complete'.tr),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _waitingCard(Json a, int place) {
    final arrivedAt = a['arrivedAt'] as String?;
    final late =
        arrivedAt == null &&
        _now - _minutes(a['slotStartTime'] as String) >= 10;
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 4, vertical: 4),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            InkWell(
              onTap: () => _open(a),
              child: Row(
                children: [
                  CircleAvatar(
                    radius: 16,
                    child: Text(
                      '$place',
                      style: const TextStyle(fontWeight: FontWeight.w700),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(child: _who(a)),
                ],
              ),
            ),
            const SizedBox(height: 6),
            Wrap(
              spacing: 6,
              children: [
                if (a['status'] == 'PENDING')
                  _badge('queue.notConfirmed'.tr, _amber),
                if (arrivedAt != null)
                  _badge('${'queue.arrivedAt'.tr} ${_clock(arrivedAt)}', _green)
                else if (late)
                  _badge(
                    'queue.slotBegan'.trParams({
                      'span': _span(
                        _now - _minutes(a['slotStartTime'] as String),
                      ),
                    }),
                    _amber,
                  ),
              ],
            ),
            Wrap(
              spacing: 8,
              runSpacing: 4,
              children: [
                OutlinedButton.icon(
                  onPressed: _busy ? null : () => _arrival(a),
                  icon: const Icon(Icons.how_to_reg_outlined),
                  label: Text(
                    arrivedAt != null ? 'queue.notHere'.tr : 'queue.here'.tr,
                  ),
                ),
                FilledButton.icon(
                  onPressed: _busy ? null : () => _status(a, 'IN_PROGRESS'),
                  icon: const Icon(Icons.play_arrow),
                  label: Text('queue.start'.tr),
                ),
                TextButton(
                  onPressed: _busy ? null : () => _status(a, 'NO_SHOW'),
                  child: Text('queue.noShow'.tr),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _heldCard(Json a) => Card(
    margin: const EdgeInsets.symmetric(horizontal: 4, vertical: 4),
    child: Padding(
      padding: const EdgeInsets.all(12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          InkWell(onTap: () => _open(a), child: _who(a)),
          const SizedBox(height: 8),
          FilledButton.icon(
            onPressed: _busy ? null : () => _status(a, 'IN_PROGRESS'),
            icon: const Icon(Icons.play_arrow),
            label: Text('queue.resume'.tr),
          ),
        ],
      ),
    ),
  );

  Widget _who(Json a) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(
        patientName(a['patient'] as Json),
        style: const TextStyle(fontWeight: FontWeight.w600),
      ),
      Text(
        _sub(a),
        style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
      ),
    ],
  );

  Widget _badge(String text, Color color) => Chip(
    label: Text(text, style: TextStyle(fontSize: 11, color: color)),
    visualDensity: VisualDensity.compact,
    side: BorderSide(color: color),
    backgroundColor: color.withValues(alpha: 0.08),
  );

  /// "5:10 PM" in Dhaka time.
  String _clock(String iso) {
    final at = DateTime.parse(iso).toUtc().add(const Duration(hours: 6));
    return fmtTime(
      '${at.hour.toString().padLeft(2, '0')}:${at.minute.toString().padLeft(2, '0')}',
    );
  }
}
