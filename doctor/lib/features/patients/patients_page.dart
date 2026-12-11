import 'dart:async';

import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart' as fmt;
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_parts.dart';
import 'add_patient_page.dart';
import 'patient_detail_page.dart';

/// The doctor's patients, searchable by name or mobile. With [pick] a tap
/// returns the patient instead of opening it.
class PatientList extends StatefulWidget {
  const PatientList({super.key, this.pick = false});

  final bool pick;

  @override
  State<PatientList> createState() => _PatientListState();
}

class _PatientListState extends State<PatientList> {
  final _scroll = ScrollController();
  final _items = <Json>[];
  Timer? _debounce;
  var _text = '';
  var _page = 0;
  var _pages = 1;
  var _loading = false;
  Object? _error;

  @override
  void initState() {
    super.initState();
    _scroll.addListener(() {
      if (_scroll.position.extentAfter < 300) _more();
    });
    _more();
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _scroll.dispose();
    super.dispose();
  }

  Future<void> _reset() async {
    _items.clear();
    _page = 0;
    _pages = 1;
    await _more();
  }

  Future<void> _more() async {
    if (_loading || _page >= _pages) return;
    final text = _text;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final data = await Get.find<ApiClient>().get(
        'doctor/patient',
        query: {'search': text, 'page': _page + 1, 'limit': 20},
      ) as Json;
      if (!mounted || text != _text) return;
      final meta = data['meta'] as Json;
      setState(() {
        _items.addAll((data['items'] as List).cast<Json>());
        _page = meta['page'] as int;
        _pages = meta['totalPages'] as int;
      });
    } catch (e) {
      if (mounted) setState(() => _error = e);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(12, 8, 12, 4),
          child: TextField(
            decoration: InputDecoration(
              hintText: 'patient.search'.tr,
              prefixIcon: const Icon(Icons.search),
              isDense: true,
            ),
            onChanged: (v) {
              _debounce?.cancel();
              _debounce = Timer(const Duration(milliseconds: 350), () {
                _text = v.trim();
                _loading = false;
                _reset();
              });
            },
          ),
        ),
        Expanded(child: _body()),
      ],
    );
  }

  Widget _body() {
    if (_items.isEmpty && _loading) {
      return const Center(child: CircularProgressIndicator());
    }
    if (_items.isEmpty && _error != null) {
      return ErrorView(error: _error!, onRetry: _reset);
    }
    if (_items.isEmpty) {
      return RefreshIndicator(
        onRefresh: _reset,
        child: EmptyView(text: 'patient.none'.tr),
      );
    }
    return RefreshIndicator(
      onRefresh: _reset,
      child: ListView.builder(
        controller: _scroll,
        padding: const EdgeInsets.only(bottom: 90),
        itemCount: _items.length + (_loading ? 1 : 0),
        itemBuilder: (context, i) {
          if (i == _items.length) {
            return const Padding(
              padding: EdgeInsets.all(16),
              child: Center(child: CircularProgressIndicator()),
            );
          }
          final p = _items[i];
          return ListTile(
            leading: CircleAvatar(
              backgroundColor: AppColors.brandTint,
              foregroundColor: AppColors.brand,
              child: Text(
                patientName(p).isEmpty ? '?' : patientName(p)[0].toUpperCase(),
              ),
            ),
            title: Text(patientName(p)),
            subtitle: Text(
              [
                '${p['mobile'] ?? ''}',
                fmt.pick(
                  (p['district'] as Json?)?['name'] as String?,
                  (p['district'] as Json?)?['nameBN'] as String?,
                  isBangla,
                ),
              ].where((t) => t.isNotEmpty).join(' · '),
            ),
            onTap: () async {
              if (widget.pick) {
                Get.back<Json>(result: p);
              } else {
                await Get.to<void>(() => PatientDetailPage(patient: p));
              }
            },
          );
        },
      ),
    );
  }
}

class PatientsPage extends StatelessWidget {
  const PatientsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => Get.to<void>(() => const AddPatientPage()),
        icon: const Icon(Icons.person_add_alt),
        label: Text('patient.add'.tr),
      ),
      body: const PatientList(),
    );
  }
}
