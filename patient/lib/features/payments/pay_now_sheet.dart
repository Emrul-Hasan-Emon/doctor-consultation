import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import 'payment_parts.dart';

/// PAY NOW. Always reloads the page after: even a failed or abandoned attempt
/// leaves a line in the payment history.
Future<void> showPayNowSheet({
  required int appointmentId,
  required num amount,
}) async {
  await Get.bottomSheet<bool>(
    _PayNowSheet(appointmentId: appointmentId, amount: amount),
    isScrollControlled: true,
    backgroundColor: Colors.white,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(18)),
    ),
  );
}

class _PayNowSheet extends StatefulWidget {
  const _PayNowSheet({required this.appointmentId, required this.amount});

  final int appointmentId;
  final num amount;

  @override
  State<_PayNowSheet> createState() => _PayNowSheetState();
}

class _PayNowSheetState extends State<_PayNowSheet> {
  final _api = Get.find<ApiClient>();
  final _form = GlobalKey<FormState>();
  final _values = <String, TextEditingController>{};
  List<Json>? _gateways;
  Object? _loadError;
  int? _gatewayId;
  var _method = 'MFS';
  var _busy = false;
  Json? _started;

  @override
  void initState() {
    super.initState();
    _loadGateways();
  }

  @override
  void dispose() {
    for (final c in _values.values) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _loadGateways() async {
    try {
      final data = await _api.get('patient/payment/gateways');
      if (!mounted) return;
      setState(() => _gateways = (data as List).cast<Json>());
    } catch (e) {
      if (mounted) setState(() => _loadError = e);
    }
  }

  TextEditingController _controller(String key) =>
      _values.putIfAbsent('$_method.$key', TextEditingController.new);

  Future<void> _start() async {
    if (_gatewayId == null) {
      showError('pay.chooseGateway'.tr);
      return;
    }
    if (!(_form.currentState?.validate() ?? false)) return;
    setState(() => _busy = true);
    try {
      final payer = <String, String>{};
      for (final f in payerFields[_method]!) {
        final text = _controller(f.$1).text.trim();
        if (text.isNotEmpty) payer[f.$1] = text;
      }
      final result = await _api.post(
        'patient/payment/appointment/${widget.appointmentId}/pay',
        body: {'gatewayId': _gatewayId, 'method': _method, 'payerInfo': payer},
      );
      if (mounted) setState(() => _started = result as Json);
    } catch (e) {
      showError(e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _finish(String outcome) async {
    setState(() => _busy = true);
    try {
      await _api.post(
        'patient/payment/appointment/${widget.appointmentId}/sandbox-complete',
        body: {'reference': _started!['reference'], 'outcome': outcome},
      );
      if (outcome == 'SUCCESS') {
        showDone('pay.received'.tr);
      } else {
        showError('pay.failedRetry'.tr);
      }
      Get.back(result: true);
    } catch (e) {
      showError(e);
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final inset = MediaQuery.of(context).viewInsets.bottom;
    return SafeArea(
      child: SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(16, 16, 16, 16 + inset),
        child: _started == null ? _chooser(context) : _sandbox(context),
      ),
    );
  }

  Widget _sandbox(BuildContext context) {
    final gateway = (_started!['gateway'] as Json)['name'];
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('pay.now'.tr, style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: const Color(0xFFF5F3FF),
            borderRadius: BorderRadius.circular(10),
          ),
          child: Text(
            'pay.sandboxNote'.trParams({
              'gateway': '$gateway',
              'amount': fmtMoney(_started!['amount'] as num?),
            }),
          ),
        ),
        const SizedBox(height: 16),
        FilledButton(
          style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(46)),
          onPressed: _busy ? null : () => _finish('SUCCESS'),
          child: Text('pay.simulateOk'.tr),
        ),
        const SizedBox(height: 8),
        OutlinedButton(
          style: OutlinedButton.styleFrom(
            minimumSize: const Size.fromHeight(46),
          ),
          onPressed: _busy ? null : () => _finish('FAILED'),
          child: Text('pay.simulateFail'.tr),
        ),
      ],
    );
  }

  Widget _chooser(BuildContext context) {
    final gateways = _gateways;
    return Form(
      key: _form,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('pay.now'.tr, style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 4),
          Text(
            'pay.intro'.trParams({'amount': fmtMoney(widget.amount)}),
            style: const TextStyle(color: AppColors.textMuted),
          ),
          const SizedBox(height: 12),
          if (_loadError != null)
            Text('$_loadError', style: const TextStyle(color: AppColors.danger))
          else if (gateways == null)
            const Center(child: CircularProgressIndicator())
          else if (gateways.isEmpty)
            Text('pay.noGateway'.tr)
          else ...[
            RadioGroup<int>(
              groupValue: _gatewayId,
              onChanged: (v) => setState(() => _gatewayId = v),
              child: Column(
                children: [
                  for (final g in gateways)
                    RadioListTile<int>(
                      contentPadding: EdgeInsets.zero,
                      value: g['id'] as int,
                      secondary: GatewayIcon(g),
                      title: Text('${g['name']}'),
                      subtitle: g['description'] == null
                          ? null
                          : Text(
                              '${g['description']}',
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 8),
            DropdownButtonFormField<String>(
              initialValue: _method,
              decoration: InputDecoration(labelText: 'pay.payWith'.tr),
              items: [
                for (final m in payerFields.keys)
                  DropdownMenuItem(value: m, child: Text('pay.method.$m'.tr)),
              ],
              onChanged: (v) => setState(() => _method = v ?? 'MFS'),
            ),
            for (final f in payerFields[_method]!)
              Padding(
                padding: const EdgeInsets.only(top: 10),
                child: TextFormField(
                  key: ValueKey('$_method.${f.$1}'),
                  controller: _controller(f.$1),
                  keyboardType: f.$4 ? TextInputType.number : null,
                  decoration: InputDecoration(
                    labelText: f.$3 ? '${f.$2.tr} *' : f.$2.tr,
                  ),
                  validator: (v) => f.$3 && (v == null || v.trim().isEmpty)
                      ? 'common.required'.tr
                      : null,
                ),
              ),
            const SizedBox(height: 16),
            FilledButton(
              style: FilledButton.styleFrom(
                minimumSize: const Size.fromHeight(46),
              ),
              onPressed: _busy ? null : _start,
              child: _busy
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : Text(
                      'pay.payAmount'.trParams({
                        'amount': fmtMoney(widget.amount),
                      }),
                    ),
            ),
          ],
        ],
      ),
    );
  }
}
