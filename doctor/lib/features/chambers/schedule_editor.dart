import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';

/// One editable turn (a block of hours on a day).
class TurnDraft {
  TurnDraft({
    this.id,
    this.start = '09:00',
    this.end = '12:00',
    this.max = '',
    this.maxReport = '',
    this.slot = '',
  });

  final int? id;
  String start;
  String end;
  String max;

  /// Separate report list only. Blank: as many as `max`.
  String maxReport;

  /// Blank: the doctor's consultation duration.
  String slot;

  /// Identifies the turn to the widget tree, even before it has an id.
  final key = UniqueKey();
}

class DayDraft {
  DayDraft(this.weekday, {this.isOff = false, List<TurnDraft>? turns})
    : turns = turns ?? [];

  final int weekday;
  bool isOff;
  List<TurnDraft> turns;
}

/// 'HH:mm:ss' -> 'HH:mm'.
String hm(String time) => time.length >= 5 ? time.substring(0, 5) : time;

int? minutesOf(String time) {
  final m = RegExp(r'^(\d{2}):(\d{2})').firstMatch(time);
  if (m == null) return null;
  final h = int.parse(m.group(1)!);
  final min = int.parse(m.group(2)!);
  return h > 23 || min > 59 ? null : h * 60 + min;
}

int? _int(String v) =>
    RegExp(r'^\d+$').hasMatch(v.trim()) ? int.parse(v) : null;

/// Seven days, Saturday first, from what the server sent.
List<DayDraft> toDrafts(List<Object?>? days) {
  final byDay = {for (final d in (days ?? const [])) (d as Json)['weekday']: d};
  return [
    for (var w = 0; w < 7; w++)
      DayDraft(
        w,
        isOff: (byDay[w]?['isOff'] as bool?) ?? false,
        turns: [
          for (final t in ((byDay[w]?['turns'] as List?) ?? const []))
            if ((t as Json)['isActive'] != false)
              TurnDraft(
                id: t['id'] as int?,
                start: hm('${t['startTime']}'),
                end: hm('${t['endTime']}'),
                max: '${t['maxPatients']}',
                maxReport: t['maxReportPatients'] == null
                    ? ''
                    : '${t['maxReportPatients']}',
                slot: t['slotDurationMinutes'] == null
                    ? ''
                    : '${t['slotDurationMinutes']}',
              ),
        ],
      ),
  ];
}

TurnDraft newTurn(int? defaultSlot) {
  final fit = slotsThatFit('09:00', '12:00', defaultSlot);
  return TurnDraft(
    max: '${(fit == null || fit < 1) ? 10 : (fit < 10 ? fit : 10)}',
    slot: defaultSlot == null ? '' : '$defaultSlot',
  );
}

int? slotsThatFit(String start, String end, int? slot) {
  final s = minutesOf(start);
  final e = minutesOf(end);
  if (s == null || e == null || slot == null || slot < 1) return null;
  return e <= s ? 0 : (e - s) ~/ slot;
}

int? effectiveSlot(TurnDraft t, int? defaultSlot) =>
    _int(t.slot) ?? defaultSlot;

/// Messages per weekday, each already in the language shown.
Map<int, List<String>> validateSchedule(
  List<DayDraft> days,
  int? defaultSlot,
  bool separateReports,
) {
  final out = <int, List<String>>{};
  for (final day in days) {
    final errors = <String>[];
    final ranges = <(int, int, int)>[];
    for (var i = 0; i < day.turns.length; i++) {
      final t = day.turns[i];
      final n = '${i + 1}';
      void add(String key, [Map<String, String> extra = const {}]) =>
          errors.add('${'sched.turn'.tr} $n: ${key.trParams({...extra})}');
      final s = minutesOf(t.start);
      final e = minutesOf(t.end);
      if (s == null || e == null) {
        add('sched.err.time');
      } else if (e <= s) {
        add('sched.err.order');
      } else {
        ranges.add((s, e, i));
      }
      final max = _int(t.max);
      if (max == null || max < 1) add('sched.err.max');
      if (t.slot.trim().isNotEmpty) {
        final sl = _int(t.slot);
        if (sl == null || sl < 1) add('sched.err.slot');
      }
      final fit = slotsThatFit(t.start, t.end, effectiveSlot(t, defaultSlot));
      if (fit != null && s != null && e != null && e > s) {
        if (fit < 1) {
          add('sched.err.short');
        } else if (max != null && max > fit) {
          add('sched.err.fit', {'n': '$fit'});
        }
      }
      if (separateReports && t.maxReport.trim().isNotEmpty) {
        final places = _int(t.maxReport);
        if (places == null) {
          add('sched.err.places');
        } else if (fit != null && fit > 0 && places > fit) {
          add('sched.err.placesFit', {'n': '$fit'});
        }
      }
    }
    ranges.sort((a, b) => a.$1.compareTo(b.$1));
    for (var i = 1; i < ranges.length; i++) {
      if (ranges[i].$1 < ranges[i - 1].$2) {
        errors.add(
          '${'sched.turn'.tr} ${ranges[i].$3 + 1}: ${'sched.err.overlap'.tr}',
        );
      }
    }
    if (errors.isNotEmpty) out[day.weekday] = errors;
  }
  return out;
}

/// Turns that overlap another active chamber of the same doctor.
Map<int, List<String>> clashesWith(List<DayDraft> days, List<Json> others) {
  final out = <int, List<String>>{};
  for (final day in days) {
    if (day.isOff) continue;
    for (var i = 0; i < day.turns.length; i++) {
      final t = day.turns[i];
      final s = minutesOf(t.start);
      final e = minutesOf(t.end);
      if (s == null || e == null) continue;
      for (final c in others) {
        final other = ((c['days'] as List?) ?? const [])
            .cast<Json>()
            .where((d) => d['weekday'] == day.weekday)
            .firstOrNull;
        if (other == null || other['isOff'] == true) continue;
        for (final o in ((other['turns'] as List?) ?? const []).cast<Json>()) {
          final os = minutesOf('${o['startTime']}');
          final oe = minutesOf('${o['endTime']}');
          if (o['isActive'] == false || os == null || oe == null) continue;
          if (s >= oe || os >= e) continue;
          final where = c['chamberType'] == 'ONLINE'
              ? 'chamber.online'.tr
              : (((c['hospital'] as Json?)?['name'] ??
                        c['name'] ??
                        'chamber.own'.tr)
                    as String);
          (out[day.weekday] ??= []).add(
            '${'sched.turn'.tr} ${i + 1}: ${'sched.err.clash'.trParams({'where': where, 'from': hm('${o['startTime']}'), 'to': hm('${o['endTime']}')})}',
          );
        }
      }
    }
  }
  return out;
}

List<Json> payloadDays(List<DayDraft> days, bool separateReports) => [
  for (final d in days)
    {
      'weekday': d.weekday,
      'isOff': d.isOff,
      'turns': d.isOff
          ? <Json>[]
          : [
              for (final t in d.turns)
                {
                  if (t.id != null) 'id': t.id,
                  'startTime': t.start,
                  'endTime': t.end,
                  'maxPatients': int.parse(t.max),
                  if (separateReports)
                    'maxReportPatients': t.maxReport.trim().isEmpty
                        ? null
                        : int.parse(t.maxReport),
                  if (t.slot.trim().isNotEmpty)
                    'slotDurationMinutes': int.parse(t.slot),
                },
            ],
    },
];

/// The seven days with their turns: open or off, add, copy, edit, remove.
class ScheduleEditor extends StatefulWidget {
  const ScheduleEditor({
    super.key,
    required this.days,
    required this.onChanged,
    required this.defaultSlot,
    required this.separateReports,
    required this.errors,
  });

  final List<DayDraft> days;
  final VoidCallback onChanged;
  final int? defaultSlot;
  final bool separateReports;

  /// Shown under each day; empty until there is something to say.
  final Map<int, List<String>> errors;

  @override
  State<ScheduleEditor> createState() => _ScheduleEditorState();
}

class _ScheduleEditorState extends State<ScheduleEditor> {
  void _changed() {
    setState(() {});
    widget.onChanged();
  }

  Future<void> _copy(DayDraft from) async {
    final picked = <int>{};
    final ok = await showDialog<bool>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, set) => AlertDialog(
          title: Text('sched.copyTitle'.tr),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('sched.copyNote'.tr),
                for (final d in widget.days)
                  if (d.weekday != from.weekday)
                    CheckboxListTile(
                      dense: true,
                      title: Text(weekdayKeys[d.weekday].tr),
                      value: picked.contains(d.weekday),
                      onChanged: (v) => set(
                        () => v == true
                            ? picked.add(d.weekday)
                            : picked.remove(d.weekday),
                      ),
                    ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: Text('common.cancel'.tr),
            ),
            FilledButton(
              onPressed: picked.isEmpty
                  ? null
                  : () => Navigator.pop(context, true),
              child: Text('sched.copy'.tr),
            ),
          ],
        ),
      ),
    );
    if (ok != true) return;
    for (final d in widget.days.where((d) => picked.contains(d.weekday))) {
      d.isOff = from.isOff;
      d.turns = [
        for (final t in from.turns)
          TurnDraft(
            start: t.start,
            end: t.end,
            max: t.max,
            maxReport: t.maxReport,
            slot: t.slot,
          ),
      ];
    }
    _changed();
  }

  Future<void> _pickTime(TurnDraft t, bool start) async {
    final now = minutesOf(start ? t.start : t.end) ?? 540;
    final picked = await showTimePicker(
      context: context,
      initialTime: TimeOfDay(hour: now ~/ 60, minute: now % 60),
    );
    if (picked == null) return;
    final text =
        '${picked.hour.toString().padLeft(2, '0')}:${picked.minute.toString().padLeft(2, '0')}';
    if (start) {
      t.start = text;
    } else {
      t.end = text;
    }
    _changed();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final day in widget.days)
          Card(
            margin: const EdgeInsets.symmetric(vertical: 4),
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          weekdayKeys[day.weekday].tr,
                          style: const TextStyle(fontWeight: FontWeight.w700),
                        ),
                      ),
                      Text(
                        day.isOff ? 'sched.off'.tr : 'sched.open'.tr,
                        style: TextStyle(
                          fontSize: 12,
                          color: day.isOff
                              ? AppColors.textMuted
                              : const Color(0xFF15803D),
                        ),
                      ),
                      Switch(
                        value: !day.isOff,
                        onChanged: (open) {
                          day.isOff = !open;
                          if (!open) day.turns = [];
                          _changed();
                        },
                      ),
                    ],
                  ),
                  if (!day.isOff)
                    Wrap(
                      spacing: 8,
                      children: [
                        OutlinedButton.icon(
                          onPressed: () {
                            day.turns.add(newTurn(widget.defaultSlot));
                            _changed();
                          },
                          icon: const Icon(Icons.add),
                          label: Text('sched.addTurn'.tr),
                        ),
                        if (day.turns.isNotEmpty)
                          TextButton.icon(
                            onPressed: () => _copy(day),
                            icon: const Icon(Icons.copy),
                            label: Text('sched.copyTo'.tr),
                          ),
                      ],
                    ),
                  if (!day.isOff && day.turns.isEmpty)
                    Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Text(
                        'sched.noTurns'.tr,
                        style: const TextStyle(color: AppColors.textMuted),
                      ),
                    ),
                  for (var i = 0; i < day.turns.length; i++)
                    _turn(day, day.turns[i], i),
                  for (final m
                      in widget.errors[day.weekday] ?? const <String>[])
                    Padding(
                      padding: const EdgeInsets.only(top: 4),
                      child: Text(
                        m,
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.danger,
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
      ],
    );
  }

  Widget _turn(DayDraft day, TurnDraft t, int i) {
    final fit = slotsThatFit(
      t.start,
      t.end,
      effectiveSlot(t, widget.defaultSlot),
    );
    final max = _int(t.max);
    final bookable = fit == null
        ? null
        : (max == null ? fit : (max < fit ? max : fit));
    Widget number(
      String label,
      String value,
      void Function(String) set, {
      String? hint,
    }) => SizedBox(
      width: 110,
      child: TextFormField(
        initialValue: value,
        keyboardType: TextInputType.number,
        decoration: InputDecoration(
          labelText: label,
          hintText: hint,
          isDense: true,
        ),
        onChanged: (v) {
          set(v);
          setState(() {});
          widget.onChanged();
        },
      ),
    );
    return Container(
      key: t.key,
      margin: const EdgeInsets.only(top: 8),
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        color: const Color(0xFFFAFAFA),
        border: Border.all(color: const Color(0xFFE4E4E7)),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text(
                '${'sched.turn'.tr} ${i + 1}',
                style: const TextStyle(fontWeight: FontWeight.w600),
              ),
              const Spacer(),
              IconButton(
                tooltip: 'sched.removeTurn'.tr,
                icon: const Icon(Icons.delete_outline, color: AppColors.danger),
                onPressed: () {
                  day.turns.remove(t);
                  _changed();
                },
              ),
            ],
          ),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            crossAxisAlignment: WrapCrossAlignment.end,
            children: [
              OutlinedButton(
                onPressed: () => _pickTime(t, true),
                child: Text('${'sched.start'.tr} ${fmtTime(t.start)}'),
              ),
              OutlinedButton(
                onPressed: () => _pickTime(t, false),
                child: Text('${'sched.end'.tr} ${fmtTime(t.end)}'),
              ),
              number('sched.max'.tr, t.max, (v) => t.max = v),
              if (widget.separateReports)
                number(
                  'sched.reportPlaces'.tr,
                  t.maxReport,
                  (v) => t.maxReport = v,
                  hint: t.max,
                ),
              number(
                'sched.period'.tr,
                t.slot,
                (v) => t.slot = v,
                hint: widget.defaultSlot == null
                    ? null
                    : '${widget.defaultSlot}',
              ),
            ],
          ),
          Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(
              fit == null
                  ? 'sched.capacityUnknown'.tr
                  : 'sched.capacity'.trParams({
                      'fit': '$fit',
                      'bookable': '${bookable ?? 0}',
                    }),
              style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
            ),
          ),
        ],
      ),
    );
  }
}
