import 'dart:async';

import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import 'call_room_page.dart';
import 'call_watcher.dart';

/// A doctor is calling: answer or decline. If the doctor hangs up first, or
/// nobody answers in time, the call is no longer in the server's list and
/// this screen closes itself.
class IncomingCallPage extends StatefulWidget {
  const IncomingCallPage({super.key, required this.call});

  final Json call;

  @override
  State<IncomingCallPage> createState() => _IncomingCallPageState();
}

class _IncomingCallPageState extends State<IncomingCallPage> {
  Timer? _timer;
  var _working = false;
  var _handedOver = false;
  late var _left = _secondsLeft();

  int get _id => widget.call['id'] as int;
  bool get _video => widget.call['kind'] == 'VIDEO';

  int _secondsLeft() {
    final until = DateTime.tryParse('${widget.call['ringingUntil']}');
    if (until == null) return 0;
    return until.difference(DateTime.now()).inSeconds.clamp(0, 600);
  }

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 2), (_) => _check());
  }

  /// Is it still ringing? One tick per two seconds also moves the countdown.
  Future<void> _check() async {
    if (!mounted || _working) return;
    setState(() => _left = _secondsLeft());
    try {
      final data = await Get.find<ApiClient>().get('patient/call/incoming');
      final still = data is List && data.any((c) => (c as Json)['id'] == _id);
      if (!still && mounted && !_working) {
        Get.back<void>();
        showError('call.cancelled'.tr);
      }
    } on ApiException {
      // Keep ringing; the next tick asks again.
    }
  }

  Future<void> _answer() async {
    setState(() => _working = true);
    try {
      final join =
          await Get.find<ApiClient>().post('patient/call/$_id/answer') as Json;
      _handedOver = true;
      await Get.off<void>(() => CallRoomPage(join: join));
    } on ApiException catch (e) {
      if (mounted) Get.back<void>();
      showError(e.message);
    }
  }

  Future<void> _decline() async {
    setState(() => _working = true);
    try {
      await Get.find<ApiClient>().post('patient/call/$_id/reject');
    } on ApiException {
      // Already over: nothing left to turn down.
    }
    if (mounted) Get.back<void>();
  }

  @override
  void dispose() {
    _timer?.cancel();
    if (!_handedOver) CallScreens.open = false;
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final doctor = (widget.call['doctorName'] as String?) ?? '';
    return PopScope(
      canPop: false,
      child: Scaffold(
        backgroundColor: AppColors.ink,
        body: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              children: [
                const Spacer(),
                CircleAvatar(
                  radius: 52,
                  backgroundColor: AppColors.brand,
                  child: Text(
                    doctor.isEmpty ? '?' : doctor.characters.first,
                    style: const TextStyle(fontSize: 40, color: Colors.white),
                  ),
                ),
                const SizedBox(height: 20),
                Text(
                  doctor,
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontSize: 26,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  _video ? 'call.incomingVideo'.tr : 'call.incomingAudio'.tr,
                  style: const TextStyle(color: Colors.white70, fontSize: 16),
                ),
                const SizedBox(height: 4),
                Text(
                  'call.left'.trParams({'seconds': '$_left'}),
                  style: const TextStyle(color: Colors.white54),
                ),
                const Spacer(),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                  children: [
                    _RoundButton(
                      color: AppColors.danger,
                      icon: Icons.call_end,
                      label: 'call.decline'.tr,
                      onTap: _working ? null : _decline,
                    ),
                    _RoundButton(
                      color: AppColors.brandLight,
                      icon: _video ? Icons.videocam : Icons.call,
                      label: 'call.answer'.tr,
                      onTap: _working ? null : _answer,
                    ),
                  ],
                ),
                const SizedBox(height: 24),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _RoundButton extends StatelessWidget {
  const _RoundButton({
    required this.color,
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final Color color;
  final IconData icon;
  final String label;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Semantics(
          button: true,
          label: label,
          child: Material(
            color: onTap == null ? color.withValues(alpha: 0.5) : color,
            shape: const CircleBorder(),
            child: InkWell(
              customBorder: const CircleBorder(),
              onTap: onTap,
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Icon(icon, color: Colors.white, size: 32),
              ),
            ),
          ),
        ),
        const SizedBox(height: 8),
        Text(label, style: const TextStyle(color: Colors.white)),
      ],
    );
  }
}
