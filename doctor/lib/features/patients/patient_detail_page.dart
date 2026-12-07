import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_detail_page.dart';
import '../appointments/appointment_parts.dart';
import '../appointments/booking_page.dart';

class PatientDetailPage extends StatelessWidget {
  const PatientDetailPage({super.key, required this.patient});

  final Json patient;

  @override
  Widget build(BuildContext context) {
    final division = (patient['division'] as Json?)?['name'] ?? '';
    final district = (patient['district'] as Json?)?['name'] ?? '';
    return Scaffold(
      appBar: AppBar(title: Text(patientName(patient))),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => Get.to<void>(() => BookingPage(patient: patient)),
        icon: const Icon(Icons.event_available),
        label: Text('booking.title'.tr),
      ),
      body: ListView(
        padding: const EdgeInsets.only(bottom: 90),
        children: [
          SectionCard(
            title: 'patient.title'.tr,
            children: [
              InfoRow('patient.name'.tr, patientName(patient)),
              Row(
                children: [
                  Expanded(
                    child: InfoRow(
                      'patient.mobile'.tr,
                      '${patient['mobile'] ?? ''}',
                    ),
                  ),
                  IconButton(
                    tooltip: 'common.copy'.tr,
                    icon: const Icon(Icons.copy, size: 18),
                    onPressed: () async {
                      await Clipboard.setData(
                        ClipboardData(text: '${patient['mobile']}'),
                      );
                      showDone('common.copied'.tr);
                    },
                  ),
                ],
              ),
              InfoRow('patient.area'.tr, '$district, $division'),
              InfoRow('patient.address'.tr, '${patient['address'] ?? ''}'),
            ],
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
            child: Text(
              'patient.visits'.tr,
              style: Theme.of(context).textTheme.titleSmall,
            ),
          ),
          SizedBox(
            height: 420,
            child: AsyncBody<List<Json>>(
              load: () async {
                final data = await Get.find<ApiClient>().get(
                  'doctor/appointment',
                  query: {
                    'patientId': patient['id'],
                    'limit': 50,
                    'order': 'desc',
                  },
                ) as Json;
                return (data['items'] as List).cast<Json>();
              },
              builder: (context, items, reload) {
                if (items.isEmpty) return EmptyView(text: 'appt.none'.tr);
                return ListView(
                  children: [
                    for (final a in items)
                      AppointmentTile(
                        item: a,
                        onTap: () async {
                          await Get.to<void>(
                            () => AppointmentDetailPage(id: a['id'] as int),
                          );
                          await reload();
                        },
                      ),
                  ],
                );
              },
            ),
          ),
          const SizedBox(height: 4),
          const Center(
            child: Text('', style: TextStyle(color: AppColors.textMuted)),
          ),
        ],
      ),
    );
  }
}
