import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';

String _value(String field, Object? v) {
  if (v == null || v == '') return 'chamber.noneWord'.tr;
  if (v is List) {
    return v.isEmpty ? 'chamber.noneWord'.tr : v.map((e) => '$e').join('\n');
  }
  if (v is bool) return v ? 'chamber.yes'.tr : 'chamber.no'.tr;
  if (field == 'fee') return fmtMoney(v as num);
  if (field == 'paymentMode') return 'pay.mode.$v'.tr;
  if (field == 'reportSerialMode') return 'chamber.serials.$v'.tr;
  return '$v';
}

/// One logged change: what it was, what it became, who and when.
class ChangeEntry extends StatelessWidget {
  const ChangeEntry({super.key, required this.entry});

  final Json entry;

  @override
  Widget build(BuildContext context) {
    final who = entry['changedByType'] as String?;
    final changes = ((entry['changes'] as List?) ?? const []).cast<Json>();
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'chamber.kind.${entry['kind']}'.tr,
            style: const TextStyle(fontWeight: FontWeight.w700),
          ),
          Text(
            '${fmtMoment(entry['changedAt'] as String?)} · '
            '${entry['changedByName'] ?? 'chamber.unknown'.tr}'
            '${who == null ? '' : ' (${'chamber.who.$who'.tr})'}',
            style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
          ),
          for (final c in changes)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'chamber.field.${c['field']}'.tr,
                    style: const TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      color: AppColors.textMuted,
                    ),
                  ),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(6),
                    color: const Color(0x14DC2626),
                    child: Text(
                      '${'chamber.before'.tr}: ${_value('${c['field']}', c['from'])}',
                    ),
                  ),
                  const SizedBox(height: 2),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(6),
                    color: const Color(0x1416A34A),
                    child: Text(
                      '${'chamber.after'.tr}: ${_value('${c['field']}', c['to'])}',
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

/// Every change of a chamber, newest first.
class ChamberHistoryPage extends StatefulWidget {
  const ChamberHistoryPage({super.key, required this.chamberId});

  final int chamberId;

  @override
  State<ChamberHistoryPage> createState() => _ChamberHistoryPageState();
}

class _ChamberHistoryPageState extends State<ChamberHistoryPage> {
  final _api = Get.find<ApiClient>();
  final _items = <Json>[];
  var _page = 0;
  var _pages = 1;
  var _loading = true;
  Object? _error;

  @override
  void initState() {
    super.initState();
    _more();
  }

  Future<void> _more() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final data = await _api.get(
        'doctor/chamber/${widget.chamberId}/changes',
        query: {'page': _page + 1, 'limit': 20},
      ) as Json;
      if (!mounted) return;
      setState(() {
        _page++;
        _pages = (data['meta'] as Json)['totalPages'] as int;
        _items.addAll((data['items'] as List).cast<Json>());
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

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('chamber.historyTitle'.tr)),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          for (final e in _items) ChangeEntry(entry: e),
          if (_loading) const Center(child: CircularProgressIndicator()),
          if (_error != null)
            Column(
              children: [
                Text(errorText(_error!)),
                OutlinedButton(
                  onPressed: _more,
                  child: Text('common.retry'.tr),
                ),
              ],
            ),
          if (!_loading && _error == null && _items.isEmpty)
            Center(child: Text('chamber.noChanges'.tr)),
          if (!_loading && _error == null && _page < _pages)
            OutlinedButton(
              onPressed: _more,
              child: Text('chamber.loadMore'.tr),
            ),
        ],
      ),
    );
  }
}
