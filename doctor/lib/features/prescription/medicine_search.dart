import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/widgets/async_body.dart';

/// One line of a medicine, as it reads on the prescription.
String medicineSummary(Json m) => [
  m['strength'],
  m['dosage'],
  m['frequency'],
  m['duration'],
  m['instruction'],
].where((v) => v != null && '$v'.trim().isNotEmpty).join(' · ');

/// Finds a medicine in the catalog, or lets the doctor write one by hand.
/// Pops with the line to put on the prescription.
class MedicineSearchPage extends StatefulWidget {
  const MedicineSearchPage({super.key});

  @override
  State<MedicineSearchPage> createState() => _MedicineSearchPageState();
}

class _MedicineSearchPageState extends State<MedicineSearchPage> {
  final _term = TextEditingController();
  List<Json> _found = [];
  var _saved = <Json>[];
  var _searching = false;
  var _request = 0;

  ApiClient get _api => Get.find<ApiClient>();

  @override
  void initState() {
    super.initState();
    _api
        .get('doctor/medicine/saved')
        .then((v) {
          if (mounted) setState(() => _saved = (v as List).cast<Json>());
        })
        .catchError((Object e) => showError(e));
  }

  @override
  void dispose() {
    _term.dispose();
    super.dispose();
  }

  Future<void> _search(String text) async {
    final mine = ++_request;
    if (text.trim().length < 2) {
      setState(() => _found = []);
      return;
    }
    setState(() => _searching = true);
    try {
      final r = await _api.get(
        'doctor/medicine',
        query: {'search': text.trim()},
      );
      if (mine == _request && mounted) {
        setState(() => _found = (r as List).cast<Json>());
      }
    } catch (e) {
      showError(e);
    } finally {
      if (mine == _request && mounted) setState(() => _searching = false);
    }
  }

  Json _fromCatalog(Json c) => {
    'medicineId': c['id'],
    'brandName': c['brandName'],
    'genericName': c['genericName'],
    'manufacturer': c['manufacturer'],
    'strength': c['strength'],
    'dosage': c['dosage'],
    'dar': c['dar'],
    'isChronic': c['isChronic'] ?? false,
  };

  Future<void> _pick(Json line) async {
    final done = await Get.to<Json>(() => MedicineLinePage(line: line));
    if (done != null) Get.back<Json>(result: done);
  }

  @override
  Widget build(BuildContext context) {
    final showing = _term.text.trim().length >= 2 ? _found : _saved;
    return Scaffold(
      appBar: AppBar(title: Text('rx.addMedicine'.tr)),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: TextField(
              controller: _term,
              autofocus: true,
              onChanged: _search,
              decoration: InputDecoration(
                prefixIcon: const Icon(Icons.search),
                labelText: 'rx.searchMedicine'.tr,
              ),
            ),
          ),
          if (_searching) const LinearProgressIndicator(),
          Expanded(
            child: ListView(
              children: [
                ListTile(
                  leading: const Icon(Icons.edit_outlined),
                  title: Text('rx.writeOwn'.tr),
                  onTap: () => _pick({'brandName': _term.text.trim()}),
                ),
                for (final m in showing)
                  ListTile(
                    title: Text('${m['brandName']}'),
                    subtitle: Text(
                      '${m['genericName'] ?? ''} ${m['strength'] ?? ''}'.trim(),
                    ),
                    // Saved lines already carry the doctor's usual wording.
                    onTap: () => _pick(
                      _term.text.trim().length >= 2
                          ? _fromCatalog(m)
                          : (Map<String, Object?>.of(m)..remove('id')),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Fills in how a medicine is taken. Pops with the finished line.
class MedicineLinePage extends StatefulWidget {
  const MedicineLinePage({
    super.key,
    required this.line,
    this.usualOnly = false,
  });

  final Json line;

  /// Only the usual frequency, duration and instruction can change: for a
  /// medicine on the doctor's own list, as on the web.
  final bool usualOnly;

  @override
  State<MedicineLinePage> createState() => _MedicineLinePageState();
}

class _MedicineLinePageState extends State<MedicineLinePage> {
  late final _name = TextEditingController(text: _s('brandName'));
  late final _dosage = TextEditingController(text: _s('dosage'));
  late final _frequency = TextEditingController(text: _s('frequency'));
  late final _duration = TextEditingController(text: _s('duration'));
  late final _instruction = TextEditingController(text: _s('instruction'));

  String _s(String key) => '${widget.line[key] ?? ''}';

  @override
  void dispose() {
    for (final c in [_name, _dosage, _frequency, _duration, _instruction]) {
      c.dispose();
    }
    super.dispose();
  }

  void _done() {
    final name = widget.usualOnly ? _s('brandName') : _name.text.trim();
    if (name.isEmpty) {
      showError('common.required'.tr);
      return;
    }
    String? text(TextEditingController c) =>
        c.text.trim().isEmpty ? null : c.text.trim();
    Get.back<Json>(
      result: {
        ...widget.line,
        'brandName': name,
        'dosage': widget.usualOnly ? widget.line['dosage'] : text(_dosage),
        'frequency': text(_frequency),
        'duration': text(_duration),
        'instruction': text(_instruction),
      }..remove('id'),
    );
  }

  @override
  Widget build(BuildContext context) {
    Widget field(TextEditingController c, String key) => Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: TextField(
        controller: c,
        decoration: InputDecoration(labelText: key.tr),
      ),
    );
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.usualOnly ? _s('brandName') : 'rx.medicineLine'.tr),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (!widget.usualOnly) ...[
            field(_name, 'rx.medicineName'),
            field(_dosage, 'rx.dosage'),
          ],
          field(_frequency, 'rx.frequency'),
          field(_duration, 'rx.duration'),
          field(_instruction, 'rx.instruction'),
          FilledButton(
            onPressed: _done,
            child: Text(widget.usualOnly ? 'common.save'.tr : 'rx.add'.tr),
          ),
        ],
      ),
    );
  }
}
