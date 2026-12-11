import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:file_picker/file_picker.dart';
import 'package:get/get.dart';

import '../../app/routes.dart';
import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/confirm.dart';
import '../appointments/appointment_parts.dart';

const _imageTypes = ['jpg', 'jpeg', 'png', 'webp'];
const _maxImageBytes = 2 * 1024 * 1024;

/// The doctor's own profile: key, picture and signature, practice, address
/// and password. Staff can only look at the registration.
class ProfilePage extends StatefulWidget {
  const ProfilePage({super.key});

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  final _api = Get.find<ApiClient>();
  @override
  Widget build(BuildContext context) {
    final staff = Get.find<SessionController>().isStaff;
    return Scaffold(
      appBar: AppBar(title: Text('more.profile'.tr)),
      body: AsyncBody<Json>(
        load: () async => await _api.get('doctor/doctor/profile') as Json,
        builder: (context, p, reload) {
          String names(String key) => ((p[key] as List?) ?? const [])
              .map((e) => '${(e as Json)['name']}')
              .join(', ');
          return ListView(
            padding: const EdgeInsets.only(bottom: 32),
            children: [
              if (!staff) _KeyCard(profile: p, onChanged: reload),
              SectionCard(
                title: 'profile.registration'.tr,
                children: [
                  InfoRow(
                    'patient.name'.tr,
                    pick(
                      p['name'] as String?,
                      p['nameBN'] as String?,
                      isBangla,
                    ),
                  ),
                  InfoRow('patient.mobile'.tr, '${p['mobile'] ?? ''}'),
                  InfoRow('profile.email'.tr, '${p['email'] ?? ''}'),
                  InfoRow('profile.bmdc'.tr, '${p['bmdcCode'] ?? ''}'),
                  InfoRow('profile.specialities'.tr, names('specialities')),
                  InfoRow('profile.degrees'.tr, names('degrees')),
                  InfoRow(
                    'profile.status'.tr,
                    p['status'] == 'APPROVED'
                        ? 'profile.approved'.tr
                        : 'profile.waiting'.tr,
                  ),
                ],
              ),
              if (staff)
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: Text(
                    'profile.onlyDoctor'.tr,
                    style: const TextStyle(color: AppColors.textMuted),
                  ),
                )
              else ...[
                _Images(profile: p, onChanged: reload),
                _Details(profile: p, onSaved: reload),
                const _PasswordCard(),
              ],
            ],
          );
        },
      ),
    );
  }
}

String _imageUrl(String url) =>
    url.startsWith('http') ? url : '${Get.find<ApiClient>().baseUrl}$url';

/// The key patients type in their app to ask to join.
class _KeyCard extends StatelessWidget {
  const _KeyCard({required this.profile, required this.onChanged});

  final Json profile;
  final Future<void> Function() onChanged;

  @override
  Widget build(BuildContext context) {
    final key = profile['accessKey'] as String?;
    return SectionCard(
      title: 'profile.key'.tr,
      children: [
        Row(
          children: [
            Expanded(
              child: Text(
                key ?? '------',
                style: const TextStyle(
                  fontSize: 24,
                  fontWeight: FontWeight.w700,
                  letterSpacing: 4,
                  fontFamily: 'monospace',
                ),
              ),
            ),
            IconButton(
              tooltip: 'common.copy'.tr,
              icon: const Icon(Icons.copy),
              onPressed: key == null
                  ? null
                  : () async {
                      await Clipboard.setData(ClipboardData(text: key));
                      showDone('profile.keyCopied'.tr);
                    },
            ),
            IconButton(
              tooltip: 'profile.newKey'.tr,
              icon: const Icon(Icons.refresh),
              onPressed: () async {
                if (!await confirmDialog(
                  'profile.newKey'.tr,
                  'profile.newKeyAsk'.tr,
                  'profile.newKeyDo'.tr,
                )) {
                  return;
                }
                try {
                  await Get.find<ApiClient>().post('doctor/doctor/access-key');
                  showDone('profile.newKeyDone'.tr);
                  await onChanged();
                } catch (e) {
                  showError(e);
                }
              },
            ),
          ],
        ),
        Text(
          'profile.keyNote'.tr,
          style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
        ),
      ],
    );
  }
}

/// A picture chosen or removed, not saved yet.
class _Change {
  _Change({this.bytes, this.name, this.remove = false});

  final Uint8List? bytes;
  final String? name;
  final bool remove;
}

/// Profile picture and the signature printed on prescriptions. A change waits
/// until "Save images" is pressed, as on the web.
class _Images extends StatefulWidget {
  const _Images({required this.profile, required this.onChanged});

  final Json profile;
  final Future<void> Function() onChanged;

  @override
  State<_Images> createState() => _ImagesState();
}

class _ImagesState extends State<_Images> {
  static const _photoPath = 'doctor/doctor/profile-pic';
  static const _signaturePath = 'doctor/doctor/signature';

  final _changes = <String, _Change>{};
  var _saving = false;

  Future<void> _pick(String path) async {
    final picked = await FilePicker.pickFiles(
      type: FileType.custom,
      allowedExtensions: _imageTypes,
    );
    if (picked.isEmpty) return;
    final f = picked.first;
    final bytes = await f.readAsBytes();
    if (bytes.length > _maxImageBytes) {
      showError('profile.imageBig'.tr);
      return;
    }
    setState(() => _changes[path] = _Change(bytes: bytes, name: f.name));
  }

  Future<void> _save() async {
    setState(() => _saving = true);
    final api = Get.find<ApiClient>();
    try {
      // Each one leaves the pending list as soon as it is saved, so a failure
      // keeps only what is left.
      for (final path in [..._changes.keys]) {
        final c = _changes[path]!;
        if (c.bytes != null) {
          await api.upload(path, bytes: c.bytes!, filename: c.name!);
        } else if (c.remove) {
          await api.delete(path);
        }
        _changes.remove(path);
      }
      showDone('profile.imagesSaved'.tr);
      await widget.onChanged();
    } catch (e) {
      showError(e);
      await widget.onChanged();
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Widget _one(String label, String? url, String path, {bool wide = false}) {
    final change = _changes[path];
    final shown = change?.remove == true ? null : url;
    final Widget picture;
    if (change?.bytes != null) {
      picture = Image.memory(change!.bytes!, fit: BoxFit.contain);
    } else if (shown == null) {
      picture = const Icon(Icons.image_outlined, color: AppColors.textMuted);
    } else {
      picture = Image.network(
        _imageUrl(shown),
        fit: BoxFit.contain,
        errorBuilder: (_, _, _) => const Icon(Icons.broken_image_outlined),
      );
    }
    final hasImage = change?.bytes != null || shown != null;
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(fontWeight: FontWeight.w600)),
          const SizedBox(height: 6),
          Container(
            width: wide ? 220 : 96,
            height: wide ? 80 : 96,
            decoration: BoxDecoration(
              border: Border.all(color: const Color(0xFFE4E4E7)),
              borderRadius: BorderRadius.circular(8),
            ),
            child: picture,
          ),
          Wrap(
            spacing: 8,
            children: [
              TextButton(
                onPressed: _saving ? null : () => _pick(path),
                child: Text(
                  hasImage ? 'profile.change'.tr : 'profile.upload'.tr,
                ),
              ),
              if (hasImage)
                TextButton(
                  onPressed: _saving
                      ? null
                      : () => setState(() {
                          // Undo a pick; otherwise remove what is saved.
                          if (change?.bytes != null) {
                            _changes.remove(path);
                          } else {
                            _changes[path] = _Change(remove: true);
                          }
                        }),
                  child: Text(
                    'profile.removeImage'.tr,
                    style: const TextStyle(color: AppColors.danger),
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return SectionCard(
      title: 'profile.photoSignature'.tr,
      children: [
        Text(
          'profile.signatureNote'.tr,
          style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
        ),
        const SizedBox(height: 8),
        _one(
          'profile.picture'.tr,
          widget.profile['profilePicUrl'] as String?,
          _photoPath,
        ),
        _one(
          'profile.signature'.tr,
          widget.profile['signatureUrl'] as String?,
          _signaturePath,
          wide: true,
        ),
        Text(
          'profile.imageNote'.tr,
          style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
        ),
        const SizedBox(height: 8),
        FilledButton(
          onPressed: _changes.isEmpty || _saving ? null : _save,
          child: _saving
              ? const SizedBox(
                  width: 18,
                  height: 18,
                  child: CircularProgressIndicator(strokeWidth: 2),
                )
              : Text('profile.saveImages'.tr),
        ),
      ],
    );
  }
}

/// Division, district, area and sub-area, each depending on the last.
class _Geo extends StatefulWidget {
  const _Geo({required this.value, required this.label});

  /// divisionId, districtId, areaId, subAreaId: edited in place.
  final List<int?> value;
  final String label;

  @override
  State<_Geo> createState() => _GeoState();
}

class _GeoState extends State<_Geo> {
  static const _levels = [
    ('division', null, 'chamber.division'),
    ('district', 'divisionId', 'chamber.district'),
    ('area', 'districtId', 'profile.area'),
    ('sub-area', 'areaId', 'profile.subArea'),
  ];
  final _options = <int, Future<List<Json>>>{};

  Future<List<Json>> _load(int level) {
    final (name, parent, _) = _levels[level];
    return _options[level] ??= Get.find<ApiClient>()
        .get(
          'doctor/geo/$name/options',
          query: parent == null ? null : {parent: widget.value[level - 1]},
        )
        .then((v) => (v as List).cast<Json>());
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(widget.label, style: Theme.of(context).textTheme.titleSmall),
        const SizedBox(height: 6),
        for (var level = 0; level < _levels.length; level++)
          if (level == 0 || widget.value[level - 1] != null)
            FutureBuilder<List<Json>>(
              future: _load(level),
              builder: (context, s) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: DropdownButtonFormField<int>(
                  key: ValueKey(
                    '${_levels[level].$1}${widget.value.take(level)}${s.hasData}',
                  ),
                  initialValue:
                      (s.data ?? const []).any(
                        (o) => o['id'] == widget.value[level],
                      )
                      ? widget.value[level]
                      : null,
                  isExpanded: true,
                  decoration: InputDecoration(labelText: _levels[level].$3.tr),
                  items: [
                    for (final o in s.data ?? const <Json>[])
                      DropdownMenuItem(
                        value: o['id'] as int,
                        child: Text('${o['name']}'),
                      ),
                  ],
                  onChanged: (v) => setState(() {
                    widget.value[level] = v;
                    for (var next = level + 1; next < _levels.length; next++) {
                      widget.value[next] = null;
                      _options.remove(next);
                    }
                  }),
                ),
              ),
            ),
      ],
    );
  }
}

/// Fees, visit length, how the doctor describes themselves, addresses.
class _Details extends StatefulWidget {
  const _Details({required this.profile, required this.onSaved});

  final Json profile;
  final Future<void> Function() onSaved;

  @override
  State<_Details> createState() => _DetailsState();
}

class _DetailsState extends State<_Details> {
  late final Map<String, TextEditingController> _c = {
    for (final k in const [
      'nameBN',
      'workingAt',
      'workingAtBN',
      'biography',
      'biographyBN',
      'presentAddress',
      'permanentAddress',
      'fee',
      'followupFee',
      'consultationDurationMinutes',
      'experience',
    ])
      k: TextEditingController(text: '${widget.profile[k] ?? ''}'),
  };
  late final List<int?> _present = [
    for (final k in const ['Division', 'District', 'Area', 'SubArea'])
      widget.profile['present${k}Id'] as int?,
  ];
  late final List<int?> _permanent = [
    for (final k in const ['Division', 'District', 'Area', 'SubArea'])
      widget.profile['permanent${k}Id'] as int?,
  ];
  var _busy = false;

  @override
  void dispose() {
    for (final c in _c.values) {
      c.dispose();
    }
    super.dispose();
  }

  String? _blank(String key) =>
      _c[key]!.text.trim().isEmpty ? null : _c[key]!.text.trim();

  Future<void> _save() async {
    for (final k in const [
      'fee',
      'followupFee',
      'consultationDurationMinutes',
    ]) {
      if (!RegExp(r'^\d+$').hasMatch(_c[k]!.text.trim())) {
        showError('profile.numbersNeeded'.tr);
        return;
      }
    }
    final minutes = int.parse(_c['consultationDurationMinutes']!.text);
    if (minutes < 1 || minutes > 240) {
      showError('profile.minutesRange'.tr);
      return;
    }
    final experience = _c['experience']!.text.trim();
    if (experience.isNotEmpty && !RegExp(r'^\d+$').hasMatch(experience)) {
      showError('profile.numbersNeeded'.tr);
      return;
    }
    setState(() => _busy = true);
    try {
      Json geo(String prefix, List<int?> v) => {
        '${prefix}DivisionId': v[0],
        '${prefix}DistrictId': v[1],
        '${prefix}AreaId': v[2],
        '${prefix}SubAreaId': v[3],
      };
      await Get.find<ApiClient>().patch(
        'doctor/doctor/profile',
        body: {
          'nameBN': _blank('nameBN'),
          'biography': _blank('biography'),
          'biographyBN': _blank('biographyBN'),
          'workingAt': _blank('workingAt'),
          'workingAtBN': _blank('workingAtBN'),
          'fee': int.parse(_c['fee']!.text),
          'followupFee': int.parse(_c['followupFee']!.text),
          'consultationDurationMinutes': minutes,
          'experience': experience.isEmpty ? null : int.parse(experience),
          ...geo('present', _present),
          'presentAddress': _blank('presentAddress'),
          ...geo('permanent', _permanent),
          'permanentAddress': _blank('permanentAddress'),
        },
      );
      showDone('profile.saved'.tr);
      await widget.onSaved();
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Widget _field(
    String key,
    String label, {
    bool number = false,
    int lines = 1,
  }) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: TextField(
      controller: _c[key],
      keyboardType: number ? TextInputType.number : null,
      minLines: lines,
      maxLines: lines,
      decoration: InputDecoration(labelText: label),
    ),
  );

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SectionCard(
          title: 'profile.practice'.tr,
          children: [
            _field('fee', 'profile.fee'.tr, number: true),
            _field('followupFee', 'profile.followupFee'.tr, number: true),
            _field(
              'consultationDurationMinutes',
              'profile.minutes'.tr,
              number: true,
            ),
            _field('experience', 'profile.experience'.tr, number: true),
            Text(
              'profile.feesNote'.tr,
              style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
            ),
            const SizedBox(height: 10),
            _field('nameBN', 'chamber.nameBN'.tr),
            _field('workingAt', 'profile.workingAt'.tr),
            _field('workingAtBN', 'profile.workingAtBN'.tr),
            _field('biography', 'profile.about'.tr, lines: 3),
            _field('biographyBN', 'profile.aboutBN'.tr, lines: 3),
          ],
        ),
        SectionCard(
          title: 'profile.present'.tr,
          children: [
            _Geo(value: _present, label: 'profile.present'.tr),
            _field('presentAddress', 'chamber.address'.tr, lines: 2),
          ],
        ),
        SectionCard(
          title: 'profile.permanent'.tr,
          children: [
            _Geo(value: _permanent, label: 'profile.permanent'.tr),
            _field('permanentAddress', 'chamber.address'.tr, lines: 2),
          ],
        ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 12),
          child: SizedBox(
            width: double.infinity,
            child: FilledButton(
              onPressed: _busy ? null : _save,
              child: Text('profile.save'.tr),
            ),
          ),
        ),
      ],
    );
  }
}

/// Changes the password; the server then ends every sign in.
class _PasswordCard extends StatefulWidget {
  const _PasswordCard();

  @override
  State<_PasswordCard> createState() => _PasswordCardState();
}

class _PasswordCardState extends State<_PasswordCard> {
  final _current = TextEditingController();
  final _next = TextEditingController();
  final _again = TextEditingController();
  var _busy = false;

  @override
  void dispose() {
    _current.dispose();
    _next.dispose();
    _again.dispose();
    super.dispose();
  }

  Future<void> _change() async {
    final problem = _current.text.isEmpty
        ? 'profile.pw.current'.tr
        : _next.text.length < 8 || _next.text.length > 128
        ? 'profile.pw.length'.tr
        : _next.text != _again.text
        ? 'profile.pw.match'.tr
        : _next.text == _current.text
        ? 'profile.pw.same'.tr
        : null;
    if (problem != null) {
      showError(problem);
      return;
    }
    setState(() => _busy = true);
    try {
      await Get.find<ApiClient>().post(
        'doctor/doctor/password',
        body: {'currentPassword': _current.text, 'newPassword': _next.text},
      );
      // The server ended every session, this one too.
      await Get.find<SessionController>().clear();
      showDone('profile.pw.done'.tr);
      await Get.offAllNamed<void>(Routes.login);
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Widget _box(TextEditingController c, String label) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: TextField(
      controller: c,
      obscureText: true,
      decoration: InputDecoration(labelText: label),
    ),
  );

  @override
  Widget build(BuildContext context) {
    return SectionCard(
      title: 'profile.password'.tr,
      children: [
        Text(
          'profile.pw.note'.tr,
          style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
        ),
        const SizedBox(height: 8),
        _box(_current, 'profile.pw.currentLabel'.tr),
        _box(_next, 'profile.pw.newLabel'.tr),
        _box(_again, 'profile.pw.againLabel'.tr),
        FilledButton(
          onPressed: _busy ? null : _change,
          child: Text('profile.pw.change'.tr),
        ),
      ],
    );
  }
}
