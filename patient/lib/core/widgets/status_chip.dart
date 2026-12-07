import 'package:flutter/material.dart';
import 'package:get/get.dart';

const _colors = <String, Color>{
  'PENDING': Color(0xFFB45309),
  'CONFIRMED': Color(0xFF1D4ED8),
  'IN_PROGRESS': Color(0xFF6D28D9),
  'ON_HOLD': Color(0xFF9A3412),
  'COMPLETED': Color(0xFF047857),
  'CANCELLED': Color(0xFFB91C1C),
  'NO_SHOW': Color(0xFF52525B),
};

class StatusChip extends StatelessWidget {
  const StatusChip(this.status, {super.key});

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
        'status.$status'.tr,
        style: TextStyle(
          color: color,
          fontSize: 12,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}
