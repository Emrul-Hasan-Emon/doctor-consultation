import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/cursor_list.dart';
import '../../core/widgets/media.dart';
import '../appointments/appointment_parts.dart';
import 'doctor_detail_page.dart';

/// The doctors this patient is assigned to: search, a speciality filter and
/// an endless list.
class DoctorsTab extends StatefulWidget {
  const DoctorsTab({super.key});

  @override
  State<DoctorsTab> createState() => _DoctorsTabState();
}

class _DoctorsTabState extends State<DoctorsTab> {
  final _search = TextEditingController();
  var _query = '';
  int? _speciality;
  List<Json> _specialities = const [];
  var _round = 0;

  ApiClient get _api => Get.find<ApiClient>();

  @override
  void initState() {
    super.initState();
    _api
        .get('patient/speciality/mine')
        .then((v) {
          if (!mounted) return;
          setState(() => _specialities = (v as List).cast<Json>());
        })
        .catchError((_) {});
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  Future<CursorPage> _load(int? cursor) async => readPage(
    await _api.get(
      'patient/doctor/browse',
      query: {
        'limit': 15,
        'cursor': ?cursor,
        if (_query.isNotEmpty) 'search': _query,
        if (_speciality != null) 'specialityId': _speciality,
      },
    ),
  );

  void _restart() => setState(() => _round++);

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(12, 12, 12, 4),
          child: TextField(
            controller: _search,
            textInputAction: TextInputAction.search,
            onSubmitted: (v) {
              _query = v.trim();
              _restart();
            },
            decoration: InputDecoration(
              hintText: 'doctors.search'.tr,
              prefixIcon: const Icon(Icons.search),
              suffixIcon: _query.isEmpty
                  ? null
                  : IconButton(
                      icon: const Icon(Icons.close),
                      onPressed: () {
                        _search.clear();
                        _query = '';
                        _restart();
                      },
                    ),
            ),
          ),
        ),
        if (_specialities.isNotEmpty)
          SizedBox(
            height: 46,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 12),
              children: [
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text('appt.all'.tr),
                    selected: _speciality == null,
                    onSelected: (_) {
                      _speciality = null;
                      _restart();
                    },
                  ),
                ),
                for (final s in _specialities)
                  Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text('${s['name']}'),
                      selected: _speciality == s['id'],
                      onSelected: (_) {
                        _speciality = s['id'] as int;
                        _restart();
                      },
                    ),
                  ),
              ],
            ),
          ),
        Expanded(
          child: CursorList(
            key: ValueKey('$_round'),
            load: _load,
            emptyText: 'doctors.none'.tr,
            itemBuilder: (context, d) => DoctorTile(
              doctor: d,
              onTap: () => Get.to<void>(() => DoctorDetailPage(doctor: d)),
            ),
          ),
        ),
      ],
    );
  }
}

class DoctorTile extends StatelessWidget {
  const DoctorTile({super.key, required this.doctor, this.onTap});

  final Json doctor;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final specialities = ((doctor['specialities'] as List).cast<Json>())
        .map((s) => '${s['name']}')
        .join(', ');
    final degrees = ((doctor['degrees'] as List).cast<Json>())
        .map((s) => '${s['name']}')
        .join(', ');
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Row(
            children: [
              AppAvatar(
                url: doctor['profilePicUrl'] as String?,
                name: doctorName(doctor),
                radius: 30,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      doctorName(doctor),
                      style: const TextStyle(
                        fontWeight: FontWeight.w700,
                        fontSize: 16,
                      ),
                    ),
                    if (specialities.isNotEmpty)
                      Text(
                        specialities,
                        style: const TextStyle(color: AppColors.brand),
                      ),
                    if (degrees.isNotEmpty)
                      Text(
                        degrees,
                        style: const TextStyle(
                          color: AppColors.textMuted,
                          fontSize: 12,
                        ),
                      ),
                  ],
                ),
              ),
              const Icon(Icons.chevron_right),
            ],
          ),
        ),
      ),
    );
  }
}
