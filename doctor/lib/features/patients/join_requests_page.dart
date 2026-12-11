import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_parts.dart';

/// Patients who typed the doctor's key in their app: accept or refuse each.
class JoinRequestsPage extends StatefulWidget {
  const JoinRequestsPage({super.key});

  @override
  State<JoinRequestsPage> createState() => _JoinRequestsPageState();
}

class _JoinRequestsPageState extends State<JoinRequestsPage> {
  final _api = Get.find<ApiClient>();
  var _filter = 'PENDING';
  var _busy = false;
  Future<void> Function()? _reload;

  Future<void> _answer(Json r, bool accept) async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      await _api.post(
        'doctor/patient-request/${r['id']}/${accept ? 'approve' : 'reject'}',
      );
      showDone(accept ? 'join.accepted'.tr : 'join.refused'.tr);
      await _reload?.call();
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('join.title'.tr)),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 8, 12, 0),
            child: SegmentedButton<String>(
              segments: [
                ButtonSegment(value: 'PENDING', label: Text('join.waiting'.tr)),
                ButtonSegment(
                  value: 'REJECTED',
                  label: Text('join.refusedTab'.tr),
                ),
              ],
              selected: {_filter},
              onSelectionChanged: (v) => setState(() => _filter = v.first),
            ),
          ),
          Expanded(
            child: AsyncBody<List<Json>>(
              key: ValueKey(_filter),
              load: () async {
                final data = await _api.get(
                  'doctor/patient-request',
                  query: {'approval': _filter, 'limit': 100},
                ) as Json;
                return (data['items'] as List).cast<Json>();
              },
              builder: (context, items, reload) {
                _reload = reload;
                if (items.isEmpty) {
                  return ListView(
                    children: [
                      Padding(
                        padding: const EdgeInsets.all(32),
                        child: Text(
                          _filter == 'PENDING'
                              ? 'join.noneWaiting'.tr
                              : 'join.noneRefused'.tr,
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: AppColors.textMuted),
                        ),
                      ),
                    ],
                  );
                }
                return ListView(
                  padding: const EdgeInsets.only(bottom: 24),
                  children: [
                    for (final r in items)
                      Card(
                        margin: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 5,
                        ),
                        child: Padding(
                          padding: const EdgeInsets.all(12),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                pick(
                                  r['name'] as String?,
                                  r['nameBN'] as String?,
                                  isBangla,
                                ),
                                style: const TextStyle(
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                              Text(
                                '${r['mobile'] ?? ''} · ${'join.askedOn'.tr} '
                                '${fmtDate((r['requestedAt'] as String?)?.substring(0, 10))}',
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: AppColors.textMuted,
                                ),
                              ),
                              const SizedBox(height: 8),
                              Wrap(
                                spacing: 8,
                                children: [
                                  FilledButton.icon(
                                    onPressed: _busy
                                        ? null
                                        : () => _answer(r, true),
                                    icon: const Icon(Icons.check),
                                    label: Text('join.accept'.tr),
                                  ),
                                  if (_filter == 'PENDING')
                                    OutlinedButton.icon(
                                      onPressed: _busy
                                          ? null
                                          : () => _answer(r, false),
                                      icon: const Icon(
                                        Icons.close,
                                        color: AppColors.danger,
                                      ),
                                      label: Text('join.refuse'.tr),
                                    ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ),
                  ],
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
