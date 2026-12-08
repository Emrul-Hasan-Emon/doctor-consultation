import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/confirm.dart';
import '../../core/widgets/media.dart';

const maxImageBytes = 2 * 1024 * 1024;
const maxPdfBytes = 10 * 1024 * 1024;
const _imageTypes = ['jpg', 'jpeg', 'png', 'webp'];

/// Picks an image (up to 2 MB) or a PDF (up to 10 MB) and sends it. Says what
/// is wrong when the file is the wrong kind or too big. Returns the stored
/// document, or null when nothing was added.
Future<Json?> addDocument({int? appointmentId, int? doctorId}) async {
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
  try {
    final doc = await Get.find<ApiClient>().upload(
      'patient/document',
      bytes: await file.readAsBytes(),
      filename: file.name,
      fields: {
        'appointmentId': appointmentId,
        'doctorId': doctorId,
        'title': file.name.replaceAll(RegExp(r'\.[^.]+$'), ''),
      },
    ) as Json;
    showDone('doc.added'.tr);
    return doc;
  } catch (e) {
    showError(e);
    return null;
  }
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

/// One stored document: a picture or a PDF, who gave it and when.
class DocumentTile extends StatelessWidget {
  const DocumentTile({super.key, required this.doc, this.onRemove});

  final Json doc;

  /// Shown as a bin when given; the patient may remove their documents.
  final Future<void> Function()? onRemove;

  @override
  Widget build(BuildContext context) {
    final pdf = doc['kind'] == 'PDF';
    final by = (doc['uploadedBy'] as Json)['type'] as String?;
    final doctor = doc['doctorName'] as String?;
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
      child: ListTile(
        onTap: () => openDocument(doc),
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
          (doc['title'] as String?)?.isNotEmpty == true
              ? doc['title'] as String
              : (pdf ? 'doc.pdf'.tr : 'doc.image'.tr),
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
        ),
        subtitle: Text(
          [
            fmtMoment(doc['createdAt'] as String?),
            _size(doc['sizeBytes'] as num),
            if (by != null) 'actor.$by'.tr,
            ?doctor,
          ].join(' · '),
          style: const TextStyle(fontSize: 12),
        ),
        trailing: onRemove == null
            ? null
            : IconButton(
                tooltip: 'doc.remove'.tr,
                icon: const Icon(Icons.delete_outline),
                onPressed: () async {
                  if (await confirmDialog(
                    'doc.remove'.tr,
                    'doc.removeAsk'.tr,
                    'doc.remove'.tr,
                  )) {
                    await onRemove!();
                  }
                },
              ),
      ),
    );
  }
}

Future<void> removeDocument(Json doc) async {
  try {
    await Get.find<ApiClient>().delete('patient/document/${doc['id']}');
    showDone('doc.removed'.tr);
  } catch (e) {
    showError(e);
  }
}
