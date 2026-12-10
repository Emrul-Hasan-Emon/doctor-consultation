import 'package:flutter/material.dart';
import 'package:get/get.dart';

const _colors = <String, Color>{
  'DUE': Color(0xFFB45309),
  'PAID': Color(0xFF047857),
  'REFUND_DUE': Color(0xFFB91C1C),
};

/// A payment's state as a small pill.
class PaymentChip extends StatelessWidget {
  const PaymentChip(this.status, {super.key});

  final String status;

  @override
  Widget build(BuildContext context) {
    final color = _colors[status] ?? const Color(0xFF52525B);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(99),
      ),
      child: Text(
        'pay.status.$status'.tr,
        style: TextStyle(
          color: color,
          fontSize: 12,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}

/// A label for a payer-info key, falling back to the key itself.
String payerLabel(String key) {
  final label = 'pay.f.$key'.tr;
  return label == 'pay.f.$key' ? key : label;
}
