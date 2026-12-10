import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/i18n/language_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/status_chip.dart';
import '../payments/payment_parts.dart';

bool get isBangla =>
    Get.find<LanguageController>().language.value == AppLanguage.bangla;

String patientName(Json patient) =>
    pick(patient['name'] as String?, patient['nameBN'] as String?, isBangla);

/// "Own chamber", the hospital's name, or "Online consultation".
String chamberName(Json chamber) {
  if (chamber['chamberType'] == 'ONLINE') return 'chamber.online'.tr;
  final name = pick(
    chamber['name'] as String?,
    chamber['nameBN'] as String?,
    isBangla,
  );
  if (name.isNotEmpty) return name;
  final hospital = chamber['hospital'] as Json?;
  return hospital == null
      ? 'chamber.own'.tr
      : pick(
          hospital['name'] as String?,
          hospital['nameBN'] as String?,
          isBangla,
        );
}

/// The serial of an appointment, saying which list it is in.
String serialText(Json a) {
  final n = a['slotNumber'];
  return a['reportSerial'] == true ? '${'visit.reportSerial'.tr} $n' : '#$n';
}

/// One appointment in a list.
class AppointmentTile extends StatelessWidget {
  const AppointmentTile({
    super.key,
    required this.item,
    this.onTap,
    this.showDate = true,
  });

  final Json item;
  final VoidCallback? onTap;
  final bool showDate;

  @override
  Widget build(BuildContext context) {
    final patient = item['patient'] as Json;
    final report = item['visitKind'] == 'REPORT';
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                width: 74,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      fmtTime(item['slotStartTime'] as String?),
                      style: const TextStyle(fontWeight: FontWeight.w700),
                    ),
                    if (showDate)
                      Text(
                        fmtDate(item['appointmentDate'] as String?),
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textMuted,
                        ),
                      ),
                    Text(
                      serialText(item),
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textMuted,
                      ),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      patientName(patient),
                      style: const TextStyle(fontWeight: FontWeight.w600),
                    ),
                    Text(
                      '${patient['mobile'] ?? ''}',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textMuted,
                      ),
                    ),
                    Text(
                      '${chamberName(item['chamber'] as Json)} · ${fmtMoney(item['fee'] as num?)}'
                      '${report ? ' · ${'visit.report'.tr}' : ''}',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textMuted,
                      ),
                    ),
                  ],
                ),
              ),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  StatusChip(item['status'] as String),
                  if (item['paymentStatus'] != null) ...[
                    const SizedBox(height: 4),
                    PaymentChip(item['paymentStatus'] as String),
                  ],
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// A label and its value on one line.
class InfoRow extends StatelessWidget {
  const InfoRow(this.label, this.value, {super.key});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    if (value.isEmpty) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 110,
            child: Text(
              label,
              style: const TextStyle(color: AppColors.textMuted),
            ),
          ),
          Expanded(child: Text(value)),
        ],
      ),
    );
  }
}

class SectionCard extends StatelessWidget {
  const SectionCard({super.key, required this.title, required this.children});

  final String title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: Theme.of(context).textTheme.titleSmall),
            const SizedBox(height: 8),
            ...children,
          ],
        ),
      ),
    );
  }
}
