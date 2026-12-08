import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_parts.dart';

const _kinds = [
  ('CHIEF_COMPLAINT', 'rx.complaints'),
  ('DIAGNOSIS', 'rx.diagnosis'),
  ('LAB_TEST', 'rx.tests'),
  ('ADVICE', 'rx.advice'),
];

/// A completed prescription, to read.
class PrescriptionPage extends StatelessWidget {
  const PrescriptionPage({super.key, required this.id});

  final int id;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('rx.title'.tr)),
      body: AsyncBody<Json>(
        load: () async =>
            await Get.find<ApiClient>().get('patient/prescription/$id') as Json,
        builder: (context, p, reload) {
          final doctor = p['doctor'] as Json;
          final items = (p['items'] as List).cast<Json>();
          final medicines = (p['medicines'] as List).cast<Json>();
          final details = (p['appointment'] as Json)['patientDetails'] as Json?;
          return ListView(
            padding: const EdgeInsets.only(bottom: 24),
            children: [
              SectionCard(
                title: doctorName(doctor),
                children: [
                  Text(
                    ((doctor['specialities'] as List).cast<Json>())
                        .map((s) => '${s['name']}')
                        .join(', '),
                    style: const TextStyle(color: AppColors.textMuted),
                  ),
                  InfoRow('rx.date'.tr, fmtMoment(p['completedAt'] as String?)),
                  if (details != null) ...[
                    InfoRow('profile.name'.tr, '${details['fullName'] ?? ''}'),
                    InfoRow(
                      'profile.age'.tr,
                      details['age'] == null ? '' : '${details['age']}',
                    ),
                    InfoRow('profile.gender'.tr, '${details['gender'] ?? ''}'),
                  ],
                ],
              ),
              for (final (kind, key) in _kinds)
                if (items.any((i) => i['kind'] == kind))
                  SectionCard(
                    title: key.tr,
                    children: [
                      for (final i in items.where((i) => i['kind'] == kind))
                        Padding(
                          padding: const EdgeInsets.symmetric(vertical: 3),
                          child: Text('• ${i['text']}'),
                        ),
                    ],
                  ),
              if (medicines.isNotEmpty)
                SectionCard(
                  title: 'rx.medicines'.tr,
                  children: [
                    for (final m in medicines)
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: 6),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              [m['brandName'], m['strength']]
                                  .where((v) => v != null && '$v'.isNotEmpty)
                                  .join(' '),
                              style: const TextStyle(
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            Text(
                              [
                                    m['dosage'],
                                    m['frequency'],
                                    m['duration'],
                                    m['dar'],
                                  ]
                                  .where((v) => v != null && '$v'.isNotEmpty)
                                  .join(' · '),
                              style: const TextStyle(
                                color: AppColors.textMuted,
                              ),
                            ),
                            if (m['instruction'] != null &&
                                '${m['instruction']}'.isNotEmpty)
                              Text('${m['instruction']}'),
                          ],
                        ),
                      ),
                  ],
                ),
              if (p['followUpDate'] != null || p['followUpComment'] != null)
                SectionCard(
                  title: 'rx.followUp'.tr,
                  children: [
                    InfoRow(
                      'rx.date'.tr,
                      fmtDate(p['followUpDate'] as String?),
                    ),
                    InfoRow('rx.note'.tr, '${p['followUpComment'] ?? ''}'),
                  ],
                ),
            ],
          );
        },
      ),
    );
  }
}
