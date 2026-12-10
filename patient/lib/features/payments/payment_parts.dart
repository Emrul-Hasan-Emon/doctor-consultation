import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';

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

/// Wallet, bank and card details a patient is asked for, per method.
/// Each entry is (key, label key, required, numeric).
const payerFields = <String, List<(String, String, bool, bool)>>{
  'MFS': [
    ('provider', 'pay.f.provider', true, false),
    ('mobile', 'pay.f.mobile', true, true),
  ],
  'BANK': [
    ('bankName', 'pay.f.bankName', true, false),
    ('accountHolderName', 'pay.f.holder', true, false),
    ('accountNo', 'pay.f.accountNo', true, true),
    ('branch', 'pay.f.branch', false, false),
    ('routingNo', 'pay.f.routingNo', false, true),
  ],
  'CARD': [
    ('cardHolderName', 'pay.f.cardHolder', false, false),
    ('last4', 'pay.f.last4', false, true),
    ('brand', 'pay.f.brand', false, false),
  ],
};

/// A label for a payer-info key, falling back to the key itself.
String payerLabel(String key) {
  for (final fields in payerFields.values) {
    for (final f in fields) {
      if (f.$1 == key) return f.$2.tr;
    }
  }
  return key;
}

/// The gateway icon, or the first letter of its name.
class GatewayIcon extends StatelessWidget {
  const GatewayIcon(this.gateway, {super.key, this.size = 36});

  final Json gateway;
  final double size;

  @override
  Widget build(BuildContext context) {
    final url = gateway['iconUrl'] as String?;
    final name = '${gateway['name']}';
    final letter = CircleAvatar(
      radius: size / 2,
      child: Text(name.isEmpty ? '?' : name[0].toUpperCase()),
    );
    if (url == null || url.isEmpty) return letter;
    return SizedBox(
      width: size,
      height: size,
      child: Image.network(
        url,
        fit: BoxFit.contain,
        errorBuilder: (_, _, _) => letter,
      ),
    );
  }
}
