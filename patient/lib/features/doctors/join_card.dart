import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_parts.dart';

/// Where a patient types the six characters a doctor gave them.
class JoinCard extends StatefulWidget {
  const JoinCard({super.key, required this.onSent});

  /// Called after the request went through, to show it in the list.
  final Future<void> Function() onSent;

  @override
  State<JoinCard> createState() => _JoinCardState();
}

class _JoinCardState extends State<JoinCard> {
  final _key = TextEditingController();
  var _busy = false;

  @override
  void dispose() {
    _key.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    final key = _key.text.trim();
    if (key.isEmpty) return;
    setState(() => _busy = true);
    try {
      await Get.find<SessionController>().api.post(
        'patient/patient/join',
        body: {'key': key},
      );
      _key.clear();
      showDone('join.sent'.tr);
      await widget.onSent();
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'join.title'.tr,
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 4),
            Text(
              'join.hint'.tr,
              style: const TextStyle(color: AppColors.textMuted),
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _key,
                    maxLength: 12,
                    textCapitalization: TextCapitalization.characters,
                    onSubmitted: (_) => _send(),
                    decoration: InputDecoration(
                      labelText: 'join.key'.tr,
                      counterText: '',
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                FilledButton(
                  // The theme's buttons are full width, which a row cannot give.
                  style: FilledButton.styleFrom(
                    minimumSize: const Size(88, 48),
                  ),
                  onPressed: _busy ? null : _send,
                  child: Text('join.send'.tr),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

/// A request that is waiting for the doctor, or was refused.
class RequestTile extends StatelessWidget {
  const RequestTile({super.key, required this.request});

  final Json request;

  @override
  Widget build(BuildContext context) {
    final doctor = request['doctor'] as Json;
    final refused = request['approval'] == 'REJECTED';
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: ListTile(
        leading: Icon(
          refused ? Icons.block : Icons.hourglass_top,
          color: refused ? AppColors.danger : AppColors.brand,
        ),
        title: Text(
          pick(
            doctor['name'] as String?,
            doctor['nameBN'] as String?,
            isBangla,
          ),
        ),
        subtitle: Text(refused ? 'join.refused'.tr : 'join.waiting'.tr),
      ),
    );
  }
}
