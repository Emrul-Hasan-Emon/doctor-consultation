import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/i18n/language_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/media.dart';
import '../../core/widgets/status_chip.dart';

bool get isBangla =>
    Get.find<LanguageController>().language.value == AppLanguage.bangla;

String doctorName(Json doctor) =>
    pick(doctor['name'] as String?, doctor['nameBN'] as String?, isBangla);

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

/// One appointment in a list: the doctor's picture, who and where, when.
class AppointmentTile extends StatelessWidget {
  const AppointmentTile({super.key, required this.item, this.onTap});

  final Json item;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final doctor = item['doctor'] as Json;
    final report = item['visitKind'] == 'REPORT';
    final online = (item['chamber'] as Json)['chamberType'] == 'ONLINE';
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              AppAvatar(
                url: doctor['profilePicUrl'] as String?,
                name: doctorName(doctor),
                radius: 28,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            doctorName(doctor),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontWeight: FontWeight.w700,
                              fontSize: 15,
                            ),
                          ),
                        ),
                        StatusChip(item['status'] as String),
                      ],
                    ),
                    const SizedBox(height: 6),
                    _Line(
                      Icons.event,
                      '${fmtDate(item['appointmentDate'] as String?)}, ${fmtTime(item['slotStartTime'] as String?)}',
                    ),
                    _Line(
                      online ? Icons.videocam_outlined : Icons.place_outlined,
                      chamberName(item['chamber'] as Json),
                    ),
                    _Line(
                      Icons.confirmation_number_outlined,
                      '${serialText(item)} · ${fmtMoney(item['fee'] as num?)}'
                      '${report ? ' · ${'visit.report'.tr}' : ''}',
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Line extends StatelessWidget {
  const _Line(this.icon, this.text);

  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: 2),
    child: Row(
      children: [
        Icon(icon, size: 14, color: AppColors.textMuted),
        const SizedBox(width: 6),
        Expanded(
          child: Text(
            text,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontSize: 12.5, color: AppColors.textMuted),
          ),
        ),
      ],
    ),
  );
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
