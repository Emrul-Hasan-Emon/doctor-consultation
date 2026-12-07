import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../patients/patient_picker.dart';
import 'appointment_parts.dart';
import 'slot_picker.dart';

/// Books an appointment for one of the doctor's patients.
class BookingPage extends StatefulWidget {
  const BookingPage({super.key, this.patient});

  /// A patient chosen beforehand, from the patient's own page.
  final Json? patient;

  @override
  State<BookingPage> createState() => _BookingPageState();
}

class _BookingPageState extends State<BookingPage> {
  Json? _patient;
  int? _chamberId;
  String _kind = 'CONSULTATION';
  Place? _place;
  Json? _quote;
  var _busy = false;
  late final Future<List<Json>> _chambers;

  ApiClient get _api => Get.find<ApiClient>();

  @override
  void initState() {
    super.initState();
    _patient = widget.patient;
    _chambers = _api
        .get('doctor/chamber/options')
        .then((v) => (v as List).cast<Json>());
  }

  Future<void> _loadQuote() async {
    final patient = _patient;
    final chamber = _chamberId;
    final date = _place?.date;
    if (patient == null || chamber == null || date == null) {
      setState(() => _quote = null);
      return;
    }
    try {
      final q = await _api.get(
        'doctor/appointment/quote',
        query: {'patientId': patient['id'], 'chamberId': chamber, 'date': date},
      ) as Json;
      if (mounted) setState(() => _quote = q);
    } catch (e) {
      showError(e);
    }
  }

  Json? get _price => _quote == null
      ? null
      : _quote![_kind == 'REPORT' ? 'report' : 'consultation'] as Json;

  Future<void> _book() async {
    final place = _place!;
    setState(() => _busy = true);
    try {
      await _api.post(
        'doctor/appointment',
        body: {
          'patientId': _patient!['id'],
          'chamberId': _chamberId,
          'turnId': place.turnId,
          'date': place.date,
          if (place.slotNumber != null) 'slotNumber': place.slotNumber,
          'visitKind': _kind,
        },
      );
      showDone('booking.done'.tr);
      Get.back<bool>(result: true);
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final price = _price;
    final ready =
        _patient != null &&
        _chamberId != null &&
        _place != null &&
        (price == null || price['allowed'] == true);
    return Scaffold(
      appBar: AppBar(title: Text('booking.title'.tr)),
      body: FutureBuilder<List<Json>>(
        future: _chambers,
        builder: (context, snapshot) {
          if (snapshot.hasError) {
            return ErrorView(
              error: snapshot.error!,
              onRetry: () => Get.off<void>(() => const BookingPage()),
            );
          }
          if (!snapshot.hasData) {
            return const Center(child: CircularProgressIndicator());
          }
          final chambers = snapshot.data!;
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text(
                'booking.patient'.tr,
                style: Theme.of(context).textTheme.titleSmall,
              ),
              const SizedBox(height: 6),
              Card(
                child: ListTile(
                  leading: const Icon(Icons.person_outline),
                  title: Text(
                    _patient == null
                        ? 'booking.choosePatient'.tr
                        : patientName(_patient!),
                  ),
                  subtitle: _patient == null
                      ? null
                      : Text('${_patient!['mobile'] ?? ''}'),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () async {
                    final p = await Get.to<Json>(() => const PatientPicker());
                    if (p != null) {
                      setState(() => _patient = p);
                      await _loadQuote();
                    }
                  },
                ),
              ),
              const SizedBox(height: 16),
              Text(
                'booking.chamber'.tr,
                style: Theme.of(context).textTheme.titleSmall,
              ),
              const SizedBox(height: 6),
              DropdownButtonFormField<int>(
                initialValue: _chamberId,
                isExpanded: true,
                hint: Text('booking.chooseChamber'.tr),
                items: [
                  for (final c in chambers)
                    DropdownMenuItem(
                      value: c['id'] as int,
                      child: Text(
                        chamberName(c),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                ],
                onChanged: (v) {
                  setState(() {
                    _chamberId = v;
                    _place = null;
                    _quote = null;
                  });
                },
              ),
              if (_chamberId != null) ...[
                const SizedBox(height: 16),
                Text(
                  'visit.type'.tr,
                  style: Theme.of(context).textTheme.titleSmall,
                ),
                const SizedBox(height: 6),
                _kindChoice('CONSULTATION', 'visit.consultation'.tr),
                _kindChoice('REPORT', 'visit.report'.tr),
                if (_quote == null && _place != null)
                  const LinearProgressIndicator(),
                if (price != null && price['allowed'] != true)
                  Padding(
                    padding: const EdgeInsets.only(top: 6),
                    child: Text(
                      '${price['reason'] ?? ''}',
                      style: const TextStyle(color: AppColors.danger),
                    ),
                  ),
                const SizedBox(height: 16),
                SlotPicker(
                  chamberId: _chamberId!,
                  visitKind: _kind,
                  onChanged: (p) {
                    setState(() => _place = p);
                    _loadQuote();
                  },
                ),
              ],
              const SizedBox(height: 24),
              if (price != null && price['allowed'] == true)
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Text(
                    '${'appt.fee'.tr}: ${fmtMoney(price['fee'] as num?)}',
                    style: const TextStyle(fontWeight: FontWeight.w700),
                  ),
                ),
              FilledButton(
                onPressed: ready && !_busy ? _book : null,
                child: _busy
                    ? const SizedBox(
                        height: 18,
                        width: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : Text('booking.confirm'.tr),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _kindChoice(String kind, String label) {
    final option =
        _quote?[kind == 'REPORT' ? 'report' : 'consultation'] as Json?;
    final blocked = option != null && option['allowed'] != true;
    return ListTile(
      dense: true,
      enabled: !blocked,
      leading: Icon(
        _kind == kind ? Icons.radio_button_checked : Icons.radio_button_off,
      ),
      title: Text(label),
      subtitle: option == null
          ? null
          : Text(
              blocked
                  ? '${option['reason'] ?? ''}'
                  : fmtMoney(option['fee'] as num?),
            ),
      onTap: blocked
          ? null
          : () => setState(() {
              _kind = kind;
              _place = null;
            }),
    );
  }
}
