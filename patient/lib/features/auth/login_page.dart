import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../app/routes.dart';
import '../../core/api/api_client.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/language_action.dart';
import '../more/server_dialog.dart';

/// Patients sign in with their mobile number and a code sent to it.
class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _mobile = TextEditingController();
  final _code = TextEditingController();
  var _sent = false;
  var _busy = false;
  String? _error;

  SessionController get _session => Get.find<SessionController>();

  @override
  void dispose() {
    _mobile.dispose();
    _code.dispose();
    super.dispose();
  }

  Future<void> _run(Future<void> Function() job) async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await job();
    } catch (e) {
      if (mounted) setState(() => _error = errorText(e));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _ask() => _run(() async {
    if (_mobile.text.trim().isEmpty) {
      throw ApiException(400, ['common.required'.tr]);
    }
    await _session.requestCode(_mobile.text);
    if (mounted) setState(() => _sent = true);
  });

  Future<void> _verify() => _run(() async {
    await _session.verify(_mobile.text, _code.text);
    // A new patient first says who they are; everyone else goes in.
    Get.offAllNamed<void>(
      _session.profileIncomplete ? Routes.completeProfile : Routes.home,
    );
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(actions: const [LanguageAction()]),
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 400),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const CircleAvatar(
                    radius: 36,
                    backgroundColor: AppColors.brandTint,
                    child: Icon(
                      Icons.phone_android,
                      size: 36,
                      color: AppColors.brand,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    _sent ? 'login.codeTitle'.tr : 'login.title'.tr,
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.headlineSmall,
                  ),
                  const SizedBox(height: 6),
                  Text(
                    _sent
                        ? 'login.sent'.trParams({'mobile': _mobile.text})
                        : 'login.subtitle'.tr,
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: AppColors.textMuted),
                  ),
                  const SizedBox(height: 24),
                  TextField(
                    controller: _mobile,
                    enabled: !_sent,
                    keyboardType: TextInputType.phone,
                    decoration: InputDecoration(
                      labelText: 'login.mobile'.tr,
                      hintText: '01XXXXXXXXX',
                    ),
                  ),
                  if (_sent) ...[
                    const SizedBox(height: 12),
                    TextField(
                      controller: _code,
                      keyboardType: TextInputType.number,
                      maxLength: 6,
                      decoration: InputDecoration(labelText: 'login.code'.tr),
                    ),
                  ],
                  if (_error != null) ...[
                    const SizedBox(height: 8),
                    Text(
                      _error!,
                      style: const TextStyle(color: AppColors.danger),
                    ),
                  ],
                  const SizedBox(height: 16),
                  FilledButton(
                    onPressed: _busy ? null : (_sent ? _verify : _ask),
                    child: _busy
                        ? const SizedBox(
                            height: 18,
                            width: 18,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          )
                        : Text(_sent ? 'login.submit'.tr : 'login.send'.tr),
                  ),
                  if (_sent)
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        TextButton(
                          onPressed: _busy
                              ? null
                              : () => setState(() {
                                  _sent = false;
                                  _code.clear();
                                  _error = null;
                                }),
                          child: Text('login.change'.tr),
                        ),
                        TextButton(
                          onPressed: _busy ? null : _ask,
                          child: Text('login.again'.tr),
                        ),
                      ],
                    ),
                  const SizedBox(height: 24),
                  TextButton(
                    onPressed: showServerDialog,
                    child: Text('server.title'.tr),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
