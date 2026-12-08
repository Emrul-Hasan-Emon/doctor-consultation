import 'dart:async';

import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:livekit_client/livekit_client.dart';

import '../../core/api/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';

const _live = {'RINGING', 'ANSWERED'};

/// The doctor's side of a call: rings the patient, waits, talks, hangs up,
/// and offers to ring again. The server is the source of truth for the state;
/// this screen asks it every two seconds while the call is live.
class CallPage extends StatefulWidget {
  const CallPage({
    super.key,
    required this.appointmentId,
    required this.kind,
    required this.patientName,
  });

  final int appointmentId;

  /// `AUDIO` or `VIDEO`.
  final String kind;
  final String patientName;

  @override
  State<CallPage> createState() => _CallPageState();
}

class _CallPageState extends State<CallPage> {
  Room? _room;
  Timer? _poll;
  Timer? _ticker;
  Json? _session;
  String get _kind => widget.kind;
  var _starting = true;
  var _muted = false;
  var _cameraOff = false;
  var _busy = false;

  ApiClient get _api => Get.find<ApiClient>();
  String? get _status => _session?['status'] as String?;
  bool get _isLive => _live.contains(_status);
  bool get _video => _kind == 'VIDEO';

  @override
  void initState() {
    super.initState();
    _ticker = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted && _isLive) setState(() {});
    });
    unawaited(_start());
  }

  /// Rings the patient and joins the room. If joining fails the ring is
  /// cancelled, so the patient is not left ringing.
  Future<void> _start() async {
    setState(() {
      _starting = true;
      _session = null;
      _muted = false;
      _cameraOff = false;
    });
    Json? grant;
    try {
      grant = await _api.post(
        'doctor/call/appointment/${widget.appointmentId}',
        body: {'kind': _kind},
      ) as Json;
      final room = Room(
        roomOptions: const RoomOptions(adaptiveStream: true, dynacast: true),
      );
      _room = room;
      room.createListener()
        ..on<TrackSubscribedEvent>((_) => _refresh())
        ..on<TrackUnsubscribedEvent>((_) => _refresh());
      await room.connect(grant['url'] as String, grant['token'] as String);
      await room.localParticipant?.setMicrophoneEnabled(true);
      if (_video) await room.localParticipant?.setCameraEnabled(true);
      if (!mounted) return;
      setState(() => _session = grant!['session'] as Json);
      _poll = Timer.periodic(const Duration(seconds: 2), (_) => _follow());
    } catch (e) {
      await _hangUpMedia();
      if (grant != null) {
        final id = (grant['session'] as Json)['id'];
        try {
          await _api.post('doctor/call/$id/cancel');
        } on ApiException {
          // It times out on its own.
        }
      }
      if (mounted) Get.back<void>();
      showError(e is ApiException ? e : 'call.failed'.tr);
      return;
    } finally {
      if (mounted) setState(() => _starting = false);
    }
  }

  void _refresh() {
    if (mounted) setState(() {});
  }

  /// Follows the call on the server: the patient may turn it down, never
  /// answer, or hang up.
  Future<void> _follow() async {
    final id = _session?['id'];
    if (id == null || !_isLive) return;
    try {
      final log = await _api.get(
        'doctor/call/appointment/${widget.appointmentId}',
      ) as Json;
      final now = (log['calls'] as List).cast<Json>().where(
        (c) => c['id'] == id,
      );
      if (now.isEmpty || !mounted) return;
      setState(() => _session = now.first);
      if (!_isLive) {
        _poll?.cancel();
        await _hangUpMedia();
      }
    } on ApiException {
      // Try again on the next tick.
    }
  }

  Future<void> _hangUpMedia() async {
    final room = _room;
    _room = null;
    await room?.disconnect();
    await room?.dispose();
  }

  Future<void> _hangUp() async {
    final id = _session?['id'];
    if (id == null || _busy) return;
    setState(() => _busy = true);
    try {
      final path = _status == 'ANSWERED' ? 'end' : 'cancel';
      _session = await _api.post('doctor/call/$id/$path') as Json;
      _poll?.cancel();
      await _hangUpMedia();
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _close() async {
    if (_isLive) await _hangUp();
    if (mounted) Get.back<void>();
  }

  Future<void> _toggleMic() async {
    await _room?.localParticipant?.setMicrophoneEnabled(_muted);
    setState(() => _muted = !_muted);
  }

  Future<void> _toggleCamera() async {
    await _room?.localParticipant?.setCameraEnabled(_cameraOff);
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

  static String _clock(int seconds) {
    final s = seconds < 0 ? 0 : seconds;
    return '${s ~/ 60}:${(s % 60).toString().padLeft(2, '0')}';
  }

  String get _caption {
    final s = _session;
    if (_starting || s == null) return 'call.connecting'.tr;
    switch (_status) {
      case 'RINGING':
        final until = DateTime.tryParse('${s['ringingUntil']}');
        final left = until == null
            ? 0
            : until.difference(DateTime.now()).inSeconds;
        return '${'call.ringing'.tr} ${left < 0 ? 0 : left}s';
      case 'ANSWERED':
        final at = DateTime.tryParse('${s['answeredAt']}');
        return at == null
            ? 'call.connecting'.tr
            : _clock(DateTime.now().difference(at).inSeconds);
      default:
        final seconds = (s['durationSeconds'] as num?)?.toInt() ?? 0;
        final label = 'call.status.$_status'.tr;
        return seconds > 0 ? '$label · ${_clock(seconds)}' : label;
    }
  }

  @override
  void dispose() {
    _poll?.cancel();
    _ticker?.cancel();
    // Closed without hanging up: do not leave the patient ringing.
    final id = _session?['id'];
    if (id != null && _isLive) {
      unawaited(
        _api
            .post('doctor/call/$id/${_status == 'ANSWERED' ? 'end' : 'cancel'}')
            .then<void>((_) {}, onError: (_) {}),
      );
    }
    unawaited(_hangUpMedia());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final remote = _room?.remoteParticipants.values.firstOrNull;
    final theirs = _status == 'ANSWERED' ? _track(remote) : null;
    final mine = _video && !_cameraOff ? _track(_room?.localParticipant) : null;
    final done = _session != null && !_isLive;
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _close();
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
                              widget.patientName,
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 24,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              _caption,
                              style: const TextStyle(
                                color: Colors.white70,
                                fontSize: 18,
                              ),
                            ),
                          ],
                        ),
                      ),
              ),
              if (theirs != null)
                Positioned(
                  left: 16,
                  top: 16,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: Colors.black54,
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 4,
                      ),
                      child: Text(
                        _caption,
                        style: const TextStyle(color: Colors.white),
                      ),
                    ),
                  ),
                ),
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
                child: done
                    ? Row(
                        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                        children: [
                          _Control(
                            icon: Icons.close,
                            label: 'common.back'.tr,
                            onTap: () => Get.back<void>(),
                          ),
                          _Control(
                            icon: _video ? Icons.videocam : Icons.call,
                            label: 'call.again'.tr,
                            color: AppColors.brand,
                            onTap: _start,
                          ),
                        ],
                      )
                    : Row(
                        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                        children: [
                          if (_status == 'ANSWERED')
                            _Control(
                              icon: _muted ? Icons.mic_off : Icons.mic,
                              label: _muted ? 'call.unmute'.tr : 'call.mute'.tr,
                              onTap: _toggleMic,
                            ),
                          if (_status == 'ANSWERED' && _video)
                            _Control(
                              icon: _cameraOff
                                  ? Icons.videocam_off
                                  : Icons.videocam,
                              label: _cameraOff
                                  ? 'call.cameraOn'.tr
                                  : 'call.cameraOff'.tr,
                              onTap: _toggleCamera,
                            ),
                          _Control(
                            icon: Icons.call_end,
                            label: _status == 'RINGING'
                                ? 'call.cancel'.tr
                                : 'call.end'.tr,
                            color: AppColors.danger,
                            onTap: _starting || _busy ? null : _hangUp,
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
