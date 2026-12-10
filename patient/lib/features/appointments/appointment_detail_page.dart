import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/confirm.dart';
import '../../core/widgets/media.dart';
import '../../core/widgets/status_chip.dart';
import '../documents/document_widgets.dart';
import '../payments/payment_card.dart';
import '../prescriptions/prescription_page.dart';
import 'appointment_parts.dart';

typedef _Detail = ({
  Json appointment,
  Json? doctor,
  List<Json> prescriptions,
  List<Json> documents,
});

/// One booking: who and where, the doctor, the documents given for it and the
/// prescriptions written in it.
class AppointmentDetailPage extends StatefulWidget {
  const AppointmentDetailPage({super.key, required this.id});

  final int id;

  @override
  State<AppointmentDetailPage> createState() => _AppointmentDetailPageState();
}

class _AppointmentDetailPageState extends State<AppointmentDetailPage> {
  var _tick = 0;

  ApiClient get _api => Get.find<ApiClient>();

  Future<_Detail> _load() async {
    final a = await _api.get('patient/appointment/${widget.id}') as Json;
    final doctorId = (a['doctor'] as Json)['id'];
    final results = await Future.wait([
      _api
          .get('patient/doctor/$doctorId')
          .then<Json?>((v) => v as Json)
          .catchError((_) => null as Json?),
      _api.get(
        'patient/prescription',
        query: {'appointmentId': widget.id, 'limit': 10},
      ),
      _api.get(
        'patient/document',
        query: {'appointmentId': widget.id, 'limit': 50},
      ),
    ]);
    return (
      appointment: a,
      doctor: results[0] as Json?,
      prescriptions: ((results[1] as Json)['items'] as List).cast<Json>(),
      documents: ((results[2] as Json)['items'] as List).cast<Json>(),
    );
  }

  Future<void> _cancel() async {
    final reason = await askReason('act.cancelTitle'.tr, 'act.cancel'.tr);
    if (reason == null) return;
    try {
      await _api.post(
        'patient/appointment/${widget.id}/cancel',
        body: {if (reason.isNotEmpty) 'reason': reason},
      );
      showDone('act.cancelled'.tr);
      if (mounted) setState(() => _tick++);
    } catch (e) {
      showError(e);
    }
  }

  Future<void> _addDocument(Set<int> shared) async {
    final how = await Get.bottomSheet<String>(
      SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.folder_open),
              title: Text('doc.fromBag'.tr),
              onTap: () => Get.back(result: 'bag'),
            ),
            ListTile(
              leading: const Icon(Icons.upload_file),
              title: Text('doc.uploadNew'.tr),
              onTap: () => Get.back(result: 'new'),
            ),
          ],
        ),
      ),
      backgroundColor: Colors.white,
    );
    if (how == null) return;
    try {
      if (how == 'new') {
        if (await addDocument(appointmentId: widget.id) == null) return;
      } else {
        final chosen = await pickFromBag(skip: shared);
        if (chosen.isEmpty) return;
        await shareDocuments(widget.id, chosen.map((d) => d['id'] as int));
        showDone('doc.added'.tr);
      }
      if (mounted) setState(() => _tick++);
    } catch (e) {
      showError(e);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('appt.detail'.tr)),
      body: AsyncBody<_Detail>(
        key: ValueKey(_tick),
        load: _load,
        builder: (context, d, reload) {
          final a = d.appointment;
          final status = a['status'] as String;
          final chamber = a['chamber'] as Json;
          final doctor = a['doctor'] as Json;
          final log = (a['statusLog'] as List).cast<Json>();
          final open = status == 'PENDING' || status == 'CONFIRMED';
          final online = chamber['chamberType'] == 'ONLINE';
          final full = d.doctor;
          return ListView(
            padding: const EdgeInsets.only(bottom: 24),
            children: [
              _Header(a: a, doctor: doctor),
              if (status == 'PENDING')
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 4, 16, 0),
                  child: Text(
                    'appt.pendingNote'.tr,
                    style: const TextStyle(color: AppColors.textMuted),
                  ),
                ),
              SectionCard(
                title: 'appt.chamberDetails'.tr,
                children: [
                  InfoRow('appt.chamber'.tr, chamberName(chamber)),
                  InfoRow(
                    'appt.type'.tr,
                    online ? 'chamber.online'.tr : 'chamber.inPerson'.tr,
                  ),
                  if (chamber['hospital'] != null)
                    InfoRow(
                      'appt.hospital'.tr,
                      doctorName(chamber['hospital'] as Json),
                    ),
                  InfoRow(
                    'appt.address'.tr,
                    pick(
                      chamber['address'] as String?,
                      chamber['addressBN'] as String?,
                      isBangla,
                    ),
                  ),
                  InfoRow(
                    'appt.time'.tr,
                    '${fmtTime(a['slotStartTime'] as String?)} - ${fmtTime(a['slotEndTime'] as String?)}',
                  ),
                  InfoRow('appt.serial'.tr, serialText(a)),
                  InfoRow(
                    'visit.type'.tr,
                    a['visitKind'] == 'REPORT'
                        ? 'visit.report'.tr
                        : 'visit.consultation'.tr,
                  ),
                  InfoRow('appt.fee'.tr, fmtMoney(a['fee'] as num?)),
                  if (status == 'CANCELLED')
                    InfoRow(
                      'appt.cancelReason'.tr,
                      '${a['cancelReason'] ?? ''}',
                    ),
                ],
              ),
              if (a['payment'] != null)
                PaymentCard(
                  payment: a['payment'] as Json,
                  appointmentId: widget.id,
                  onChanged: () {
                    if (mounted) setState(() => _tick++);
                  },
                ),
              if (full != null)
                SectionCard(
                  title: 'appt.doctorDetails'.tr,
                  children: [
                    Row(
                      children: [
                        AppAvatar(
                          url: full['profilePicUrl'] as String?,
                          name: doctorName(full),
                          radius: 30,
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                doctorName(full),
                                style: const TextStyle(
                                  fontWeight: FontWeight.w700,
                                  fontSize: 16,
                                ),
                              ),
                              Text(
                                _names(full['specialities']),
                                style: const TextStyle(
                                  color: AppColors.textMuted,
                                ),
                              ),
                              Text(
                                _names(full['degrees']),
                                style: const TextStyle(
                                  color: AppColors.textMuted,
                                  fontSize: 12,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    InfoRow(
                      'doctor.workingAt'.tr,
                      pick(
                        full['workingAt'] as String?,
                        full['workingAtBN'] as String?,
                        isBangla,
                      ),
                    ),
                    InfoRow(
                      'doctor.experience'.tr,
                      full['experience'] == null
                          ? ''
                          : '${full['experience']} ${'doctor.years'.tr}',
                    ),
                  ],
                ),
              SectionCard(
                title: 'appt.prescriptions'.tr,
                children: [
                  if (d.prescriptions.isEmpty)
                    Text(
                      'appt.noPrescription'.tr,
                      style: const TextStyle(color: AppColors.textMuted),
                    ),
                  for (final p in d.prescriptions)
                    ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: const Icon(
                        Icons.description_outlined,
                        color: AppColors.brand,
                      ),
                      title: Text('${'rx.title'.tr} ${p['sequence']}'),
                      subtitle: Text(fmtMoment(p['completedAt'] as String?)),
                      trailing: const Icon(Icons.chevron_right),
                      onTap: () => Get.to<void>(
                        () => PrescriptionPage(id: p['id'] as int),
                      ),
                    ),
                ],
              ),
              SectionCard(
                title: 'appt.documents'.tr,
                children: [
                  if (d.documents.isEmpty)
                    Text(
                      'docs.none'.tr,
                      style: const TextStyle(color: AppColors.textMuted),
                    ),
                  for (final doc in d.documents)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 2),
                      child: DocumentTile(
                        doc: doc,
                        removeAsk: 'doc.unshareAsk',
                        onRemove: () async {
                          await unshareDocument(widget.id, doc);
                          if (mounted) setState(() => _tick++);
                        },
                      ),
                    ),
                  const SizedBox(height: 4),
                  if (status != 'CANCELLED')
                    OutlinedButton.icon(
                      onPressed: () => _addDocument({
                        for (final x in d.documents) x['id'] as int,
                      }),
                      icon: const Icon(Icons.upload_file),
                      label: Text('doc.add'.tr),
                    ),
                ],
              ),
              SectionCard(
                title: 'appt.history'.tr,
                children: [
                  for (final l in log)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 3),
                      child: Text(
                        '${l['fromStatus'] == null ? 'appt.requested'.tr : 'status.${l['toStatus']}'.tr}'
                        ' · ${fmtMoment(l['createdAt'] as String?)}'
                        '${l['reason'] != null ? ' · ${l['reason']}' : ''}',
                      ),
                    ),
                ],
              ),
              if (open)
                Padding(
                  padding: const EdgeInsets.all(12),
                  child: OutlinedButton(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: AppColors.danger,
                      minimumSize: const Size.fromHeight(48),
                    ),
                    onPressed: _cancel,
                    child: Text('act.cancel'.tr),
                  ),
                ),
            ],
          );
        },
      ),
    );
  }
}

String _names(Object? list) => ((list as List?) ?? const [])
    .cast<Json>()
    .map((s) => '${s['name']}')
    .join(', ');

class _Header extends StatelessWidget {
  const _Header({required this.a, required this.doctor});

  final Json a;
  final Json doctor;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.fromLTRB(12, 12, 12, 6),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [AppColors.ink, AppColors.brand],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        children: [
          AppAvatar(
            url: doctor['profilePicUrl'] as String?,
            name: doctorName(doctor),
            radius: 34,
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  doctorName(doctor),
                  style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.w700,
                    fontSize: 17,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  '${fmtDate(a['appointmentDate'] as String?)}, ${fmtTime(a['slotStartTime'] as String?)}',
                  style: const TextStyle(color: Colors.white70),
                ),
                const SizedBox(height: 8),
                StatusChip(a['status'] as String),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
