import 'dart:async';

import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import 'appointment_detail_page.dart';
import 'appointment_parts.dart';
import 'booking_page.dart';

const _statuses = [
  'PENDING',
  'CONFIRMED',
  'IN_PROGRESS',
  'ON_HOLD',
  'COMPLETED',
  'CANCELLED',
  'NO_SHOW',
];

/// Today, upcoming, past and all appointments, with a search and a filter.
class AppointmentsPage extends StatefulWidget {
  const AppointmentsPage({super.key, this.initialStatus, this.initialTab});

  /// Opens with this status already chosen, on the All tab.
  final String? initialStatus;

  /// The tab to open on: 0 Today, 1 Upcoming, 2 Past, 3 All.
  final int? initialTab;

  @override
  State<AppointmentsPage> createState() => _AppointmentsPageState();
}

class _AppointmentsPageState extends State<AppointmentsPage> {
  final _search = TextEditingController();
  Timer? _debounce;
  String _text = '';
  late String? _status = widget.initialStatus;
  var _version = 0;

  @override
  void dispose() {
    _debounce?.cancel();
    _search.dispose();
    super.dispose();
  }

  Map<String, Object?> _query(String tab) {
    final today = todayDhaka();
    return {
      'search': _text,
      'status': _status,
      ...switch (tab) {
        'today' => {'date': today, 'order': 'asc'},
        'upcoming' => {'from': addDays(today, 1), 'order': 'asc'},
        'past' => {'to': addDays(today, -1), 'order': 'desc'},
        _ => {'order': 'desc'},
      },
    };
  }

  @override
  Widget build(BuildContext context) {
    const tabs = ['today', 'upcoming', 'past', 'all'];
    return DefaultTabController(
      length: tabs.length,
      initialIndex: widget.initialTab ?? (widget.initialStatus == null ? 0 : 3),
      child: Scaffold(
        floatingActionButton: FloatingActionButton.extended(
          onPressed: () async {
            final booked = await Get.to<bool>(() => const BookingPage());
            if (booked == true) setState(() => _version++);
          },
          icon: const Icon(Icons.add),
          label: Text('booking.title'.tr),
        ),
        body: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(12, 8, 12, 0),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _search,
                      decoration: InputDecoration(
                        hintText: 'appt.search'.tr,
                        prefixIcon: const Icon(Icons.search),
                        isDense: true,
                      ),
                      onChanged: (v) {
                        _debounce?.cancel();
                        _debounce = Timer(
                          const Duration(milliseconds: 350),
                          () {
                            setState(() => _text = v.trim());
                          },
                        );
                      },
                    ),
                  ),
                  const SizedBox(width: 8),
                  PopupMenuButton<String?>(
                    tooltip: 'appt.status'.tr,
                    icon: Icon(
                      Icons.filter_list,
                      color: _status == null ? null : AppColors.brand,
                    ),
                    onSelected: (v) =>
                        setState(() => _status = v == '' ? null : v),
                    itemBuilder: (_) => [
                      PopupMenuItem(
                        value: '',
                        child: Text('appt.allStatuses'.tr),
                      ),
                      for (final s in _statuses)
                        PopupMenuItem(value: s, child: Text('status.$s'.tr)),
                    ],
                  ),
                ],
              ),
            ),
            TabBar(tabs: [for (final t in tabs) Tab(text: 'appt.tab.$t'.tr)]),
            Expanded(
              child: TabBarView(
                children: [
                  for (final t in tabs)
                    PagedAppointments(
                      key: ValueKey('$t-$_text-$_status-$_version'),
                      query: _query(t),
                      showDate: t != 'today',
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// A list that loads the next page when the end comes near.
class PagedAppointments extends StatefulWidget {
  const PagedAppointments({
    super.key,
    required this.query,
    this.showDate = true,
    this.header,
  });

  final Map<String, Object?> query;
  final bool showDate;
  final Widget? header;

  @override
  State<PagedAppointments> createState() => _PagedAppointmentsState();
}

class _PagedAppointmentsState extends State<PagedAppointments> {
  final _items = <Json>[];
  final _scroll = ScrollController();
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
        'doctor/appointment',
        query: {...widget.query, 'page': _page + 1, 'limit': 20},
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

  @override
  Widget build(BuildContext context) {
    if (_items.isEmpty && _loading) {
      return const Center(child: CircularProgressIndicator());
    }
    if (_items.isEmpty && _error != null) {
      return ErrorView(error: _error!, onRetry: _refresh);
    }
    if (_items.isEmpty) {
      return RefreshIndicator(
        onRefresh: _refresh,
        child: EmptyView(text: 'appt.none'.tr),
      );
    }
    return RefreshIndicator(
      onRefresh: _refresh,
      child: ListView.builder(
        controller: _scroll,
        padding: const EdgeInsets.only(top: 6, bottom: 90),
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
          final item = _items[i];
          return AppointmentTile(
            item: item,
            showDate: widget.showDate,
            onTap: () async {
              await Get.to<void>(
                () => AppointmentDetailPage(id: item['id'] as int),
              );
              await _refresh();
            },
          );
        },
      ),
    );
  }
}
