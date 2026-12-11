import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_detail_page.dart';
import '../appointments/appointment_parts.dart';
import '../appointments/booking_page.dart';
import '../documents/documents_panel.dart';

String _place(Object? ref) {
  final r = ref as Json?;
  if (r == null) return '';
  return pick(r['name'] as String?, r['nameBN'] as String?, isBangla);
}

/// The date part of a moment, as Dhaka saw it.
String? _since(String? iso) {
  if (iso == null) return null;
  final at = DateTime.tryParse(iso);
  if (at == null) return null;
  final d = at.toUtc().add(const Duration(hours: 6));
  return '${d.year}-${d.month.toString().padLeft(2, '0')}-'
      '${d.day.toString().padLeft(2, '0')}';
}

class PatientDetailPage extends StatelessWidget {
  const PatientDetailPage({super.key, required this.patient});

  final Json patient;

  @override
  Widget build(BuildContext context) {
    final active = patient['isActive'] != false;
    return Scaffold(
      appBar: AppBar(title: Text(patientName(patient))),
      floatingActionButton: active
          ? FloatingActionButton.extended(
              onPressed: () =>
                  Get.to<void>(() => BookingPage(patient: patient)),
              icon: const Icon(Icons.event_available),
              label: Text('booking.title'.tr),
            )
          : null,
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
              InfoRow('patient.division'.tr, _place(patient['division'])),
              InfoRow('patient.district'.tr, _place(patient['district'])),
              InfoRow(
                'patient.address'.tr,
                pick(
                  patient['address'] as String?,
                  patient['addressBN'] as String?,
                  isBangla,
                ),
              ),
              InfoRow(
                'patient.status'.tr,
                active ? 'patient.active'.tr : 'patient.inactive'.tr,
              ),
              InfoRow(
                'patient.since'.tr,
                fmtDate(_since(patient['linkedAt'] as String?)),
              ),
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
            child: AsyncBody<Json>(
              load: () async {
                final data = await Get.find<ApiClient>().get(
                  'doctor/appointment',
                  query: {
                    'patientId': patient['id'],
                    'limit': 50,
                    'order': 'desc',
                  },
                ) as Json;
                return data;
              },
              builder: (context, data, reload) {
                final items = (data['items'] as List).cast<Json>();
                if (items.isEmpty) return EmptyView(text: 'appt.none'.tr);
                return ListView(
                  children: [
                    Padding(
                      padding: const EdgeInsets.fromLTRB(16, 0, 16, 4),
                      child: Text(
                        '${'patient.visitCount'.tr}: '
                        '${(data['meta'] as Json?)?['total'] ?? items.length}',
                      ),
                    ),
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
          DocumentsPanel(patientId: patient['id'] as int),
        ],
      ),
    );
  }
}
