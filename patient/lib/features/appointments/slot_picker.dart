import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';

/// A place chosen: a day, a turn and, when picked, a serial.
class Place {
  const Place(this.date, this.turnId, this.slotNumber);

  final String date;
  final int turnId;
  final int? slotNumber;
}

/// Picks a day, then a turn, then a serial for a chamber. The server decides
/// what is open: this only shows it.
class SlotPicker extends StatefulWidget {
  const SlotPicker({
    super.key,
    required this.chamberId,
    required this.visitKind,
    required this.onChanged,
    this.fromDate,
  });

  final int chamberId;
  final String visitKind;
  final ValueChanged<Place?> onChanged;
  final String? fromDate;

  @override
  State<SlotPicker> createState() => _SlotPickerState();
}

class _SlotPickerState extends State<SlotPicker> {
  Future<List<Json>>? _days;
  String? _date;
  int? _turnId;
  int? _slot;
  Future<List<Json>>? _slots;

  bool get _report => widget.visitKind == 'REPORT';

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void didUpdateWidget(SlotPicker old) {
    super.didUpdateWidget(old);
    if (old.chamberId != widget.chamberId ||
        old.visitKind != widget.visitKind) {
      _date = null;
      _turnId = null;
      _slot = null;
      _slots = null;
      widget.onChanged(null);
      _load();
    }
  }

  void _load() {
    final from = widget.fromDate ?? todayDhaka();
    _days = Get.find<ApiClient>()
        .get(
          'patient/appointment/availability',
          query: {
            'chamberId': widget.chamberId,
            'from': from,
            'to': addDays(from, 30),
          },
        )
        .then((v) => ((v as Json)['days'] as List).cast<Json>());
    setState(() {});
  }

  int _left(Json turn) {
    final report = turn['report'] as Json?;
    return (_report && report != null ? report['remaining'] : turn['remaining'])
        as int;
  }

  void _emit() {
    widget.onChanged(
      _date != null && _turnId != null ? Place(_date!, _turnId!, _slot) : null,
    );
  }

  void _pickTurn(String date, int turnId) {
    setState(() {
      _date = date;
      _turnId = turnId;
      _slot = null;
      _slots = Get.find<ApiClient>()
          .get(
            'patient/appointment/slots',
            query: {
              'turnId': turnId,
              'date': date,
              'visitKind': widget.visitKind,
            },
          )
          .then((v) => ((v as Json)['slots'] as List).cast<Json>());
    });
    _emit();
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<Json>>(
      future: _days,
      builder: (context, snapshot) {
        if (snapshot.hasError) {
          return ErrorView(error: snapshot.error!, onRetry: _load);
        }
        if (!snapshot.hasData) {
          return const Padding(
            padding: EdgeInsets.all(24),
            child: Center(child: CircularProgressIndicator()),
          );
        }
        final days = snapshot.data!;
        final open = [
          for (final d in days)
            if (d['isOpen'] == true &&
                (d['turns'] as List).cast<Json>().any((t) => _left(t) > 0))
              d,
        ];
        if (open.isEmpty) {
          return Padding(
            padding: const EdgeInsets.all(12),
            child: Text(
              'slots.none'.tr,
              style: const TextStyle(color: AppColors.textMuted),
            ),
          );
        }
        final chosen = open.cast<Json?>().firstWhere(
          (d) => d!['date'] == _date,
          orElse: () => null,
        );
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('slots.day'.tr, style: Theme.of(context).textTheme.titleSmall),
            const SizedBox(height: 6),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final d in open)
                  ChoiceChip(
                    label: Text(
                      '${weekdayKeys[serverWeekday(d['date'] as String)].tr} ${fmtDate(d['date'] as String?).split(' 20').first}',
                    ),
                    selected: _date == d['date'],
                    onSelected: (_) {
                      final turns = (d['turns'] as List)
                          .cast<Json>()
                          .where((t) => _left(t) > 0)
                          .toList();
                      setState(() {
                        _date = d['date'] as String;
                        _turnId = null;
                        _slot = null;
                        _slots = null;
                      });
                      if (turns.length == 1) {
                        _pickTurn(
                          d['date'] as String,
                          turns.single['turnId'] as int,
                        );
                      } else {
                        _emit();
                      }
                    },
                  ),
              ],
            ),
            if (chosen != null) ...[
              const SizedBox(height: 12),
              Text(
                'slots.turn'.tr,
                style: Theme.of(context).textTheme.titleSmall,
              ),
              const SizedBox(height: 6),
              for (final t in (chosen['turns'] as List).cast<Json>().where(
                (t) => _left(t) > 0,
              ))
                Card(
                  color: _turnId == t['turnId'] ? AppColors.brandTint : null,
                  child: ListTile(
                    dense: true,
                    title: Text(
                      '${fmtTime(t['startTime'] as String?)} - ${fmtTime(t['endTime'] as String?)}',
                    ),
                    subtitle: Text('${'slots.left'.tr}: ${_left(t)}'),
                    trailing: _turnId == t['turnId']
                        ? const Icon(Icons.check_circle, color: AppColors.brand)
                        : null,
                    onTap: () => _pickTurn(_date!, t['turnId'] as int),
                  ),
                ),
            ],
            if (_slots != null) ...[
              const SizedBox(height: 12),
              Text(
                'slots.serial'.tr,
                style: Theme.of(context).textTheme.titleSmall,
              ),
              const SizedBox(height: 6),
              FutureBuilder<List<Json>>(
                future: _slots,
                builder: (context, s) {
                  if (s.hasError) return Text(errorText(s.error!));
                  if (!s.hasData) return const LinearProgressIndicator();
                  final free = s.data!
                      .where((x) => x['status'] == 'FREE')
                      .toList();
                  return Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      ChoiceChip(
                        label: Text('slots.first'.tr),
                        selected: _slot == null,
                        onSelected: (_) {
                          setState(() => _slot = null);
                          _emit();
                        },
                      ),
                      for (final x in free)
                        ChoiceChip(
                          label: Text(
                            '${x['slotNumber']} · ${fmtTime(x['startTime'] as String?)}',
                          ),
                          selected: _slot == x['slotNumber'],
                          onSelected: (_) {
                            setState(() => _slot = x['slotNumber'] as int);
                            _emit();
                          },
                        ),
                    ],
                  );
                },
              ),
            ],
          ],
        );
      },
    );
  }
}
