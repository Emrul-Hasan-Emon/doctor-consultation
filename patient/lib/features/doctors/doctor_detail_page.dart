import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/cursor_list.dart';
import '../../core/widgets/media.dart';
import '../appointments/appointment_detail_page.dart';
import '../appointments/appointment_parts.dart';
import '../documents/document_widgets.dart';
import '../prescriptions/prescription_page.dart';
import 'booking_entry.dart';

const _statuses = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

/// One doctor: who they are, a way to book, and everything between this
/// patient and them in three lists.
class DoctorDetailPage extends StatefulWidget {
  const DoctorDetailPage({super.key, required this.doctor});

  final Json doctor;

  @override
  State<DoctorDetailPage> createState() => _DoctorDetailPageState();
}

class _DoctorDetailPageState extends State<DoctorDetailPage> {
  String? _status;
  var _round = 0;
  final _docs = GlobalKey<CursorListState>();

  ApiClient get _api => Get.find<ApiClient>();
  int get _id => widget.doctor['id'] as int;

  @override
  Widget build(BuildContext context) {
    final d = widget.doctor;
    final specialities = ((d['specialities'] as List).cast<Json>())
        .map((s) => '${s['name']}')
        .join(', ');
    final degrees = ((d['degrees'] as List).cast<Json>())
        .map((s) => '${s['name']}')
        .join(', ');
    final bio = pick(
      d['biography'] as String?,
      d['biographyBN'] as String?,
      isBangla,
    );
    final header = Column(
      children: [
        Container(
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
                url: d['profilePicUrl'] as String?,
                name: doctorName(d),
                radius: 36,
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      doctorName(d),
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w700,
                        fontSize: 18,
                      ),
                    ),
                    if (specialities.isNotEmpty)
                      Text(
                        specialities,
                        style: const TextStyle(color: Colors.white70),
                      ),
                    if (degrees.isNotEmpty)
                      Text(
                        degrees,
                        style: const TextStyle(
                          color: Colors.white60,
                          fontSize: 12,
                        ),
                      ),
                  ],
                ),
              ),
            ],
          ),
        ),
        if (bio.isNotEmpty || d['workingAt'] != null)
          SectionCard(
            title: 'doctor.about'.tr,
            children: [
              InfoRow(
                'doctor.workingAt'.tr,
                pick(
                  d['workingAt'] as String?,
                  d['workingAtBN'] as String?,
                  isBangla,
                ),
              ),
              InfoRow(
                'doctor.experience'.tr,
                d['experience'] == null
                    ? ''
                    : '${d['experience']} ${'doctor.years'.tr}',
              ),
              if (bio.isNotEmpty) Text(bio),
            ],
          ),
        Padding(
          padding: const EdgeInsets.fromLTRB(12, 4, 12, 4),
          child: FilledButton.icon(
            onPressed: () => bookWith(d),
            icon: const Icon(Icons.event_available),
            label: Text('booking.title'.tr),
          ),
        ),
      ],
    );

    return DefaultTabController(
      length: 3,
      child: Scaffold(
        appBar: AppBar(
          title: Text(doctorName(d)),
          bottom: TabBar(
            tabs: [
              Tab(text: 'doctor.bookings'.tr),
              Tab(text: 'doctor.prescriptions'.tr),
              Tab(text: 'docs.title'.tr),
            ],
          ),
        ),
        body: Column(
          children: [
            Expanded(
              child: TabBarView(
                children: [
                  CursorList(
                    key: ValueKey('b$_round'),
                    header: Column(
                      children: [
                        header,
                        SizedBox(
                          height: 46,
                          child: ListView(
                            scrollDirection: Axis.horizontal,
                            padding: const EdgeInsets.symmetric(horizontal: 12),
                            children: [
                              for (final s in [null, ..._statuses])
                                Padding(
                                  padding: const EdgeInsets.only(right: 8),
                                  child: ChoiceChip(
                                    label: Text(
                                      s == null
                                          ? 'appt.all'.tr
                                          : 'status.$s'.tr,
                                    ),
                                    selected: _status == s,
                                    onSelected: (_) => setState(() {
                                      _status = s;
                                      _round++;
                                    }),
                                  ),
                                ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    emptyText: 'appt.none'.tr,
                    load: (cursor) async => readPage(
                      await _api.get(
                        'patient/appointment/feed',
                        query: {
                          'doctorId': _id,
                          'limit': 15,
                          'cursor': ?cursor,
                          if (_status != null) 'status': _status,
                        },
                      ),
                    ),
                    itemBuilder: (context, a) => AppointmentTile(
                      item: a,
                      onTap: () => Get.to<void>(
                        () => AppointmentDetailPage(id: a['id'] as int),
                      ),
                    ),
                  ),
                  CursorList(
                    header: header,
                    emptyText: 'doctor.noPrescriptions'.tr,
                    load: (cursor) async => readPage(
                      await _api.get(
                        'patient/prescription',
                        query: {
                          'doctorId': _id,
                          'limit': 15,
                          'cursor': ?cursor,
                        },
                      ),
                    ),
                    itemBuilder: (context, p) => Card(
                      margin: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 5,
                      ),
                      child: ListTile(
                        leading: const Icon(
                          Icons.description_outlined,
                          color: AppColors.brand,
                        ),
                        title: Text('${'rx.title'.tr} ${p['sequence']}'),
                        subtitle: Text(
                          fmtDate(p['appointmentDate'] as String?),
                        ),
                        trailing: const Icon(Icons.chevron_right),
                        onTap: () => Get.to<void>(
                          () => PrescriptionPage(id: p['id'] as int),
                        ),
                      ),
                    ),
                  ),
                  CursorList(
                    key: _docs,
                    header: Column(
                      children: [
                        header,
                        Padding(
                          padding: const EdgeInsets.fromLTRB(12, 0, 12, 4),
                          child: OutlinedButton.icon(
                            onPressed: () async {
                              if (await addDocument(doctorId: _id) != null) {
                                await _docs.currentState?.reload();
                              }
                            },
                            icon: const Icon(Icons.upload_file),
                            label: Text('doc.add'.tr),
                          ),
                        ),
                      ],
                    ),
                    emptyText: 'docs.none'.tr,
                    load: (cursor) async => readPage(
                      await _api.get(
                        'patient/document',
                        query: {
                          'doctorId': _id,
                          'limit': 15,
                          'cursor': ?cursor,
                        },
                      ),
                    ),
                    itemBuilder: (context, doc) => DocumentTile(
                      doc: doc,
                      onRemove: () async {
                        await removeDocument(doc);
                        await _docs.currentState?.reload();
                      },
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
