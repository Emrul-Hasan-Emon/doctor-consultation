import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/confirm.dart';
import '../../core/widgets/cursor_list.dart';
import '../../core/widgets/media.dart';

const maxImageBytes = 2 * 1024 * 1024;
const maxPdfBytes = 10 * 1024 * 1024;
const _imageTypes = ['jpg', 'jpeg', 'png', 'webp'];

typedef _Picked = ({List<int> bytes, String name});

/// Picks an image (up to 2 MB) or a PDF (up to 10 MB). Says what is wrong when
/// the file is the wrong kind or too big, and returns null then.
Future<_Picked?> _pickFile() async {
  final picked = await FilePicker.pickFiles(
    type: FileType.custom,
    allowedExtensions: [..._imageTypes, 'pdf'],
  );
  if (picked.isEmpty) return null;
  final file = picked.first;
  final size = await file.length() ?? 0;
  final ext = (file.extension ?? '').toLowerCase();
  final isPdf = ext == 'pdf';
  if (!isPdf && !_imageTypes.contains(ext)) {
    showError(ApiException(400, ['doc.badType'.tr]));
    return null;
  }
  if (isPdf && size > maxPdfBytes) {
    showError(ApiException(400, ['doc.pdfTooBig'.tr]));
    return null;
  }
  if (!isPdf && size > maxImageBytes) {
    showError(ApiException(400, ['doc.imageTooBig'.tr]));
    return null;
  }
  return (bytes: await file.readAsBytes(), name: file.name);
}

/// Asks for a title and a note. Null when cancelled.
Future<({String title, String description})?> _askText({
  required String heading,
  String title = '',
  String description = '',
}) {
  final titleField = TextEditingController(text: title);
  final noteField = TextEditingController(text: description);
  return Get.dialog<({String title, String description})>(
    AlertDialog(
      title: Text(heading),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: titleField,
              maxLength: 255,
              decoration: InputDecoration(labelText: 'doc.titleLabel'.tr),
            ),
            TextField(
              controller: noteField,
              maxLength: 1000,
              maxLines: 3,
              decoration: InputDecoration(labelText: 'doc.noteLabel'.tr),
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Get.back<void>(),
          child: Text('common.cancel'.tr),
        ),
        FilledButton(
          style: FilledButton.styleFrom(minimumSize: const Size(96, 44)),
          onPressed: () => Get.back(
            result: (
              title: titleField.text.trim(),
              description: noteField.text.trim(),
            ),
          ),
          child: Text('common.save'.tr),
        ),
      ],
    ),
  );
}

/// Picks a file, asks its title and note, and puts it in the patient's bag.
/// With [appointmentId] it is shared with that booking at once. Returns the
/// stored document (the one already in the bag when it is the same file), or
/// null when nothing was added.
Future<Json?> addDocument({int? appointmentId}) async {
  final file = await _pickFile();
  if (file == null) return null;
  final text = await _askText(
    heading: 'doc.add'.tr,
    title: file.name.replaceAll(RegExp(r'\.[^.]+$'), ''),
  );
  if (text == null) return null;
  try {
    final doc = await Get.find<ApiClient>().upload(
      'patient/document',
      bytes: file.bytes,
      filename: file.name,
      fields: {
        'appointmentId': appointmentId,
        'title': text.title,
        'description': text.description,
      },
    ) as Json;
    showDone(doc['duplicate'] == true ? 'doc.duplicate'.tr : 'doc.added'.tr);
    return doc;
  } catch (e) {
    showError(e);
    return null;
  }
}

/// Changes the title and note of a document in the bag.
Future<bool> editDocument(Json doc) async {
  final text = await _askText(
    heading: 'doc.edit'.tr,
    title: (doc['title'] as String?) ?? '',
    description: (doc['description'] as String?) ?? '',
  );
  if (text == null) return false;
  try {
    await Get.find<ApiClient>().send(
      'PATCH',
      'patient/document/${doc['id']}',
      body: {'title': text.title, 'description': text.description},
    );
    showDone('doc.saved'.tr);
    return true;
  } catch (e) {
    showError(e);
    return false;
  }
}

/// A sheet to choose documents from the bag. Returns the chosen documents.
Future<List<Json>> pickFromBag({Set<int> skip = const {}}) async {
  final chosen = <Json>[];
  await Get.bottomSheet<void>(
    StatefulBuilder(
      builder: (context, setState) => SafeArea(
        child: SizedBox(
          height: MediaQuery.of(context).size.height * 0.75,
          child: Column(
            children: [
              ListTile(
                title: Text(
                  'doc.fromBag'.tr,
                  style: Theme.of(context).textTheme.titleMedium,
                ),
                trailing: FilledButton(
                  style: FilledButton.styleFrom(
                    minimumSize: const Size(88, 44),
                  ),
                  onPressed: () => Get.back<void>(),
                  child: Text('common.done'.tr),
                ),
              ),
              Expanded(
                child: CursorList(
                  emptyText: 'docs.none'.tr,
                  load: (cursor) async => readPage(
                    await Get.find<ApiClient>().get(
                      'patient/document',
                      query: {'cursor': cursor, 'limit': 20},
                    ),
                  ),
                  itemBuilder: (context, doc) {
                    final id = doc['id'] as int;
                    final taken = skip.contains(id);
                    final on = taken || chosen.any((d) => d['id'] == id);
                    return CheckboxListTile(
                      value: on,
                      enabled: !taken,
                      onChanged: (v) => setState(() {
                        chosen.removeWhere((d) => d['id'] == id);
                        if (v == true) chosen.add(doc);
                      }),
                      secondary: Icon(
                        doc['kind'] == 'PDF'
                            ? Icons.picture_as_pdf
                            : Icons.image_outlined,
                        color: AppColors.brand,
                      ),
                      title: Text(documentTitle(doc)),
                      subtitle: Text(
                        fmtMoment(doc['createdAt'] as String?),
                        style: const TextStyle(fontSize: 12),
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    ),
    backgroundColor: Colors.white,
    isScrollControlled: true,
  );
  return chosen;
}

String documentTitle(Json doc) {
  final title = doc['title'] as String?;
  if (title != null && title.isNotEmpty) return title;
  return doc['kind'] == 'PDF' ? 'doc.pdf'.tr : 'doc.image'.tr;
}

String _size(num bytes) => bytes >= 1024 * 1024
    ? '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB'
    : '${(bytes / 1024).round()} KB';

Future<void> openDocument(Json doc) async {
  final url = reachable(doc['url'] as String?);
  if (url == null) return;
  if (!await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication)) {
    showError(ApiException(0, ['common.error'.tr]));
  }
}

/// One stored document: a picture or a PDF, its note, who gave it, and the
/// doctors it is shared with.
class DocumentTile extends StatelessWidget {
  const DocumentTile({
    super.key,
    required this.doc,
    this.onRemove,
    this.onEdit,
    this.removeAsk,
  });

  final Json doc;

  /// Shown as a bin when given.
  final Future<void> Function()? onRemove;

  /// Shown as a pencil when given.
  final Future<void> Function()? onEdit;

  /// What the confirmation says; the default removes it from the bag.
  final String? removeAsk;

  @override
  Widget build(BuildContext context) {
    final pdf = doc['kind'] == 'PDF';
    final by = (doc['uploadedBy'] as Json)['type'] as String?;
    final doctors = {
      for (final b in (doc['attachedTo'] as List? ?? const []).cast<Json>())
        '${b['doctorName']}',
    }.join(', ');
    final note = doc['description'] as String?;
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
      child: ListTile(
        onTap: () => openDocument(doc),
        isThreeLine: note != null && note.isNotEmpty,
        leading: ClipRRect(
          borderRadius: BorderRadius.circular(8),
          child: SizedBox(
            width: 48,
            height: 48,
            child: pdf
                ? Container(
                    color: AppColors.brandTint,
                    child: const Icon(
                      Icons.picture_as_pdf,
                      color: AppColors.danger,
                    ),
                  )
                : Image.network(
                    reachable(doc['url'] as String?) ?? '',
                    fit: BoxFit.cover,
                    errorBuilder: (_, _, _) => Container(
                      color: AppColors.brandTint,
                      child: const Icon(Icons.image, color: AppColors.brand),
                    ),
                  ),
          ),
        ),
        title: Text(
          documentTitle(doc),
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (note != null && note.isNotEmpty)
              Text(note, maxLines: 2, overflow: TextOverflow.ellipsis),
            Text(
              [
                fmtMoment(doc['createdAt'] as String?),
                _size(doc['sizeBytes'] as num),
                if (by != null) 'actor.$by'.tr,
                if (doctors.isNotEmpty) doctors,
              ].join(' · '),
              style: const TextStyle(fontSize: 12),
            ),
          ],
        ),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (onEdit != null)
              IconButton(
                tooltip: 'doc.edit'.tr,
                icon: const Icon(Icons.edit_outlined),
                onPressed: onEdit,
              ),
            if (onRemove != null)
              IconButton(
                tooltip: 'doc.remove'.tr,
                icon: const Icon(Icons.delete_outline),
                onPressed: () async {
                  if (await confirmDialog(
                    'doc.remove'.tr,
                    (removeAsk ?? 'doc.removeAsk').tr,
                    'doc.remove'.tr,
                  )) {
                    await onRemove!();
                  }
                },
              ),
          ],
        ),
      ),
    );
  }
}

/// Removes a document from the bag and from every booking.
Future<void> removeDocument(Json doc) async {
  try {
    await Get.find<ApiClient>().delete('patient/document/${doc['id']}');
    showDone('doc.removed'.tr);
  } catch (e) {
    showError(e);
  }
}

/// Stops sharing a document with one booking; it stays in the bag.
Future<void> unshareDocument(int appointmentId, Json doc) async {
  try {
    await Get.find<ApiClient>().delete(
      'patient/document/appointment/$appointmentId/${doc['id']}',
    );
    showDone('doc.unshared'.tr);
  } catch (e) {
    showError(e);
  }
}

/// Shares bag documents with a booking.
Future<void> shareDocuments(int appointmentId, Iterable<int> ids) async {
  if (ids.isEmpty) return;
  await Get.find<ApiClient>().send(
    'PUT',
    'patient/document/appointment/$appointmentId',
    body: {'documentIds': ids.toList()},
  );
}
