import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_parts.dart';
import 'payment_parts.dart';

/// The payment of one appointment, with what the doctor or staff can do to it
/// by hand: mark a cash payment paid, or take it back to due.
class PaymentCard extends StatelessWidget {
  const PaymentCard({
    super.key,
    required this.payment,
    required this.appointmentId,
    required this.onChanged,
  });

  final Json payment;
  final int appointmentId;
  final VoidCallback onChanged;

  Future<void> _send(String path, {required bool notesRequired}) async {
    final answer = await _askProof(
      title: notesRequired ? 'pay.revert'.tr : 'pay.markPaid'.tr,
      intro: notesRequired ? 'pay.revertIntro'.tr : 'pay.markIntro'.tr,
      notesRequired: notesRequired,
    );
    if (answer == null) return;
    try {
      final api = Get.find<ApiClient>();
      final url = 'doctor/payment/appointment/$appointmentId/$path';
      if (answer.file == null) {
        await api.post(
          url,
          body: {if (answer.notes.isNotEmpty) 'notes': answer.notes},
        );
      } else {
        await api.upload(
          url,
          bytes: answer.file!.bytes,
          filename: answer.file!.name,
          fields: {'notes': answer.notes.isEmpty ? null : answer.notes},
        );
      }
      showDone('pay.updated'.tr);
      onChanged();
    } catch (e) {
      showError(e);
    }
  }

  @override
  Widget build(BuildContext context) {
    final status = payment['status'] as String;
    final method = payment['method'] as String?;
    final gateway = payment['gateway'] as Json?;
    final payer = ((payment['payerInfo'] as Json?) ?? const {}).entries.where(
      (e) => e.key != 'type' && '${e.value ?? ''}'.isNotEmpty,
    );
    final history = ((payment['history'] as List?) ?? const []).cast<Json>();
    final manage = payment['canManage'] == true;
    return SectionCard(
      title: 'pay.title'.tr,
      children: [
        Row(
          children: [
            Text(
              fmtMoney(payment['amount'] as num?),
              style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700),
            ),
            const SizedBox(width: 10),
            PaymentChip(status),
          ],
        ),
        const SizedBox(height: 6),
        InfoRow(
          'pay.method'.tr,
          method == null ? 'pay.notChosen'.tr : 'pay.method.$method'.tr,
        ),
        if (gateway != null) InfoRow('pay.gateway'.tr, '${gateway['name']}'),
        if (payment['transactionId'] != null)
          InfoRow('pay.transaction'.tr, '${payment['transactionId']}'),
        for (final e in payer) InfoRow(payerLabel(e.key), '${e.value}'),
        if (payment['paidAt'] != null)
          InfoRow('pay.paidOn'.tr, fmtMoment(payment['paidAt'] as String?)),
        if (manage && status == 'DUE')
          Padding(
            padding: const EdgeInsets.only(top: 12),
            child: FilledButton.icon(
              style: FilledButton.styleFrom(
                minimumSize: const Size.fromHeight(46),
              ),
              onPressed: () => _send('mark-paid', notesRequired: false),
              icon: const Icon(Icons.check_circle_outline),
              label: Text('pay.markPaid'.tr),
            ),
          ),
        if (manage && status == 'PAID')
          Padding(
            padding: const EdgeInsets.only(top: 12),
            child: OutlinedButton.icon(
              style: OutlinedButton.styleFrom(
                minimumSize: const Size.fromHeight(46),
              ),
              onPressed: () => _send('revert', notesRequired: true),
              icon: const Icon(Icons.undo),
              label: Text('pay.revert'.tr),
            ),
          ),
        const SizedBox(height: 14),
        Text(
          'pay.history'.tr,
          style: const TextStyle(
            fontWeight: FontWeight.w700,
            color: AppColors.textMuted,
          ),
        ),
        const SizedBox(height: 4),
        for (final h in history) _LogRow(h),
      ],
    );
  }
}

class _LogRow extends StatelessWidget {
  const _LogRow(this.log);

  final Json log;

  @override
  Widget build(BuildContext context) {
    final by = log['actorName'] as String?;
    final gateway = log['gatewayName'] as String?;
    final notes = log['notes'] as String?;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'pay.event.${log['event']}'.tr +
                (gateway == null ? '' : ' · $gateway'),
            style: const TextStyle(fontWeight: FontWeight.w600),
          ),
          Text(
            fmtMoment(log['createdAt'] as String?) +
                (by == null ? '' : ' · $by'),
            style: const TextStyle(color: AppColors.textMuted, fontSize: 12),
          ),
          if (notes != null && notes.isNotEmpty) Text(notes),
          if (log['attachmentUrl'] != null)
            Row(
              children: [
                const Icon(Icons.attach_file, size: 14),
                Text(
                  'pay.hasAttachment'.tr,
                  style: const TextStyle(fontSize: 12),
                ),
              ],
            ),
        ],
      ),
    );
  }
}

typedef _Proof = ({String notes, ({List<int> bytes, String name})? file});

const _proofTypes = ['jpg', 'jpeg', 'png', 'webp', 'pdf'];

/// Asks for notes (required or not) and an optional receipt photo or PDF.
Future<_Proof?> _askProof({
  required String title,
  required String intro,
  required bool notesRequired,
}) {
  final notes = TextEditingController();
  ({List<int> bytes, String name})? file;
  String? error;
  return Get.dialog<_Proof>(
    StatefulBuilder(
      builder: (context, setState) => AlertDialog(
        title: Text(title),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(intro),
              const SizedBox(height: 8),
              TextField(
                controller: notes,
                maxLength: 1000,
                maxLines: 3,
                decoration: InputDecoration(
                  labelText: notesRequired
                      ? '${'pay.notes'.tr} *'
                      : 'pay.notesOptional'.tr,
                  errorText: error,
                ),
              ),
              Row(
                children: [
                  OutlinedButton.icon(
                    onPressed: () async {
                      final picked = await FilePicker.pickFiles(
                        type: FileType.custom,
                        allowedExtensions: _proofTypes,
                      );
                      if (picked.isEmpty) return;
                      final f = picked.first;
                      final bytes = await f.readAsBytes();
                      setState(() => file = (bytes: bytes, name: f.name));
                    },
                    icon: const Icon(Icons.attach_file),
                    label: Text('pay.attach'.tr),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      file?.name ?? '',
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Get.back<void>(),
            child: Text('common.cancel'.tr),
          ),
          FilledButton(
            onPressed: () {
              final text = notes.text.trim();
              if (notesRequired && text.isEmpty) {
                setState(() => error = 'common.required'.tr);
                return;
              }
              Get.back(result: (notes: text, file: file));
            },
            child: Text(title),
          ),
        ],
      ),
    ),
  );
}
