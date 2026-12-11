import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_detail_page.dart';
import '../appointments/appointment_parts.dart';
import 'chamber_form_page.dart';
import 'chamber_history_page.dart';
import 'schedule_editor.dart';

String _within(Json r) {
  final v = r['withinValue'];
  final unit = r['withinUnit'] == 'DAY'
      ? 'chamber.dayWord'.tr
      : 'chamber.monthWord'.tr;
  return '${fmtMoney(r['fee'] as num?)} ${'chamber.within.lower'.tr} $v $unit';
}

String feeRulesText(List<Json> rules, String kind) =>
    rules.where((r) => r['kind'] == kind).map(_within).join(', ');

/// One chamber: facts, fees, weekly hours, its bookings and recent changes.
class ChamberDetailPage extends StatefulWidget {
  const ChamberDetailPage({super.key, required this.id});

  final int id;

  @override
  State<ChamberDetailPage> createState() => _ChamberDetailPageState();
}

class _ChamberDetailPageState extends State<ChamberDetailPage> {
  final _api = Get.find<ApiClient>();
  Future<void> Function()? _reload;
  Json? _chamber;

  Future<void> _edit() async {
    final result = await Get.to<Object>(
      () => ChamberFormPage(chamber: _chamber),
    );
    if (result == 'deleted') {
      Get.back<bool>(result: true);
    } else if (mounted) {
      await _reload?.call();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          _chamber == null ? 'more.chambers'.tr : chamberName(_chamber!),
        ),
        actions: [
          if (_chamber != null)
            IconButton(
              tooltip: 'chamber.edit'.tr,
              icon: const Icon(Icons.edit_outlined),
              onPressed: _edit,
            ),
        ],
      ),
      body: AsyncBody<Json>(
        load: () async {
          final c = await _api.get('doctor/chamber/${widget.id}') as Json;
          if (mounted) setState(() => _chamber = c);
          return c;
        },
        builder: (context, c, reload) {
          _reload = reload;
          final rules = ((c['feeRules'] as List?) ?? const []).cast<Json>();
          final follow = feeRulesText(rules, 'CONSULTATION');
          final report = c['chargesReportFee'] == true
              ? feeRulesText(rules, 'REPORT')
              : 'chamber.free'.tr;
          final days = toDrafts(c['days'] as List?);
          final hospital = c['hospital'] as Json?;
          return ListView(
            padding: const EdgeInsets.only(bottom: 24),
            children: [
              SectionCard(
                title: 'chamber.basic'.tr,
                children: [
                  InfoRow('chamber.type'.tr, 'chamber.${c['chamberType']}'.tr),
                  if (hospital != null)
                    InfoRow(
                      'chamber.hospital'.tr,
                      pick(
                        hospital['name'] as String?,
                        hospital['nameBN'] as String?,
                        isBangla,
                      ),
                    ),
                  InfoRow(
                    'chamber.address'.tr,
                    [
                      c['address'],
                      (c['district'] as Json?)?['name'],
                      (c['division'] as Json?)?['name'],
                    ].where((v) => v != null && '$v'.isNotEmpty).join(', '),
                  ),
                  InfoRow(
                    'chamber.description'.tr,
                    '${c['description'] ?? ''}',
                  ),
                  InfoRow(
                    'chamber.advanceDays'.tr,
                    '${c['advanceBookingDays']}',
                  ),
                  InfoRow(
                    'chamber.statusLabel'.tr,
                    c['isActive'] == false
                        ? 'chamber.inactive'.tr
                        : 'chamber.activeWord'.tr,
                  ),
                ],
              ),
              SectionCard(
                title: 'chamber.fees'.tr,
                children: [
                  InfoRow('appt.fee'.tr, fmtMoney(c['fee'] as num?)),
                  InfoRow(
                    'chamber.followUps'.tr,
                    follow.isEmpty ? 'chamber.noFollowUpFee'.tr : follow,
                  ),
                  InfoRow('chamber.report'.tr, report),
                  InfoRow(
                    'chamber.serials'.tr,
                    'chamber.serials.${c['reportSerialMode']}'.tr,
                  ),
                  InfoRow('pay.mode'.tr, 'pay.mode.${c['paymentMode']}'.tr),
                ],
              ),
              SectionCard(
                title: 'chamber.weekly'.tr,
                children: [
                  for (final d in days)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 3),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          SizedBox(
                            width: 96,
                            child: Text(
                              weekdayKeys[d.weekday].tr,
                              style: const TextStyle(
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                          Expanded(
                            child: Text(
                              d.isOff
                                  ? 'sched.off'.tr
                                  : d.turns.isEmpty
                                  ? '—'
                                  : d.turns
                                        .map(
                                          (t) =>
                                              '${fmtTime(t.start)} - ${fmtTime(t.end)} (${t.max})',
                                        )
                                        .join('\n'),
                              style: TextStyle(
                                color: d.isOff || d.turns.isEmpty
                                    ? AppColors.textMuted
                                    : null,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
              _Bookings(chamberId: widget.id),
              _RecentChanges(chamberId: widget.id),
            ],
          );
        },
      ),
    );
  }
}

/// Everyone booked at one chamber.
class _Bookings extends StatefulWidget {
  const _Bookings({required this.chamberId});

  final int chamberId;

  @override
  State<_Bookings> createState() => _BookingsState();
}

class _BookingsState extends State<_Bookings> {
  final _api = Get.find<ApiClient>();
  var _tab = 'upcoming';
  late Future<List<Json>> _future = _load();

  Future<List<Json>> _load() async {
    final today = todayDhaka();
    final query = <String, Object?>{
      'chamberId': widget.chamberId,
      'limit': 20,
      ...switch (_tab) {
        'upcoming' => {'from': today, 'order': 'asc'},
        'past' => {'to': addDays(today, -1), 'order': 'desc'},
        _ => {'order': 'desc'},
      },
    };
    final data = await _api.get('doctor/appointment', query: query) as Json;
    return (data['items'] as List).cast<Json>();
  }

  @override
  Widget build(BuildContext context) {
    return SectionCard(
      title: 'chamber.bookings'.tr,
      children: [
        SegmentedButton<String>(
          segments: [
            ButtonSegment(
              value: 'upcoming',
              label: Text('chamber.upcoming'.tr),
            ),
            ButtonSegment(value: 'past', label: Text('chamber.past'.tr)),
            ButtonSegment(value: 'all', label: Text('chamber.all'.tr)),
          ],
          selected: {_tab},
          onSelectionChanged: (v) => setState(() {
            _tab = v.first;
            _future = _load();
          }),
        ),
        FutureBuilder<List<Json>>(
          future: _future,
          builder: (context, s) {
            if (s.hasError) {
              return Padding(
                padding: const EdgeInsets.all(12),
                child: Text(errorText(s.error!)),
              );
            }
            if (!s.hasData) {
              return const Padding(
                padding: EdgeInsets.all(16),
                child: Center(child: CircularProgressIndicator()),
              );
            }
            if (s.data!.isEmpty) {
              return Padding(
                padding: const EdgeInsets.all(12),
                child: Text(
                  'chamber.noBookings'.tr,
                  style: const TextStyle(color: AppColors.textMuted),
                ),
              );
            }
            return Column(
              children: [
                for (final a in s.data!)
                  AppointmentTile(
                    item: a,
                    onTap: () async {
                      await Get.to<void>(
                        () => AppointmentDetailPage(id: a['id'] as int),
                      );
                      if (mounted) setState(() => _future = _load());
                    },
                  ),
              ],
            );
          },
        ),
      ],
    );
  }
}

/// The latest five changes, and a way to all of them.
class _RecentChanges extends StatelessWidget {
  const _RecentChanges({required this.chamberId});

  final int chamberId;

  @override
  Widget build(BuildContext context) {
    return SectionCard(
      title: 'chamber.history'.tr,
      children: [
        FutureBuilder<Json>(
          future: Get.find<ApiClient>()
              .get('doctor/chamber/$chamberId/changes', query: {'limit': 5})
              .then((v) => v as Json),
          builder: (context, s) {
            if (s.hasError) return Text(errorText(s.error!));
            if (!s.hasData) {
              return const Center(child: CircularProgressIndicator());
            }
            final items = (s.data!['items'] as List).cast<Json>();
            final total = (s.data!['meta'] as Json)['total'] as int;
            if (items.isEmpty) return Text('chamber.noChanges'.tr);
            return Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                for (final e in items) ChangeEntry(entry: e),
                if (total > items.length)
                  TextButton(
                    onPressed: () => Get.to<void>(
                      () => ChamberHistoryPage(chamberId: chamberId),
                    ),
                    child: Text('${'chamber.viewAll'.tr} ($total)'),
                  ),
              ],
            );
          },
        ),
      ],
    );
  }
}
