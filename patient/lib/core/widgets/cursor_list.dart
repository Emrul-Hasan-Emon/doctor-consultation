import 'package:flutter/material.dart';

import '../api/api_client.dart';
import '../theme/app_colors.dart';
import 'async_body.dart';

/// One page of an endless list: the rows and where the next page starts.
typedef CursorPage = ({List<Json> items, int? next});

/// Reads a cursor page from the server: `{items, nextCursor}`.
CursorPage readPage(dynamic data) {
  final map = data as Json;
  return (
    items: (map['items'] as List).cast<Json>(),
    next: map['nextCursor'] as int?,
  );
}

/// An endless list: loads the next page when the end is near, pulls down to
/// reload, and says when it is empty or something went wrong. Give it a new
/// `key` to start over (for example when a filter changes).
class CursorList extends StatefulWidget {
  const CursorList({
    super.key,
    required this.load,
    required this.itemBuilder,
    required this.emptyText,
    this.header,
    this.padding = const EdgeInsets.only(bottom: 24),
  });

  final Future<CursorPage> Function(int? cursor) load;
  final Widget Function(BuildContext context, Json item) itemBuilder;
  final String emptyText;

  /// Scrolls away with the rows.
  final Widget? header;
  final EdgeInsets padding;

  @override
  State<CursorList> createState() => CursorListState();
}

class CursorListState extends State<CursorList> {
  final _scroll = ScrollController();
  final _items = <Json>[];
  int? _next;
  var _loading = true;
  var _more = false;
  Object? _error;

  @override
  void initState() {
    super.initState();
    _scroll.addListener(() {
      if (_scroll.position.pixels > _scroll.position.maxScrollExtent - 300) {
        _loadMore();
      }
    });
    reload();
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  Future<void> reload() async {
    setState(() {
      _error = null;
      _loading = _items.isEmpty;
    });
    try {
      final page = await widget.load(null);
      if (!mounted) return;
      setState(() {
        _items
          ..clear()
          ..addAll(page.items);
        _next = page.next;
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

  Future<void> _loadMore() async {
    if (_more || _next == null || _loading) return;
    setState(() => _more = true);
    try {
      final page = await widget.load(_next);
      if (!mounted) return;
      setState(() {
        _items.addAll(page.items);
        _next = page.next;
      });
    } catch (e) {
      if (mounted) showError(e);
    } finally {
      if (mounted) setState(() => _more = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null && _items.isEmpty) {
      return ErrorView(error: _error!, onRetry: reload);
    }
    return RefreshIndicator(
      onRefresh: reload,
      child: ListView.builder(
        controller: _scroll,
        physics: const AlwaysScrollableScrollPhysics(),
        padding: widget.padding,
        itemCount: 1 + (_items.isEmpty ? 1 : _items.length) + 1,
        itemBuilder: (context, i) {
          if (i == 0) return widget.header ?? const SizedBox.shrink();
          if (_items.isEmpty) {
            return i == 1
                ? Padding(
                    padding: const EdgeInsets.all(40),
                    child: Column(
                      children: [
                        const Icon(
                          Icons.inbox_outlined,
                          size: 40,
                          color: AppColors.textMuted,
                        ),
                        const SizedBox(height: 8),
                        Text(
                          widget.emptyText,
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: AppColors.textMuted),
                        ),
                      ],
                    ),
                  )
                : const SizedBox.shrink();
          }
          if (i == _items.length + 1) {
            return _more
                ? const Padding(
                    padding: EdgeInsets.all(16),
                    child: Center(
                      child: SizedBox(
                        width: 22,
                        height: 22,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      ),
                    ),
                  )
                : const SizedBox.shrink();
          }
          return widget.itemBuilder(context, _items[i - 1]);
        },
      ),
    );
  }
}
