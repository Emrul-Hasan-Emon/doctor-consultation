import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/widgets/async_body.dart';

/// Adds a patient and links them to the doctor.
class AddPatientPage extends StatefulWidget {
  const AddPatientPage({super.key});

  @override
  State<AddPatientPage> createState() => _AddPatientPageState();
}

class _AddPatientPageState extends State<AddPatientPage> {
  final _form = GlobalKey<FormState>();
  final _name = TextEditingController();
  final _mobile = TextEditingController();
  final _address = TextEditingController();
  int? _division;
  int? _district;
  Future<List<Json>>? _districts;
  late final Future<List<Json>> _divisions;
  var _busy = false;

  ApiClient get _api => Get.find<ApiClient>();

  @override
  void initState() {
    super.initState();
    _divisions = _api
        .get('doctor/geo/division/options')
        .then((v) => (v as List).cast<Json>());
  }

  @override
  void dispose() {
    _name.dispose();
    _mobile.dispose();
    _address.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!_form.currentState!.validate()) return;
    setState(() => _busy = true);
    try {
      final created = await _api.post(
        'doctor/patient',
        body: {
          'name': _name.text.trim(),
          'mobile': _mobile.text.trim(),
          'divisionId': _division,
          'districtId': _district,
          if (_address.text.trim().isNotEmpty) 'address': _address.text.trim(),
        },
      ) as Json;
      showDone('patient.added'.tr);
      Get.back<Json>(result: created);
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    String? required(String? v) =>
        (v ?? '').trim().isEmpty ? 'common.required'.tr : null;
    return Scaffold(
      appBar: AppBar(title: Text('patient.add'.tr)),
      body: Form(
        key: _form,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            TextFormField(
              controller: _name,
              textCapitalization: TextCapitalization.words,
              decoration: InputDecoration(labelText: 'patient.name'.tr),
              validator: required,
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _mobile,
              keyboardType: TextInputType.phone,
              decoration: InputDecoration(labelText: 'patient.mobile'.tr),
              validator: required,
            ),
            const SizedBox(height: 12),
            FutureBuilder<List<Json>>(
              future: _divisions,
              builder: (context, s) => DropdownButtonFormField<int>(
                initialValue: _division,
                isExpanded: true,
                decoration: InputDecoration(labelText: 'patient.division'.tr),
                items: [
                  for (final d in s.data ?? const <Json>[])
                    DropdownMenuItem(
                      value: d['id'] as int,
                      child: Text('${d['name']}'),
                    ),
                ],
                validator: (v) => v == null ? 'common.required'.tr : null,
                onChanged: (v) => setState(() {
                  _division = v;
                  _district = null;
                  _districts = _api
                      .get(
                        'doctor/geo/district/options',
                        query: {'divisionId': v},
                      )
                      .then((r) => (r as List).cast<Json>());
                }),
              ),
            ),
            const SizedBox(height: 12),
            FutureBuilder<List<Json>>(
              future: _districts,
              builder: (context, s) => DropdownButtonFormField<int>(
                key: ValueKey(_division),
                initialValue: _district,
                isExpanded: true,
                decoration: InputDecoration(labelText: 'patient.district'.tr),
                items: [
                  for (final d in s.data ?? const <Json>[])
                    DropdownMenuItem(
                      value: d['id'] as int,
                      child: Text('${d['name']}'),
                    ),
                ],
                validator: (v) => v == null ? 'common.required'.tr : null,
                onChanged: (v) => setState(() => _district = v),
              ),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _address,
              decoration: InputDecoration(labelText: 'patient.address'.tr),
            ),
            const SizedBox(height: 20),
            FilledButton(
              onPressed: _busy ? null : _save,
              child: Text('common.save'.tr),
            ),
          ],
        ),
      ),
    );
  }
}
