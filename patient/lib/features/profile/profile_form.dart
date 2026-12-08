import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/media.dart';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const maxPhotoBytes = 2 * 1024 * 1024;

/// The patient's own details: name, gender, birth date, height, weight, blood
/// group, address and photo. The mobile number is shown but cannot change.
/// These start the prescription, where the doctor may still edit them.
class ProfileForm extends StatefulWidget {
  const ProfileForm({super.key, required this.profile, required this.onSaved});

  final Json profile;

  /// Called with the saved profile.
  final void Function(Json profile) onSaved;

  @override
  State<ProfileForm> createState() => _ProfileFormState();
}

class _ProfileFormState extends State<ProfileForm> {
  late final _name = TextEditingController(
    text: widget.profile['profileComplete'] == true
        ? '${widget.profile['name']}'
        : '',
  );
  late final _height = TextEditingController(
    text: _num(widget.profile['heightCm']),
  );
  late final _weight = TextEditingController(
    text: _num(widget.profile['weightKg']),
  );
  late final _address = TextEditingController(
    text: (widget.profile['address'] as String?) ?? '',
  );
  late String? _gender = widget.profile['gender'] as String?;
  late String? _birth = widget.profile['dateOfBirth'] as String?;
  late String? _blood = widget.profile['bloodGroup'] as String?;
  late int? _division = widget.profile['divisionId'] as int?;
  late int? _district = widget.profile['districtId'] as int?;
  late Json _shown = widget.profile;
  var _divisions = <Json>[];
  var _districts = <Json>[];
  var _busy = false;
  final _formKey = GlobalKey<FormState>();

  ApiClient get _api => Get.find<ApiClient>();

  static String _num(Object? n) {
    if (n == null) return '';
    final v = (n as num).toDouble();
    return v == v.roundToDouble() ? v.round().toString() : v.toString();
  }

  @override
  void initState() {
    super.initState();
    _loadPlaces();
  }

  @override
  void dispose() {
    _name.dispose();
    _height.dispose();
    _weight.dispose();
    _address.dispose();
    super.dispose();
  }

  Future<void> _loadPlaces() async {
    try {
      final divisions = (await _api.get('patient/geo/division/options') as List)
          .cast<Json>();
      if (mounted) setState(() => _divisions = divisions);
      await _loadDistricts();
    } on ApiException {
      // The pickers stay empty; the rest of the form still works.
    }
  }

  Future<void> _loadDistricts() async {
    if (_division == null) {
      setState(() => _districts = []);
      return;
    }
    final rows = (await _api.get(
      'patient/geo/district/options',
      query: {'divisionId': _division},
    ) as List).cast<Json>();
    if (mounted) setState(() => _districts = rows);
  }

  Future<void> _pickBirth() async {
    final now = DateTime.now();
    final initial = _birth == null
        ? DateTime(now.year - 30)
        : DateTime.tryParse(_birth!) ?? DateTime(now.year - 30);
    final picked = await showDatePicker(
      context: context,
      initialDate: initial,
      firstDate: DateTime(1900),
      lastDate: now,
    );
    if (picked != null) {
      setState(
        () => _birth =
            '${picked.year}-${picked.month.toString().padLeft(2, '0')}-${picked.day.toString().padLeft(2, '0')}',
      );
    }
  }

  int? get _age {
    final born = _birth == null ? null : DateTime.tryParse(_birth!);
    if (born == null) return null;
    final now = DateTime.now();
    var age = now.year - born.year;
    if (now.month < born.month ||
        (now.month == born.month && now.day < born.day)) {
      age--;
    }
    return age;
  }

  Future<void> _photo() async {
    final picked = await FilePicker.pickFiles(type: FileType.image);
    if (picked.isEmpty) return;
    final file = picked.first;
    final size = await file.length() ?? 0;
    if (size > maxPhotoBytes) {
      showError(ApiException(400, ['doc.imageTooBig'.tr]));
      return;
    }
    try {
      final updated = await _api.upload(
        'patient/patient/photo',
        bytes: await file.readAsBytes(),
        filename: file.name,
      ) as Json;
      setState(() => _shown = updated);
      showDone('profile.photoSaved'.tr);
    } catch (e) {
      showError(e);
    }
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _busy = true);
    try {
      double? number(TextEditingController c) =>
          c.text.trim().isEmpty ? null : double.tryParse(c.text.trim());
      final saved = await _api.put(
        'patient/patient/profile',
        body: {
          'name': _name.text.trim(),
          'gender': _gender,
          'dateOfBirth': _birth,
          'heightCm': number(_height),
          'weightKg': number(_weight),
          'bloodGroup': _blood,
          'divisionId': _division,
          'districtId': _district,
          'address': _address.text.trim().isEmpty ? null : _address.text.trim(),
        },
      ) as Json;
      Get.find<SessionController>().renamed(saved['name'] as String);
      showDone('profile.saved'.tr);
      widget.onSaved(saved);
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  String? _range(String? v, double min, double max) {
    if (v == null || v.trim().isEmpty) return null;
    final n = double.tryParse(v.trim());
    return n == null || n < min || n > max ? 'profile.badNumber'.tr : null;
  }

  @override
  Widget build(BuildContext context) {
    final age = _age;
    return Form(
      key: _formKey,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
        children: [
          Center(
            child: Column(
              children: [
                Stack(
                  children: [
                    AppAvatar(
                      url: _shown['profilePicUrl'] as String?,
                      name: _name.text.isEmpty
                          ? '${_shown['name']}'
                          : _name.text,
                      radius: 48,
                    ),
                    Positioned(
                      right: 0,
                      bottom: 0,
                      child: Material(
                        color: AppColors.brand,
                        shape: const CircleBorder(),
                        child: InkWell(
                          customBorder: const CircleBorder(),
                          onTap: _photo,
                          child: const Padding(
                            padding: EdgeInsets.all(8),
                            child: Icon(
                              Icons.camera_alt,
                              size: 18,
                              color: Colors.white,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  '${widget.profile['mobile']}',
                  style: const TextStyle(color: AppColors.textMuted),
                ),
                Text(
                  'profile.mobileFixed'.tr,
                  style: const TextStyle(
                    color: AppColors.textMuted,
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: _name,
            textCapitalization: TextCapitalization.words,
            decoration: InputDecoration(labelText: 'profile.name'.tr),
            validator: (v) =>
                (v ?? '').trim().isEmpty ? 'common.required'.tr : null,
          ),
          const SizedBox(height: 16),
          Text(
            'profile.gender'.tr,
            style: Theme.of(context).textTheme.titleSmall,
          ),
          const SizedBox(height: 6),
          SegmentedButton<String>(
            emptySelectionAllowed: true,
            segments: [
              ButtonSegment(value: 'MALE', label: Text('gender.MALE'.tr)),
              ButtonSegment(value: 'FEMALE', label: Text('gender.FEMALE'.tr)),
              ButtonSegment(value: 'OTHER', label: Text('gender.OTHER'.tr)),
            ],
            selected: {?_gender},
            onSelectionChanged: (s) =>
                setState(() => _gender = s.isEmpty ? null : s.single),
          ),
          const SizedBox(height: 16),
          InkWell(
            onTap: _pickBirth,
            child: InputDecorator(
              decoration: InputDecoration(
                labelText: 'profile.birth'.tr,
                suffixIcon: const Icon(Icons.calendar_today, size: 18),
              ),
              child: Text(
                _birth == null
                    ? '—'
                    : '$_birth${age == null ? '' : '  ·  ${'profile.age'.tr}: $age'}',
              ),
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: TextFormField(
                  controller: _height,
                  keyboardType: const TextInputType.numberWithOptions(
                    decimal: true,
                  ),
                  decoration: InputDecoration(labelText: 'profile.height'.tr),
                  validator: (v) => _range(v, 30, 260),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: TextFormField(
                  controller: _weight,
                  keyboardType: const TextInputType.numberWithOptions(
                    decimal: true,
                  ),
                  decoration: InputDecoration(labelText: 'profile.weight'.tr),
                  validator: (v) => _range(v, 1, 500),
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          DropdownButtonFormField<String>(
            initialValue: _blood,
            decoration: InputDecoration(labelText: 'profile.blood'.tr),
            items: [
              for (final b in bloodGroups)
                DropdownMenuItem(value: b, child: Text(b)),
            ],
            onChanged: (v) => setState(() => _blood = v),
          ),
          const SizedBox(height: 16),
          DropdownButtonFormField<int>(
            initialValue: _divisions.any((d) => d['id'] == _division)
                ? _division
                : null,
            isExpanded: true,
            decoration: InputDecoration(labelText: 'profile.division'.tr),
            items: [
              for (final d in _divisions)
                DropdownMenuItem(
                  value: d['id'] as int,
                  child: Text('${d['name']}'),
                ),
            ],
            onChanged: (v) async {
              setState(() {
                _division = v;
                _district = null;
              });
              await _loadDistricts();
            },
          ),
          const SizedBox(height: 16),
          DropdownButtonFormField<int>(
            key: ValueKey('district-$_division'),
            initialValue: _districts.any((d) => d['id'] == _district)
                ? _district
                : null,
            isExpanded: true,
            decoration: InputDecoration(labelText: 'profile.district'.tr),
            items: [
              for (final d in _districts)
                DropdownMenuItem(
                  value: d['id'] as int,
                  child: Text('${d['name']}'),
                ),
            ],
            onChanged: (v) => setState(() => _district = v),
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: _address,
            maxLines: 2,
            decoration: InputDecoration(labelText: 'profile.address'.tr),
          ),
          const SizedBox(height: 8),
          Text(
            'profile.hint'.tr,
            style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
          ),
          const SizedBox(height: 16),
          FilledButton(
            onPressed: _busy ? null : _save,
            child: _busy
                ? const SizedBox(
                    height: 18,
                    width: 18,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : Text('common.save'.tr),
          ),
        ],
      ),
    );
  }
}
