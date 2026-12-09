import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/cursor_list.dart';
import '../../core/widgets/media.dart';
import '../appointments/appointment_parts.dart';
import '../prescriptions/prescription_page.dart';
import 'document_widgets.dart';

/// The patient's bag: every document they or a doctor added, and every
/// prescription written for them, newest first. Documents are kept once and
/// shared with bookings, so nothing has to be uploaded twice.
class DocumentsPage extends StatefulWidget {
  const DocumentsPage({super.key});

  @override
  State<DocumentsPage> createState() => _DocumentsPageState();
}

class _DocumentsPageState extends State<DocumentsPage> {
  final _list = GlobalKey<CursorListState>();

  Future<void> _reload() async => _list.currentState?.reload();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('docs.title'.tr)),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () async {
          if (await addDocument() != null) await _reload();
        },
        icon: const Icon(Icons.upload_file),
        label: Text('doc.add'.tr),
      ),
      body: CursorList(
        key: _list,
        emptyText: 'docs.none'.tr,
        padding: const EdgeInsets.only(top: 8, bottom: 96),
        load: (cursor) async => readPage(
          await Get.find<ApiClient>().get(
            'patient/document/bag',
            query: {'cursor': cursor, 'limit': 20},
          ),
        ),
        itemBuilder: (context, item) {
          if (item['source'] == 'PRESCRIPTION') {
            return _PrescriptionTile(item['prescription'] as Json);
          }
          final doc = item['document'] as Json;
          return DocumentTile(
            doc: doc,
            onEdit: () async {
              if (await editDocument(doc)) await _reload();
            },
            onRemove: () async {
              await removeDocument(doc);
              await _reload();
            },
          );
        },
      ),
    );
  }
}

class _PrescriptionTile extends StatelessWidget {
  const _PrescriptionTile(this.rx);

  final Json rx;

  @override
  Widget build(BuildContext context) {
    final doctor = {'name': rx['doctorName'], 'nameBN': rx['doctorNameBN']};
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
      child: ListTile(
        onTap: () => Get.to<void>(() => PrescriptionPage(id: rx['id'] as int)),
        leading: AppAvatar(
          url: rx['doctorPicUrl'] as String?,
          name: doctorName(doctor),
          radius: 24,
        ),
        title: Text('${'rx.title'.tr} ${rx['sequence']}'),
        subtitle: Text(
          '${doctorName(doctor)} · ${fmtDate(rx['appointmentDate'] as String?)}',
          style: const TextStyle(fontSize: 12),
        ),
        trailing: const Icon(
          Icons.description_outlined,
          color: AppColors.brand,
        ),
      ),
    );
  }
}
