import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../appointments/appointment_parts.dart';
import 'pay_now_sheet.dart';
import 'payment_parts.dart';

/// The payment of one appointment: its state, PAY NOW while it can be paid
/// online, and everything that happened to it.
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

  @override
  Widget build(BuildContext context) {
    final status = payment['status'] as String;
    final method = payment['method'] as String?;
    final gateway = payment['gateway'] as Json?;
    final payer = ((payment['payerInfo'] as Json?) ?? const {}).entries.where(
      (e) => e.key != 'type' && '${e.value ?? ''}'.isNotEmpty,
    );
    final hold = payment['holdExpiresAt'] as String?;
    final history = ((payment['history'] as List?) ?? const []).cast<Json>();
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
        if (hold != null && status == 'DUE')
          Container(
            margin: const EdgeInsets.only(top: 8),
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: const Color(0xFFFEF3C7),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Row(
              children: [
                const Icon(Icons.schedule, size: 18, color: Color(0xFF92400E)),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'pay.holdNote'.trParams({'time': fmtMoment(hold)}),
                    style: const TextStyle(color: Color(0xFF92400E)),
                  ),
                ),
              ],
            ),
          ),
        if (payment['canPayOnline'] == true)
          Padding(
            padding: const EdgeInsets.only(top: 12),
            child: FilledButton.icon(
              style: FilledButton.styleFrom(
                minimumSize: const Size.fromHeight(46),
              ),
              onPressed: () async {
                await showPayNowSheet(
                  appointmentId: appointmentId,
                  amount: payment['amount'] as num,
                );
                onChanged();
              },
              icon: const Icon(Icons.payment),
              label: Text('pay.now'.tr),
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
        ],
      ),
    );
  }
}
