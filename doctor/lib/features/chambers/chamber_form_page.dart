import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/confirm.dart';
import '../appointments/appointment_parts.dart';
import 'schedule_editor.dart';

const _paymentModes = ['CASH_ONLY', 'CASH_OR_ADVANCE', 'ADVANCE_ONLY'];

/// One fee time frame being edited: "within 1 month, ৳400".
class _Rule {
  _Rule({this.value = '', this.unit = 'DAY', this.fee = ''});

  String value;
  String unit;
  String fee;
  final key = UniqueKey();

  String? problem() {
    final max = unit == 'DAY' ? 365 : 36;
    final v = int.tryParse(value);
    if (v == null || v < 1 || v > max) {
      return 'chamber.err.within'.trParams({'max': '$max'});
    }
    if (!RegExp(r'^\d+$').hasMatch(fee)) return 'chamber.err.ruleFee'.tr;
    return null;
  }
}

List<_Rule> _rulesOf(List<Object?> rules, String kind) => [
  for (final r in rules.cast<Json>())
    if (r['kind'] == kind)
      _Rule(
        value: '${r['withinValue']}',
        unit: '${r['withinUnit']}',
        fee: '${r['fee']}',
      ),
];

/// Adds a chamber, or edits one: details, fees, payment and weekly schedule.
/// Pops with true once something was saved.
class ChamberFormPage extends StatefulWidget {
  const ChamberFormPage({super.key, this.chamber, this.online = false});

  final Json? chamber;
  final bool online;

  @override
  State<ChamberFormPage> createState() => _ChamberFormPageState();
}

class _ChamberFormPageState extends State<ChamberFormPage> {
  final _api = Get.find<ApiClient>();
  Json? get _c => widget.chamber;
  bool get _isEdit => _c != null;

  late final _name = TextEditingController(text: '${_c?['name'] ?? ''}');
  late final _nameBN = TextEditingController(text: '${_c?['nameBN'] ?? ''}');
  late final _address = TextEditingController(text: '${_c?['address'] ?? ''}');
  late final _addressBN = TextEditingController(
    text: '${_c?['addressBN'] ?? ''}',
  );
  late final _fee = TextEditingController(
    text: _c == null ? '' : '${_c!['fee']}',
  );
  late final _description = TextEditingController(
    text: '${_c?['description'] ?? ''}',
  );
  late final _descriptionBN = TextEditingController(
    text: '${_c?['descriptionBN'] ?? ''}',
  );
  late final _advance = TextEditingController(
    text: '${_c?['advanceBookingDays'] ?? 30}',
  );

  late String _type =
      (_c?['chamberType'] as String?) ?? (widget.online ? 'ONLINE' : 'SELF');
  int? _hospitalId;
  int? _division;
  int? _district;
  late bool _active = (_c?['isActive'] as bool?) ?? true;
  late bool _chargesReport = (_c?['chargesReportFee'] as bool?) ?? false;
  late String _serialMode = (_c?['reportSerialMode'] as String?) ?? 'SHARED';
  late String _paymentMode =
      (_c?['paymentMode'] as String?) ?? 'CASH_OR_ADVANCE';
  late List<_Rule> _followUps = _rulesOf(
    (_c?['feeRules'] as List?) ?? const [],
    'CONSULTATION',
  );
  late final List<_Rule> _reports = _rulesOf(
    (_c?['feeRules'] as List?) ?? const [],
    'REPORT',
  );
  late final List<DayDraft> _days = toDrafts(_c?['days'] as List?);

  Future<List<Json>>? _divisions;
  Future<List<Json>>? _districts;
  Future<List<Json>>? _hospitals;
  Json? _week;
  var _busy = false;
  var _showErrors = false;

  bool get _online => _type == 'ONLINE';
  bool get _separate => _serialMode == 'SEPARATE';
  int? get _defaultSlot =>
      (_week?['doctor'] as Json?)?['consultationDurationMinutes'] as int?;

  @override
  void initState() {
    super.initState();
    _hospitalId = (_c?['hospital'] as Json?)?['id'] as int?;
    _division = _c?['divisionId'] as int?;
    _district = _c?['districtId'] as int?;
    _divisions = _api
        .get('doctor/geo/division/options')
        .then((v) => (v as List).cast<Json>());
    if (_division != null) _loadDistricts();
    _hospitals = _api
        .get('doctor/hospital/options')
        .then((v) => (v as List).cast<Json>());
    _api
        .get('doctor/schedule')
        .then((v) {
          if (!mounted) return;
          final week = v as Json;
          setState(() {
            _week = week;
            final doctor = week['doctor'] as Json;
            if (!_isEdit) {
              if (_fee.text.isEmpty) _fee.text = '${doctor['fee']}';
              final followUp = doctor['followupFee'] as num? ?? 0;
              if (_followUps.isEmpty && followUp > 0) {
                _followUps = [
                  _Rule(value: '1', unit: 'MONTH', fee: '$followUp'),
                ];
              }
            }
          });
        })
        .catchError((Object e) => showError(e));
  }

  void _loadDistricts() {
    _districts = _api
        .get('doctor/geo/district/options', query: {'divisionId': _division})
        .then((v) => (v as List).cast<Json>());
  }

  @override
  void dispose() {
    for (final c in [
      _name,
      _nameBN,
      _address,
      _addressBN,
      _fee,
      _description,
      _descriptionBN,
      _advance,
    ]) {
      c.dispose();
    }
    super.dispose();
  }

  Map<int, List<String>> get _clashes => clashesWith(
    _days,
    ((_week?['chambers'] as List?) ?? const [])
        .cast<Json>()
        .where((c) => c['id'] != _c?['id'] && c['isActive'] == true)
        .toList(),
  );

  Map<int, List<String>> get _scheduleErrors {
    final errors = validateSchedule(_days, _defaultSlot, _separate);
    for (final e in _clashes.entries) {
      (errors[e.key] ??= []).addAll(e.value);
    }
    return errors;
  }

  /// The first thing wrong with the details, in words; null when fine.
  String? _detailsProblem() {
    if (_type == 'HOSPITAL' && _hospitalId == null) {
      return 'chamber.err.hospital'.tr;
    }
    if (!_online) {
      if (_division == null) return 'chamber.err.division'.tr;
      if (_district == null) return 'chamber.err.district'.tr;
      if (_address.text.trim().isEmpty) return 'chamber.err.address'.tr;
    }
    if (_fee.text.isNotEmpty && !RegExp(r'^\d+$').hasMatch(_fee.text)) {
      return 'chamber.err.fee'.tr;
    }
    final days = int.tryParse(_advance.text);
    if (days == null || days < 1 || days > 365) {
      return 'chamber.err.advance'.tr;
    }
    for (final r in _followUps) {
      final p = r.problem();
      if (p != null) return p;
    }
    if (_chargesReport) {
      if (_reports.isEmpty) return 'chamber.err.reportRows'.tr;
      for (final r in _reports) {
        final p = r.problem();
        if (p != null) return p;
      }
    }
    return null;
  }

  String? _blank(TextEditingController c) =>
      c.text.trim().isEmpty ? null : c.text.trim();

  Json _basicBody() => {
    'chamberType': _type,
    'hospitalId': _type == 'HOSPITAL' ? _hospitalId : null,
    'name': _blank(_name),
    'nameBN': _blank(_nameBN),
    if (!_online) ...{
      'divisionId': _division,
      'districtId': _district,
      'address': _address.text.trim(),
      'addressBN': _blank(_addressBN),
    },
    if (_fee.text.isNotEmpty) 'fee': int.parse(_fee.text),
    'chargesReportFee': _chargesReport,
    'reportSerialMode': _serialMode,
    'paymentMode': _paymentMode,
    'feeRules': [
      for (final r in _followUps)
        {
          'kind': 'CONSULTATION',
          'withinValue': int.parse(r.value),
          'withinUnit': r.unit,
          'fee': int.parse(r.fee),
        },
      if (_chargesReport)
        for (final r in _reports)
          {
            'kind': 'REPORT',
            'withinValue': int.parse(r.value),
            'withinUnit': r.unit,
            'fee': int.parse(r.fee),
          },
    ],
    'description': _blank(_description),
    'descriptionBN': _blank(_descriptionBN),
    'advanceBookingDays': int.parse(_advance.text),
    'isActive': _active,
  };

  Future<void> _run(Future<void> Function() action, String done) async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      await action();
      showDone(done);
    } catch (e) {
      showError(e);
      rethrow;
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _save() async {
    final problem = _detailsProblem();
    if (problem != null) {
      showError(problem);
      return;
    }
    if (!_isEdit && _scheduleErrors.isNotEmpty) {
      setState(() => _showErrors = true);
      showError('chamber.err.schedule'.tr);
      return;
    }
    try {
      if (_isEdit) {
        await _run(
          () => _api.patch('doctor/chamber/${_c!['id']}', body: _basicBody()),
          'chamber.saved'.tr,
        );
      } else {
        await _run(
          () => _api.post(
            'doctor/chamber',
            body: {..._basicBody(), 'days': payloadDays(_days, _separate)},
          ),
          'chamber.created'.tr,
        );
      }
      Get.back<bool>(result: true);
    } catch (_) {}
  }

  Future<void> _saveSchedule() async {
    if (_scheduleErrors.isNotEmpty) {
      setState(() => _showErrors = true);
      showError('chamber.err.schedule'.tr);
      return;
    }
    try {
      await _run(
        () => _api.put(
          'doctor/chamber/${_c!['id']}/schedule',
          body: {'days': payloadDays(_days, _separate)},
        ),
        'chamber.scheduleSaved'.tr,
      );
      Get.back<bool>(result: true);
    } catch (_) {}
  }

  Future<void> _delete() async {
    if (!await confirmDialog(
      'chamber.deleteTitle'.tr,
      'chamber.deleteAsk'.tr,
      'chamber.delete'.tr,
    )) {
      return;
    }
    try {
      await _run(
        () => _api.delete('doctor/chamber/${_c!['id']}'),
        'chamber.deleted'.tr,
      );
      Get.back<String>(result: 'deleted');
    } catch (_) {}
  }

  Widget _gap([double h = 12]) => SizedBox(height: h);

  Widget _text(
    TextEditingController c,
    String label, {
    bool number = false,
    int lines = 1,
    String? hint,
  }) => Padding(
    padding: const EdgeInsets.only(bottom: 12),
    child: TextField(
      controller: c,
      keyboardType: number ? TextInputType.number : null,
      minLines: lines,
      maxLines: lines,
      decoration: InputDecoration(labelText: label, helperText: hint),
    ),
  );

  Widget _heading(String text) => Padding(
    padding: const EdgeInsets.only(top: 8, bottom: 8),
    child: Text(text, style: Theme.of(context).textTheme.titleSmall),
  );

  Widget _rules(List<_Rule> rules, String addLabel, String empty) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      if (rules.isEmpty)
        Text(empty, style: const TextStyle(color: AppColors.textMuted)),
      for (final r in rules)
        Padding(
          key: r.key,
          padding: const EdgeInsets.only(bottom: 8),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                width: 70,
                child: TextFormField(
                  initialValue: r.value,
                  keyboardType: TextInputType.number,
                  decoration: InputDecoration(
                    labelText: 'chamber.within'.tr,
                    isDense: true,
                  ),
                  onChanged: (v) => r.value = v,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: DropdownButtonFormField<String>(
                  initialValue: r.unit,
                  isDense: true,
                  isExpanded: true,
                  items: [
                    DropdownMenuItem(
                      value: 'DAY',
                      child: Text('chamber.days.unit'.tr),
                    ),
                    DropdownMenuItem(
                      value: 'MONTH',
                      child: Text('chamber.months'.tr),
                    ),
                  ],
                  onChanged: (v) => r.unit = v ?? 'DAY',
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: TextFormField(
                  initialValue: r.fee,
                  keyboardType: TextInputType.number,
                  decoration: InputDecoration(
                    labelText: 'chamber.feeTk'.tr,
                    isDense: true,
                  ),
                  onChanged: (v) => r.fee = v,
                ),
              ),
              IconButton(
                tooltip: 'common.cancel'.tr,
                icon: const Icon(Icons.delete_outline, color: AppColors.danger),
                onPressed: () => setState(() => rules.remove(r)),
              ),
            ],
          ),
        ),
      OutlinedButton.icon(
        onPressed: () => setState(() => rules.add(_Rule())),
        icon: const Icon(Icons.add),
        label: Text(addLabel),
      ),
    ],
  );

  @override
  Widget build(BuildContext context) {
    final doctor = _week?['doctor'] as Json?;
    final title = _isEdit
        ? 'chamber.editTitle'.tr
        : (_online ? 'chamber.addOnline'.tr : 'chamber.add'.tr);
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
        children: [
          _heading('chamber.basic'.tr),
          _text(_name, 'chamber.name'.tr),
          _text(_nameBN, 'chamber.nameBN'.tr),
          Text('chamber.type'.tr),
          SegmentedButton<String>(
            segments: [
              for (final t in const ['SELF', 'HOSPITAL', 'ONLINE'])
                ButtonSegment(
                  value: t,
                  label: Text('chamber.$t'.tr),
                  // A saved chamber cannot move to or from online.
                  enabled:
                      !_isEdit ||
                      (t == 'ONLINE') == (_c!['chamberType'] == 'ONLINE'),
                ),
            ],
            selected: {_type},
            onSelectionChanged: (v) => setState(() {
              _type = v.first;
              if (_type != 'HOSPITAL') _hospitalId = null;
            }),
          ),
          _gap(),
          if (_type == 'HOSPITAL')
            FutureBuilder<List<Json>>(
              future: _hospitals,
              builder: (context, s) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: DropdownButtonFormField<int>(
                  initialValue: _hospitalId,
                  isExpanded: true,
                  decoration: InputDecoration(labelText: 'chamber.hospital'.tr),
                  items: [
                    for (final h in s.data ?? const <Json>[])
                      DropdownMenuItem(
                        value: h['id'] as int,
                        child: Text(
                          pick(
                            h['name'] as String?,
                            h['nameBN'] as String?,
                            isBangla,
                          ),
                        ),
                      ),
                  ],
                  onChanged: (v) => setState(() => _hospitalId = v),
                ),
              ),
            ),
          if (!_online) ...[
            FutureBuilder<List<Json>>(
              future: _divisions,
              builder: (context, s) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: DropdownButtonFormField<int>(
                  key: ValueKey('div${s.hasData}'),
                  initialValue: _division,
                  isExpanded: true,
                  decoration: InputDecoration(labelText: 'chamber.division'.tr),
                  items: [
                    for (final d in s.data ?? const <Json>[])
                      DropdownMenuItem(
                        value: d['id'] as int,
                        child: Text('${d['name']}'),
                      ),
                  ],
                  onChanged: (v) => setState(() {
                    _division = v;
                    _district = null;
                    _loadDistricts();
                  }),
                ),
              ),
            ),
            FutureBuilder<List<Json>>(
              future: _districts,
              builder: (context, s) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: DropdownButtonFormField<int>(
                  key: ValueKey('dis$_division${s.hasData}'),
                  initialValue: _district,
                  isExpanded: true,
                  decoration: InputDecoration(labelText: 'chamber.district'.tr),
                  items: [
                    for (final d in s.data ?? const <Json>[])
                      DropdownMenuItem(
                        value: d['id'] as int,
                        child: Text('${d['name']}'),
                      ),
                  ],
                  onChanged: (v) => setState(() => _district = v),
                ),
              ),
            ),
            _text(_address, 'chamber.address'.tr),
            _text(_addressBN, 'chamber.addressBN'.tr),
          ],
          _text(
            _fee,
            'chamber.feeLabel'.tr,
            number: true,
            hint: doctor == null
                ? null
                : 'chamber.feeHint'.trParams({'fee': '${doctor['fee']}'}),
          ),
          _heading('chamber.followUps'.tr),
          Text(
            'chamber.followUpsNote'.tr,
            style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
          ),
          _gap(8),
          _rules(
            _followUps,
            'chamber.addTimeFrame'.tr,
            'chamber.noFollowUps'.tr,
          ),
          _heading('chamber.report'.tr),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: Text('chamber.chargeReport'.tr),
            value: _chargesReport,
            onChanged: (v) => setState(() => _chargesReport = v),
          ),
          if (_chargesReport)
            _rules(
              _reports,
              'chamber.addReportFrame'.tr,
              'chamber.err.reportRows'.tr,
            )
          else
            Text(
              'chamber.reportFree'.tr,
              style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
            ),
          _gap(),
          DropdownButtonFormField<String>(
            initialValue: _serialMode,
            isExpanded: true,
            decoration: InputDecoration(
              labelText: 'chamber.serials'.tr,
              helperText: 'chamber.serialsHint'.tr,
              helperMaxLines: 3,
            ),
            items: [
              DropdownMenuItem(
                value: 'SHARED',
                child: Text('chamber.serials.SHARED'.tr),
              ),
              DropdownMenuItem(
                value: 'SEPARATE',
                child: Text('chamber.serials.SEPARATE'.tr),
              ),
            ],
            onChanged: (v) => setState(() => _serialMode = v ?? 'SHARED'),
          ),
          _gap(),
          DropdownButtonFormField<String>(
            initialValue: _paymentMode,
            isExpanded: true,
            decoration: InputDecoration(
              labelText: 'pay.mode'.tr,
              helperText: 'chamber.payHint.$_paymentMode'.tr,
              helperMaxLines: 3,
            ),
            items: [
              for (final m in _paymentModes)
                DropdownMenuItem(value: m, child: Text('pay.mode.$m'.tr)),
            ],
            onChanged: (v) => setState(() => _paymentMode = v ?? _paymentMode),
          ),
          _gap(),
          _text(_description, 'chamber.description'.tr, lines: 3),
          _text(_descriptionBN, 'chamber.descriptionBN'.tr, lines: 3),
          _text(
            _advance,
            'chamber.advanceDays'.tr,
            number: true,
            hint: 'chamber.advanceHint'.tr,
          ),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: Text('chamber.active'.tr),
            value: _active,
            onChanged: (v) => setState(() => _active = v),
          ),
          if (_isEdit)
            FilledButton(
              onPressed: _busy ? null : _save,
              child: Text('chamber.saveChanges'.tr),
            ),
          _heading('chamber.weekly'.tr),
          Text(
            _defaultSlot == null
                ? 'chamber.slotBlank'.tr
                : 'chamber.slotDefault'.trParams({'min': '$_defaultSlot'}),
            style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
          ),
          _gap(8),
          ScheduleEditor(
            days: _days,
            onChanged: () => setState(() {}),
            defaultSlot: _defaultSlot,
            separateReports: _separate,
            // Clashes show as they are typed; the rest after a first save try.
            errors: _showErrors ? _scheduleErrors : _clashes,
          ),
          _gap(),
          if (_isEdit)
            OutlinedButton(
              onPressed: _busy ? null : _saveSchedule,
              child: Text('chamber.saveSchedule'.tr),
            )
          else
            FilledButton(
              onPressed: _busy ? null : _save,
              child: Text('chamber.create'.tr),
            ),
          if (_isEdit) ...[
            _gap(24),
            OutlinedButton.icon(
              onPressed: _busy ? null : _delete,
              icon: const Icon(Icons.delete_outline, color: AppColors.danger),
              label: Text(
                'chamber.delete'.tr,
                style: const TextStyle(color: AppColors.danger),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
