import 'dart:async';

import 'package:flutter/widgets.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import 'incoming_call_page.dart';

/// Whether a call screen is open. One call at a time.
abstract final class CallScreens {
  static var open = false;
}

/// Wraps the signed-in app. While the app is in front it asks the server every
/// few seconds whether a doctor is calling, and opens the call screen when one
/// is. Ringing a closed app needs push notifications, which come later.
class CallWatcher extends StatefulWidget {
  const CallWatcher({super.key, required this.child});

  final Widget child;

  @override
  State<CallWatcher> createState() => _CallWatcherState();
}

class _CallWatcherState extends State<CallWatcher> with WidgetsBindingObserver {
  static const _every = Duration(seconds: 3);

  Timer? _timer;
  var _inFront = true;
  var _asking = false;

  /// Calls already shown, so a declined call that still rings is not shown again.
  final _shown = <int>{};

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _timer = Timer.periodic(_every, (_) => _poll());
    _poll();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    _inFront = state == AppLifecycleState.resumed;
    if (_inFront) _poll();
  }

  Future<void> _poll() async {
    if (!_inFront || _asking || CallScreens.open) return;
    _asking = true;
    try {
      final data = await Get.find<ApiClient>().get('patient/call/incoming');
      if (data is! List || !mounted || CallScreens.open) return;
      for (final call in data.cast<Json>()) {
        final id = call['id'] as int;
        if (_shown.add(id)) {
          CallScreens.open = true;
          unawaited(Get.to<void>(() => IncomingCallPage(call: call)));
          return;
        }
      }
    } on ApiException {
      // No connection or not signed in: try again at the next beat.
    } finally {
      _asking = false;
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => widget.child;
}
