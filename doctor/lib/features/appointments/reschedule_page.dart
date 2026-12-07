import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import 'appointment_parts.dart';
import 'slot_picker.dart';

/// Moves an appointment to another chamber, day, turn or serial.
class ReschedulePage extends StatefulWidget {
  const ReschedulePage({super.key, required this.appointment});

  final Json appointment;

  @override
  State<ReschedulePage> createState() => _ReschedulePageState();
}

class _ReschedulePageState extends State<ReschedulePage> {
  late int _chamberId = (widget.appointment['chamber'] as Json)['id'] as int;
  final _reason = TextEditingController();
  Place? _place;
  Json? _quote;
  var _busy = false;
  late final Future<List<Json>> _chambers;

  ApiClient get _api => Get.find<ApiClient>();
  int get _id => widget.appointment['id'] as int;

  @override
  void initState() {
    super.initState();
    _chambers = _api
        .get('doctor/chamber/options')
        .then((v) => (v as List).cast<Json>());
  }

  @override
  void dispose() {
    _reason.dispose();
    super.dispose();
  }

  Future<void> _loadQuote() async {
    final place = _place;
    if (place == null) {
      setState(() => _quote = null);
      return;
    }
    try {
      final q = await _api.get(
        'doctor/appointment/$_id/reschedule-quote',
        query: {'chamberId': _chamberId, 'date': place.date},
      ) as Json;
      if (mounted) setState(() => _quote = q);
    } catch (e) {
      showError(e);
    }
  }

  Future<void> _move() async {
    final place = _place!;
    setState(() => _busy = true);
    try {
      await _api.post(
        'doctor/appointment/$_id/reschedule',
        body: {
          'chamberId': _chamberId,
          'turnId': place.turnId,
          'date': place.date,
          if (place.slotNumber != null) 'slotNumber': place.slotNumber,
          if (_reason.text.trim().isNotEmpty) 'reason': _reason.text.trim(),
        },
      );
      showDone('act.moved'.tr);
      Get.back<bool>(result: true);
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  String _feeText() {
    final q = _quote;
    if (q == null) return '';
    if (q['allowed'] != true) return '${q['reason'] ?? ''}';
    final now = widget.appointment['fee'] as num?;
    final next = q['fee'] as num?;
    return now == next
        ? '${'move.feeStays'.tr} ${fmtMoney(now)}'
        : '${'move.feeChanges'.tr} ${fmtMoney(now)} → ${fmtMoney(next)}';
  }

  @override
  Widget build(BuildContext context) {
    final allowed = _quote == null || _quote!['allowed'] == true;
    return Scaffold(
      appBar: AppBar(title: Text('act.reschedule'.tr)),
      body: FutureBuilder<List<Json>>(
        future: _chambers,
        builder: (context, snapshot) {
          if (snapshot.hasError) {
            return ErrorView(
              error: snapshot.error!,
              onRetry: () => setState(() {}),
            );
          }
          if (!snapshot.hasData) {
            return const Center(child: CircularProgressIndicator());
          }
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text(
                '${'move.now'.tr}: ${fmtDate(widget.appointment['appointmentDate'] as String?)}, ${fmtTime(widget.appointment['slotStartTime'] as String?)}',
              ),
              const SizedBox(height: 12),
              DropdownButtonFormField<int>(
                initialValue: _chamberId,
                isExpanded: true,
                decoration: InputDecoration(labelText: 'booking.chamber'.tr),
                items: [
                  for (final c in snapshot.data!)
                    DropdownMenuItem(
                      value: c['id'] as int,
                      child: Text(
                        chamberName(c),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                ],
                onChanged: (v) => setState(() {
                  _chamberId = v!;
                  _place = null;
                  _quote = null;
                }),
              ),
              const SizedBox(height: 16),
              SlotPicker(
                chamberId: _chamberId,
                visitKind:
                    widget.appointment['visitKind'] as String? ??
                    'CONSULTATION',
                onChanged: (p) {
                  setState(() => _place = p);
                  _loadQuote();
                },
              ),
              const SizedBox(height: 16),
              TextField(
                controller: _reason,
                maxLength: 255,
                decoration: InputDecoration(labelText: 'common.reason'.tr),
              ),
              if (_quote != null)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Text(
                    _feeText(),
                    style: TextStyle(
                      fontWeight: FontWeight.w600,
                      color: allowed ? AppColors.text : AppColors.danger,
                    ),
                  ),
                ),
              FilledButton(
                onPressed: _place != null && allowed && !_busy ? _move : null,
                child: Text('move.confirm'.tr),
              ),
            ],
          );
        },
      ),
    );
  }
}
