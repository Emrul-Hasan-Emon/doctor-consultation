import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/widgets/cursor_list.dart';
import 'document_widgets.dart';

/// Every medical document of the patient, for all doctors. They can add more
/// and remove any.
class DocumentsPage extends StatefulWidget {
  const DocumentsPage({super.key, this.doctorId, this.title});

  /// Only documents given for this doctor, when set.
  final int? doctorId;
  final String? title;

  @override
  State<DocumentsPage> createState() => _DocumentsPageState();
}

class _DocumentsPageState extends State<DocumentsPage> {
  final _list = GlobalKey<CursorListState>();
  int? _doctor;
  var _doctors = <Json>[];

  @override
  void initState() {
    super.initState();
    _doctor = widget.doctorId;
    if (widget.doctorId == null) _loadDoctors();
  }

  Future<void> _loadDoctors() async {
    try {
      final page = await Get.find<ApiClient>().get(
        'patient/doctor/browse',
        query: {'limit': 50},
      ) as Json;
      if (mounted) {
        setState(() => _doctors = (page['items'] as List).cast<Json>());
      }
    } on ApiException {
      // Without the list, the filter is simply not offered.
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(widget.title ?? 'docs.title'.tr)),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () async {
          if (await addDocument(doctorId: _doctor) != null) {
            await _list.currentState?.reload();
          }
        },
        icon: const Icon(Icons.upload_file),
        label: Text('doc.add'.tr),
      ),
      body: CursorList(
        key: _list,
        emptyText: 'docs.none'.tr,
        padding: const EdgeInsets.only(bottom: 96),
        header: widget.doctorId != null || _doctors.isEmpty
            ? const SizedBox(height: 8)
            : Padding(
                padding: const EdgeInsets.fromLTRB(12, 8, 12, 4),
                child: DropdownButtonFormField<int?>(
                  initialValue: _doctor,
                  isExpanded: true,
                  decoration: InputDecoration(labelText: 'docs.doctor'.tr),
                  items: [
                    DropdownMenuItem(value: null, child: Text('docs.all'.tr)),
                    for (final d in _doctors)
                      DropdownMenuItem(
                        value: d['id'] as int,
                        child: Text('${d['name']}'),
                      ),
                  ],
                  onChanged: (v) {
                    setState(() => _doctor = v);
                    _list.currentState?.reload();
                  },
                ),
              ),
        load: (cursor) async => readPage(
          await Get.find<ApiClient>().get(
            'patient/document',
            query: {'cursor': cursor, 'limit': 20, 'doctorId': _doctor},
          ),
        ),
        itemBuilder: (context, doc) => DocumentTile(
          doc: doc,
          onRemove: () async {
            await removeDocument(doc);
            await _list.currentState?.reload();
          },
        ),
      ),
    );
  }
}
