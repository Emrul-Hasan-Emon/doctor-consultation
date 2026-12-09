import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../documents/document_widgets.dart';
import 'appointment_parts.dart';
import 'slot_picker.dart';

/// Asks for an appointment with the chosen doctor.
class BookingPage extends StatefulWidget {
  const BookingPage({super.key});

  @override
  State<BookingPage> createState() => _BookingPageState();
}

class _BookingPageState extends State<BookingPage> {
  int? _chamberId;
  String _kind = 'CONSULTATION';
  Place? _place;
  Json? _quote;
  var _busy = false;
  final _docs = <Json>[];
  late final Future<List<Json>> _chambers;

  ApiClient get _api => Get.find<ApiClient>();

  @override
  void initState() {
    super.initState();
    _chambers = _api
        .get('patient/chamber')
        .then((v) => (v as List).cast<Json>());
  }

  Future<void> _loadQuote() async {
    final chamber = _chamberId;
    final date = _place?.date;
    if (chamber == null || date == null) {
      setState(() => _quote = null);
      return;
    }
    try {
      final q = await _api.get(
        'patient/appointment/quote',
        query: {'chamberId': chamber, 'date': date},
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
      final booked = await _api.post(
        'patient/appointment',
        body: {
          'chamberId': _chamberId,
          'turnId': place.turnId,
          'date': place.date,
          if (place.slotNumber != null) 'slotNumber': place.slotNumber,
          'visitKind': _kind,
        },
      );
      // The booking stands even if sharing a document fails.
      try {
        await shareDocuments(
          (booked as Json)['id'] as int,
          _docs.map((d) => d['id'] as int),
        );
      } catch (e) {
        showError(e);
      }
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
              const SizedBox(height: 16),
              _documents(),
              const SizedBox(height: 16),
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

  /// Documents to share with this booking: from the bag, or new ones, which
  /// are kept in the bag for next time.
  Widget _documents() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'booking.documents'.tr,
          style: Theme.of(context).textTheme.titleSmall,
        ),
        Text(
          'booking.documentsHint'.tr,
          style: const TextStyle(color: AppColors.textMuted, fontSize: 12),
        ),
        const SizedBox(height: 6),
        Wrap(
          spacing: 8,
          children: [
            for (final d in _docs)
              InputChip(
                avatar: Icon(
                  d['kind'] == 'PDF' ? Icons.picture_as_pdf : Icons.image,
                  size: 16,
                ),
                label: Text(documentTitle(d)),
                onDeleted: () => setState(() => _docs.remove(d)),
              ),
          ],
        ),
        Row(
          children: [
            TextButton.icon(
              onPressed: () async {
                final more = await pickFromBag(
                  skip: _docs.map((d) => d['id'] as int).toSet(),
                );
                setState(() => _docs.addAll(more));
              },
              icon: const Icon(Icons.folder_open),
              label: Text('doc.fromBag'.tr),
            ),
            TextButton.icon(
              onPressed: () async {
                final doc = await addDocument();
                if (doc != null && !_docs.any((d) => d['id'] == doc['id'])) {
                  setState(() => _docs.add(doc));
                }
              },
              icon: const Icon(Icons.upload_file),
              label: Text('doc.uploadNew'.tr),
            ),
          ],
        ),
      ],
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
