import 'dart:async';

import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:livekit_client/livekit_client.dart';

import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import 'call_watcher.dart';

/// The call itself, after the patient answered. Hanging up, the doctor
/// leaving or a lost connection all end it and close this screen.
class CallRoomPage extends StatefulWidget {
  const CallRoomPage({super.key, required this.join});

  /// The server's answer to "answer": the session, the media address, a token.
  final Json join;

  @override
  State<CallRoomPage> createState() => _CallRoomPageState();
}

class _CallRoomPageState extends State<CallRoomPage> {
  final _room = Room(
    roomOptions: const RoomOptions(adaptiveStream: true, dynacast: true),
  );
  EventsListener<RoomEvent>? _events;
  Timer? _clock;
  final _since = Stopwatch()..start();
  var _connected = false;
  var _muted = false;
  var _cameraOff = false;
  var _closing = false;

  Json get _session => widget.join['session'] as Json;
  int get _id => _session['id'] as int;
  bool get _video => _session['kind'] == 'VIDEO';

  @override
  void initState() {
    super.initState();
    CallScreens.open = true;
    _clock = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() {});
    });
    unawaited(_join());
  }

  Future<void> _join() async {
    try {
      _events = _room.createListener()
        ..on<ParticipantDisconnectedEvent>((_) => _leave(message: 'call.over'))
        ..on<RoomDisconnectedEvent>((_) => _leave(message: 'call.over'))
        ..on<TrackSubscribedEvent>((_) => setState(() {}))
        ..on<TrackUnsubscribedEvent>((_) => setState(() {}));
      await _room.connect(
        widget.join['url'] as String,
        widget.join['token'] as String,
      );
      await _room.localParticipant?.setMicrophoneEnabled(true);
      if (_video) await _room.localParticipant?.setCameraEnabled(true);
      if (mounted) setState(() => _connected = true);
    } catch (_) {
      await _leave(message: 'call.failed');
    }
  }

  /// Hangs up on the server and the media service, and closes the screen.
  Future<void> _leave({String? message}) async {
    if (_closing) return;
    _closing = true;
    try {
      await Get.find<ApiClient>().post('patient/call/$_id/end');
    } on ApiException {
      // The server ends it by itself when the media service reports the drop.
    }
    await _room.disconnect();
    if (mounted) Get.back<void>();
    if (message != null) showError(message.tr);
  }

  Future<void> _toggleMic() async {
    await _room.localParticipant?.setMicrophoneEnabled(_muted);
    setState(() => _muted = !_muted);
  }

  Future<void> _toggleCamera() async {
    await _room.localParticipant?.setCameraEnabled(_cameraOff);
    setState(() => _cameraOff = !_cameraOff);
  }

  VideoTrack? _track(Participant? p) {
    if (p == null) return null;
    for (final pub in p.videoTrackPublications) {
      final track = pub.track;
      if (track is VideoTrack && !pub.muted) return track;
    }
    return null;
  }

  String get _time {
    final s = _since.elapsed.inSeconds;
    final m = (s ~/ 60).toString();
    return '$m:${(s % 60).toString().padLeft(2, '0')}';
  }

  @override
  void dispose() {
    _clock?.cancel();
    _events?.dispose();
    unawaited(_room.dispose());
    CallScreens.open = false;
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final remote = _room.remoteParticipants.values.firstOrNull;
    final theirs = _track(remote);
    final mine = _video && !_cameraOff ? _track(_room.localParticipant) : null;
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _leave();
      },
      child: Scaffold(
        backgroundColor: AppColors.ink,
        body: SafeArea(
          child: Stack(
            children: [
              Positioned.fill(
                child: theirs != null
                    ? VideoTrackRenderer(theirs, fit: VideoViewFit.cover)
                    : Center(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const CircleAvatar(
                              radius: 52,
                              backgroundColor: AppColors.brand,
                              child: Icon(
                                Icons.person,
                                size: 52,
                                color: Colors.white,
                              ),
                            ),
                            const SizedBox(height: 16),
                            Text(
                              _connected ? _time : 'call.connecting'.tr,
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 22,
                              ),
                            ),
                          ],
                        ),
                      ),
              ),
              if (theirs != null)
                Positioned(left: 16, top: 16, child: _Pill(_time)),
              if (mine != null)
                Positioned(
                  right: 16,
                  top: 16,
                  width: 96,
                  height: 128,
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    child: VideoTrackRenderer(mine, fit: VideoViewFit.cover),
                  ),
                ),
              Positioned(
                left: 0,
                right: 0,
                bottom: 24,
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                  children: [
                    _Control(
                      icon: _muted ? Icons.mic_off : Icons.mic,
                      label: _muted ? 'call.unmute'.tr : 'call.mute'.tr,
                      onTap: _connected ? _toggleMic : null,
                    ),
                    if (_video)
                      _Control(
                        icon: _cameraOff ? Icons.videocam_off : Icons.videocam,
                        label: _cameraOff
                            ? 'call.cameraOn'.tr
                            : 'call.cameraOff'.tr,
                        onTap: _connected ? _toggleCamera : null,
                      ),
                    _Control(
                      icon: Icons.call_end,
                      label: 'call.end'.tr,
                      color: AppColors.danger,
                      onTap: _leave,
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Pill extends StatelessWidget {
  const _Pill(this.text);

  final String text;

  @override
  Widget build(BuildContext context) => DecoratedBox(
    decoration: BoxDecoration(
      color: Colors.black54,
      borderRadius: BorderRadius.circular(20),
    ),
    child: Padding(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      child: Text(text, style: const TextStyle(color: Colors.white)),
    ),
  );
}

class _Control extends StatelessWidget {
  const _Control({
    required this.icon,
    required this.label,
    required this.onTap,
    this.color = Colors.white24,
  });

  final IconData icon;
  final String label;
  final VoidCallback? onTap;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Semantics(
          button: true,
          label: label,
          child: Material(
            color: onTap == null ? color.withValues(alpha: 0.4) : color,
            shape: const CircleBorder(),
            child: InkWell(
              customBorder: const CircleBorder(),
              onTap: onTap,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Icon(icon, color: Colors.white, size: 28),
              ),
            ),
          ),
        ),
        const SizedBox(height: 6),
        Text(label, style: const TextStyle(color: Colors.white, fontSize: 12)),
      ],
    );
  }
}
