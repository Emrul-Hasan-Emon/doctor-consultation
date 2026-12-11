import 'dart:async';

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
  Timer? _debounce;
  var _search = '';
  String? _status;
  String? _method;
  String? _from;
  String? _to;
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
        query: {
          'search': _search,
          'status': _status,
          'method': _method,
          'from': _from,
          'to': _to,
          'page': _page + 1,
          'limit': 20,
        },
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

  Future<void> _pickDate({required bool from}) async {
    final now = DateTime.now();
    final at = await showDatePicker(
      context: context,
      initialDate: now,
      firstDate: DateTime(now.year - 5),
      lastDate: DateTime(now.year + 2),
    );
    if (at == null) return;
    final text =
        '${at.year}-${at.month.toString().padLeft(2, '0')}-'
        '${at.day.toString().padLeft(2, '0')}';
    setState(() => from ? _from = text : _to = text);
    _loading = false;
    await _refresh();
  }

  Widget _dateButton({required bool from}) {
    final value = from ? _from : _to;
    final label = from ? 'pay.from'.tr : 'pay.to'.tr;
    return Expanded(
      child: OutlinedButton.icon(
        onPressed: () => _pickDate(from: from),
        icon: const Icon(Icons.event, size: 18),
        label: Text(
          value == null ? label : '$label ${fmtDate(value)}',
          overflow: TextOverflow.ellipsis,
        ),
      ),
    );
  }

  Widget _chips(
    List<String?> values,
    String? current,
    String Function(String?) text,
    void Function(String?) onPick,
  ) {
    return SizedBox(
      height: 44,
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.fromLTRB(12, 4, 12, 4),
        children: [
          for (final v in values)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: ChoiceChip(
                label: Text(text(v)),
                selected: current == v,
                onSelected: (_) => onPick(v),
              ),
            ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('pay.list'.tr)),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 8, 12, 0),
            child: TextField(
              decoration: InputDecoration(
                hintText: 'pay.search'.tr,
                prefixIcon: const Icon(Icons.search),
                isDense: true,
              ),
              onChanged: (v) {
                _debounce?.cancel();
                _debounce = Timer(const Duration(milliseconds: 350), () {
                  _search = v.trim();
                  _loading = false;
                  _refresh();
                });
              },
            ),
          ),
          _chips(
            const [null, 'DUE', 'PAID', 'REFUND_DUE'],
            _status,
            (s) => s == null ? 'pay.all'.tr : 'pay.status.$s'.tr,
            _filter,
          ),
          _chips(
            const [null, 'CASH', 'MFS', 'BANK', 'CARD'],
            _method,
            (m) => m == null ? 'pay.allMethods'.tr : 'pay.method.$m'.tr,
            (m) {
              setState(() => _method = m);
              _refresh();
            },
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 0, 12, 4),
            child: Row(
              children: [
                _dateButton(from: true),
                const SizedBox(width: 8),
                _dateButton(from: false),
                if (_from != null || _to != null)
                  IconButton(
                    tooltip: 'pay.clearDates'.tr,
                    icon: const Icon(Icons.close),
                    onPressed: () {
                      setState(() {
                        _from = null;
                        _to = null;
                      });
                      _refresh();
                    },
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
