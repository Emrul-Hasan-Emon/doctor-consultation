import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:printing/printing.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../core/api/api_client.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/confirm.dart';
import 'medicine_search.dart';

const itemKinds = <(String kind, String key)>[
  ('CHIEF_COMPLAINT', 'rx.complaints'),
  ('DIAGNOSIS', 'rx.diagnosis'),
  ('LAB_TEST', 'rx.tests'),
  ('ADVICE', 'rx.advice'),
];

/// Writes the prescription of one visit: findings, medicines, follow-up.
/// A draft is saved as a whole; a completed one can only be read.
class PrescriptionPage extends StatefulWidget {
  const PrescriptionPage({
    super.key,
    required this.appointmentId,
    this.sequence,
  });

  final int appointmentId;

  /// Reads this finished prescription of the visit; none opens or continues
  /// the latest.
  final int? sequence;

  @override
  State<PrescriptionPage> createState() => _PrescriptionPageState();
}

class _PrescriptionPageState extends State<PrescriptionPage> {
  var _version = 0;

  @override
  Widget build(BuildContext context) {
    final api = Get.find<ApiClient>();
    return Scaffold(
      appBar: AppBar(
        title: Text(
          (widget.sequence ?? 1) > 1
              ? '${'rx.title'.tr} ${widget.sequence}'
              : 'rx.title'.tr,
        ),
      ),
      body: AsyncBody<Json>(
        key: ValueKey(_version),
        // Opening is safe to repeat: it returns the draft that exists.
        load: () async => widget.sequence != null
            ? await api.get(
                'doctor/diagnosis/appointment/${widget.appointmentId}',
                query: {'sequence': widget.sequence},
              ) as Json
            : await api.post(
                'doctor/diagnosis/appointment/${widget.appointmentId}',
              ) as Json,
        builder: (context, p, reload) => _Editor(
          prescription: p,
          onCompleted: () => setState(() => _version++),
        ),
      ),
    );
  }
}

class _Editor extends StatefulWidget {
  const _Editor({required this.prescription, required this.onCompleted});

  final Json prescription;
  final VoidCallback onCompleted;

  @override
  State<_Editor> createState() => _EditorState();
}

class _EditorState extends State<_Editor> {
  late final List<Json> _items = [
    for (final i in widget.prescription['items'] as List)
      {'kind': (i as Json)['kind'], 'text': i['text']},
  ];
  late final List<Json> _medicines = [
    for (final m in widget.prescription['medicines'] as List)
      Map<String, Object?>.of(m as Json)..remove('id'),
  ];
  late final _followUpDay = TextEditingController(
    text: '${widget.prescription['followUpDay'] ?? ''}',
  );
  late final _followUpComment = TextEditingController(
    text: '${widget.prescription['followUpComment'] ?? ''}',
  );
  var _busy = false;
  var _dirty = false;

  ApiClient get _api => Get.find<ApiClient>();
  int get _id => widget.prescription['id'] as int;
  bool get _done => widget.prescription['status'] == 'COMPLETED';

  @override
  void dispose() {
    _followUpDay.dispose();
    _followUpComment.dispose();
    super.dispose();
  }

  Json get _body {
    final day = int.tryParse(_followUpDay.text.trim());
    final comment = _followUpComment.text.trim();
    final details =
        (widget.prescription['appointment'] as Json)['patientDetails'];
    return {
      'items': _items,
      'medicines': _medicines,
      'followUpDay': day,
      'followUpComment': comment.isEmpty ? null : comment,
      'patientDetails': ?details,
    };
  }

  /// Asks the server for the PDF and opens it, where it can be shared or
  /// printed.
  /// Fetches the PDF and sends it to the phone's print dialog.
  Future<void> _print() async {
    setState(() => _busy = true);
    try {
      final res = await _api.post('doctor/diagnosis/$_id/pdf') as Json;
      final url = '${res['url']}';
      final full = url.startsWith('http') ? url : '${_api.baseUrl}$url';
      final client = HttpClient();
      try {
        final reply = await (await client.getUrl(Uri.parse(full))).close();
        if (reply.statusCode != 200) throw 'rx.pdfCannotOpen'.tr;
        final bytes = await reply.fold<List<int>>(
          <int>[],
          (all, chunk) => all..addAll(chunk),
        );
        await Printing.layoutPdf(
          name: 'prescription-$_id.pdf',
          onLayout: (_) async => Uint8List.fromList(bytes),
        );
      } finally {
        client.close();
      }
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _openPdf() async {
    setState(() => _busy = true);
    try {
      final res = await _api.post('doctor/diagnosis/$_id/pdf') as Json;
      final url = '${res['url']}';
      final full = url.startsWith('http') ? url : '${_api.baseUrl}$url';
      if (!await launchUrl(
        Uri.parse(full),
        mode: LaunchMode.externalApplication,
      )) {
        showError('rx.pdfCannotOpen'.tr);
      }
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<bool> _save() async {
    setState(() => _busy = true);
    try {
      await _api.put('doctor/diagnosis/$_id', body: _body);
      _dirty = false;
      showDone('rx.saved'.tr);
      return true;
    } catch (e) {
      showError(e);
      return false;
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _complete() async {
    if (_items.isEmpty && _medicines.isEmpty) {
      showError('rx.needOne'.tr);
      return;
    }
    if (!await confirmDialog(
      'rx.complete'.tr,
      'rx.completeAsk'.tr,
      'rx.complete'.tr,
    )) {
      return;
    }
    if (!await _save()) return;
    setState(() => _busy = true);
    try {
      await _api.post('doctor/diagnosis/$_id/complete');
      showDone('rx.completed'.tr);
      widget.onCompleted();
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _change(VoidCallback f) => setState(() {
    f();
    _dirty = true;
  });

  Future<void> _addItem(String kind, String key) async {
    final text = await _ask(key.tr);
    if (text != null && text.isNotEmpty) {
      _change(() => _items.add({'kind': kind, 'text': text}));
    }
  }

  Future<String?> _ask(String title) async {
    final c = TextEditingController();
    final ok = await Get.dialog<bool>(
      AlertDialog(
        title: Text(title),
        content: TextField(
          controller: c,
          autofocus: true,
          maxLength: 500,
          maxLines: null,
        ),
        actions: [
          TextButton(
            onPressed: () => Get.back(result: false),
            child: Text('common.cancel'.tr),
          ),
          FilledButton(
            onPressed: () => Get.back(result: true),
            child: Text('rx.add'.tr),
          ),
        ],
      ),
    );
    final text = c.text.trim();
    c.dispose();
    return ok == true ? text : null;
  }

  Future<void> _addMedicine() async {
    final m = await Get.to<Json>(() => const MedicineSearchPage());
    if (m != null) _change(() => _medicines.add(m));
  }

  Future<void> _editMedicine(int index) async {
    final m = await Get.to<Json>(
      () => MedicineLinePage(line: _medicines[index]),
    );
    if (m != null) _change(() => _medicines[index] = m);
  }

  @override
  Widget build(BuildContext context) {
    final p = widget.prescription;
    final isStaff = Get.find<SessionController>().isStaff;
    final patient = (p['appointment'] as Json)['patient'] as Json;
    final title = Theme.of(context).textTheme.titleSmall;
    return PopScope(
      canPop: !_dirty,
      onPopInvokedWithResult: (didPop, _) async {
        if (didPop) return;
        if (await confirmDialog(
          'rx.leave'.tr,
          'rx.leaveAsk'.tr,
          'rx.discard'.tr,
        )) {
          _dirty = false;
          Get.back<void>();
        }
      },
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 32),
        children: [
          Text(
            '${patient['name'] ?? ''}',
            style: Theme.of(context).textTheme.titleMedium,
          ),
          Text(
            _done ? 'rx.completedState'.tr : 'rx.draft'.tr,
            style: const TextStyle(color: AppColors.textMuted),
          ),
          if (_done) ...[
            const SizedBox(height: 8),
            Align(
              alignment: Alignment.centerLeft,
              child: Wrap(
                spacing: 8,
                children: [
                  OutlinedButton.icon(
                    onPressed: _busy ? null : _openPdf,
                    icon: const Icon(Icons.picture_as_pdf_outlined),
                    label: Text('rx.pdf'.tr),
                  ),
                  OutlinedButton.icon(
                    onPressed: _busy ? null : _print,
                    icon: const Icon(Icons.print_outlined),
                    label: Text('rx.print'.tr),
                  ),
                ],
              ),
            ),
          ],
          const SizedBox(height: 12),
          for (final (kind, key) in itemKinds) ...[
            Row(
              children: [
                Expanded(child: Text(key.tr, style: title)),
                if (!_done)
                  IconButton(
                    tooltip: 'rx.add'.tr,
                    icon: const Icon(Icons.add_circle_outline),
                    onPressed: () => _addItem(kind, key),
                  ),
              ],
            ),
            for (var i = 0; i < _items.length; i++)
              if (_items[i]['kind'] == kind)
                ListTile(
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  title: Text('${_items[i]['text']}'),
                  trailing: _done
                      ? null
                      : IconButton(
                          icon: const Icon(Icons.close),
                          onPressed: () => _change(() => _items.removeAt(i)),
                        ),
                ),
          ],
          const Divider(height: 32),
          Row(
            children: [
              Expanded(child: Text('rx.medicines'.tr, style: title)),
              if (!_done)
                IconButton(
                  tooltip: 'rx.add'.tr,
                  icon: const Icon(Icons.add_circle_outline),
                  onPressed: _addMedicine,
                ),
            ],
          ),
          for (var i = 0; i < _medicines.length; i++)
            Card(
              child: ListTile(
                title: Text('${_medicines[i]['brandName']}'),
                subtitle: Text(medicineSummary(_medicines[i])),
                onTap: _done ? null : () => _editMedicine(i),
                trailing: _done
                    ? null
                    : IconButton(
                        icon: const Icon(Icons.close),
                        onPressed: () => _change(() => _medicines.removeAt(i)),
                      ),
              ),
            ),
          const Divider(height: 32),
          Text('rx.followUp'.tr, style: title),
          const SizedBox(height: 8),
          TextField(
            controller: _followUpDay,
            enabled: !_done,
            keyboardType: TextInputType.number,
            onChanged: (_) => _dirty = true,
            decoration: InputDecoration(labelText: 'rx.followUpDays'.tr),
          ),
          const SizedBox(height: 8),
          TextField(
            controller: _followUpComment,
            enabled: !_done,
            maxLength: 255,
            onChanged: (_) => _dirty = true,
            decoration: InputDecoration(labelText: 'rx.followUpNote'.tr),
          ),
          if (_done && p['followUpDate'] != null)
            Text('${'rx.followUpOn'.tr}: ${p['followUpDate']}'),
          const SizedBox(height: 16),
          if (!_done) ...[
            OutlinedButton(
              onPressed: _busy ? null : _save,
              child: Text('rx.save'.tr),
            ),
            const SizedBox(height: 8),
            // Only the doctor completes; the server refuses staff too.
            if (!isStaff)
              FilledButton(
                onPressed: _busy ? null : _complete,
                child: Text('rx.complete'.tr),
              ),
          ],
        ],
      ),
    );
  }
}
