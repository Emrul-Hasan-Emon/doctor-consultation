import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_parts.dart';

const _imageMax = 2 * 1024 * 1024;
const _pdfMax = 10 * 1024 * 1024;
const _types = ['jpg', 'jpeg', 'png', 'webp', 'pdf'];

String _size(int bytes) => bytes >= 1024 * 1024
    ? '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB'
    : '${(bytes / 1024).round().clamp(1, 1 << 30)} KB';

/// Medical documents of one booking or one patient. A booking can also take
/// a new document.
class DocumentsPanel extends StatefulWidget {
  const DocumentsPanel({
    super.key,
    this.appointmentId,
    this.patientId,
    this.canAdd = false,
  });

  final int? appointmentId;
  final int? patientId;
  final bool canAdd;

  @override
  State<DocumentsPanel> createState() => _DocumentsPanelState();
}

class _DocumentsPanelState extends State<DocumentsPanel> {
  final _api = Get.find<ApiClient>();
  final _items = <Json>[];
  int? _cursor;
  var _more = false;
  var _loading = true;
  var _adding = false;
  Object? _error;

  @override
  void initState() {
    super.initState();
    _load(reset: true);
  }

  Future<void> _load({bool reset = false}) async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final data = await _api.get(
        'doctor/document',
        query: {
          'appointmentId': widget.appointmentId,
          'patientId': widget.patientId,
          'cursor': reset ? null : _cursor,
          'limit': 20,
        },
      ) as Json;
      if (!mounted) return;
      setState(() {
        if (reset) _items.clear();
        _items.addAll((data['items'] as List).cast<Json>());
        _cursor = data['nextCursor'] as int?;
        _more = _cursor != null;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e;
        _loading = false;
      });
    }
  }

  Future<void> _add() async {
    final picked = await FilePicker.pickFiles(
      type: FileType.custom,
      allowedExtensions: _types,
    );
    if (picked.isEmpty) return;
    final f = picked.first;
    final bytes = await f.readAsBytes();
    final pdf = f.name.toLowerCase().endsWith('.pdf');
    if (pdf && bytes.length > _pdfMax) {
      showError('doc.pdfBig'.tr);
      return;
    }
    if (!pdf && bytes.length > _imageMax) {
      showError('doc.imageBig'.tr);
      return;
    }
    setState(() => _adding = true);
    try {
      await _api.upload(
        'doctor/document',
        bytes: bytes,
        filename: f.name,
        fields: {
          'appointmentId': widget.appointmentId,
          'title': f.name.replaceFirst(RegExp(r'\.[^.]+$'), ''),
        },
      );
      showDone('doc.added'.tr);
      await _load(reset: true);
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _adding = false);
    }
  }

  Future<void> _open(Json d) async {
    final url = '${d['url']}';
    final full = url.startsWith('http') ? url : '${_api.baseUrl}$url';
    if (!await launchUrl(
      Uri.parse(full),
      mode: LaunchMode.externalApplication,
    )) {
      showError('doc.cannotOpen'.tr);
    }
  }

  @override
  Widget build(BuildContext context) {
    return SectionCard(
      title: widget.appointmentId != null
          ? 'doc.title'.tr
          : 'doc.fromConsultations'.tr,
      children: [
        if (widget.canAdd && widget.appointmentId != null)
          Align(
            alignment: Alignment.centerLeft,
            child: OutlinedButton.icon(
              onPressed: _adding ? null : _add,
              icon: const Icon(Icons.upload_file),
              label: Text('doc.add'.tr),
            ),
          ),
        if (_error != null)
          Row(
            children: [
              Expanded(child: Text(errorText(_error!))),
              TextButton(
                onPressed: () => _load(reset: true),
                child: Text('common.retry'.tr),
              ),
            ],
          ),
        if (!_loading && _error == null && _items.isEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 8),
            child: Text(
              'doc.none'.tr,
              style: const TextStyle(color: AppColors.textMuted),
            ),
          ),
        for (final d in _items)
          ListTile(
            contentPadding: EdgeInsets.zero,
            leading: Icon(
              d['kind'] == 'PDF'
                  ? Icons.picture_as_pdf_outlined
                  : Icons.image_outlined,
              color: AppColors.brand,
            ),
            title: Text(
              (d['title'] as String?)?.isNotEmpty == true
                  ? '${d['title']}'
                  : (d['kind'] == 'PDF' ? 'doc.pdf'.tr : 'doc.image'.tr),
            ),
            subtitle: Text(
              [
                '${d['kind']} · ${_size((d['sizeBytes'] as num).toInt())}',
                'doc.by.${(d['uploadedBy'] as Json?)?['type']}'.tr,
                fmtMoment(d['createdAt'] as String?),
              ].join(' · '),
            ),
            onTap: () => _open(d),
          ),
        if (_loading)
          const Padding(
            padding: EdgeInsets.all(8),
            child: Center(child: CircularProgressIndicator()),
          ),
        if (_more && !_loading)
          TextButton(onPressed: _load, child: Text('chamber.loadMore'.tr)),
      ],
    );
  }
}
