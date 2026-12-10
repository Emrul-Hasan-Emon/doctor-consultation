import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_detail_page.dart';
import 'payment_parts.dart';

/// The payments of the doctor's appointments. A row opens its appointment,
/// where a payment can be changed.
class PaymentsPage extends StatefulWidget {
  const PaymentsPage({super.key});

  @override
  State<PaymentsPage> createState() => _PaymentsPageState();
}

class _PaymentsPageState extends State<PaymentsPage> {
  final _items = <Json>[];
  final _scroll = ScrollController();
  String? _status;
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
    _scroll.dispose();
    super.dispose();
  }

  Future<void> _refresh() async {
    _items.clear();
    _page = 0;
    _pages = 1;
    await _more();
  }

  Future<void> _more() async {
    if (_loading || _page >= _pages) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final data = await Get.find<ApiClient>().get(
        'doctor/payment',
        query: {'status': _status, 'page': _page + 1, 'limit': 20},
      ) as Json;
      final meta = data['meta'] as Json;
      if (!mounted) return;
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

  void _filter(String? status) {
    setState(() => _status = status);
    _refresh();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('pay.list'.tr)),
      body: Column(
        children: [
          SizedBox(
            height: 52,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.fromLTRB(12, 8, 12, 4),
              children: [
                for (final s in const [null, 'DUE', 'PAID', 'REFUND_DUE'])
                  Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(
                        s == null ? 'pay.all'.tr : 'pay.status.$s'.tr,
                      ),
                      selected: _status == s,
                      onSelected: (_) => _filter(s),
                    ),
                  ),
              ],
            ),
          ),
          Expanded(child: _body()),
        ],
      ),
    );
  }

  Widget _body() {
    if (_items.isEmpty && _loading) {
      return const Center(child: CircularProgressIndicator());
    }
    if (_items.isEmpty && _error != null) {
      return ErrorView(error: _error!, onRetry: _refresh);
    }
    if (_items.isEmpty) {
      return RefreshIndicator(
        onRefresh: _refresh,
        child: EmptyView(text: 'pay.none'.tr),
      );
    }
    return RefreshIndicator(
      onRefresh: _refresh,
      child: ListView.builder(
        controller: _scroll,
        padding: const EdgeInsets.only(top: 6, bottom: 24),
        itemCount: _items.length + 1,
        itemBuilder: (context, i) {
          if (i == _items.length) {
            if (_error != null) {
              return TextButton(
                onPressed: _more,
                child: Text('common.retry'.tr),
              );
            }
            return _loading
                ? const Padding(
                    padding: EdgeInsets.all(16),
                    child: Center(child: CircularProgressIndicator()),
                  )
                : const SizedBox.shrink();
          }
          final p = _items[i];
          return Card(
            margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: () async {
                await Get.to<void>(
                  () => AppointmentDetailPage(id: p['appointmentId'] as int),
                );
                await _refresh();
              },
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${p['patientName']}',
                            style: const TextStyle(fontWeight: FontWeight.w700),
                          ),
                          Text(
                            '${p['patientMobile']}',
                            style: const TextStyle(
                              color: AppColors.textMuted,
                              fontSize: 12,
                            ),
                          ),
                          Text(
                            '${fmtDate(p['appointmentDate'] as String?)}, '
                            '${fmtTime(p['slotStartTime'] as String?)}',
                            style: const TextStyle(color: AppColors.textMuted),
                          ),
                          if (p['method'] != null)
                            Text(
                              'pay.method.${p['method']}'.tr +
                                  (p['gatewayName'] == null
                                      ? ''
                                      : ' · ${p['gatewayName']}'),
                              style: const TextStyle(
                                color: AppColors.textMuted,
                                fontSize: 12,
                              ),
                            ),
                        ],
                      ),
                    ),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Text(
                          fmtMoney(p['amount'] as num?),
                          style: const TextStyle(
                            fontWeight: FontWeight.w700,
                            fontSize: 16,
                          ),
                        ),
                        const SizedBox(height: 4),
                        PaymentChip(p['status'] as String),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
