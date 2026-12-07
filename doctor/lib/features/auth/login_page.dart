import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../app/routes.dart';
import '../../core/session/session_controller.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/language_switch.dart';
import '../more/server_dialog.dart';

/// Doctors and their staff sign in here.
class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _form = GlobalKey<FormState>();
  final _identifier = TextEditingController();
  final _password = TextEditingController();
  var _staff = false;
  var _busy = false;
  var _hidden = true;
  String? _error;

  @override
  void dispose() {
    _identifier.dispose();
    _password.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_form.currentState!.validate()) return;
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await Get.find<SessionController>().signIn(
        staff: _staff,
        identifier: _identifier.text,
        password: _password.text,
      );
      Get.offAllNamed<void>(Routes.home);
    } catch (e) {
      if (mounted) setState(() => _error = errorText(e));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Form(
                key: _form,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Icon(
                      Icons.local_hospital,
                      size: 44,
                      color: AppColors.brand,
                    ),
                    const SizedBox(height: 12),
                    Text(
                      'app.name'.tr,
                      textAlign: TextAlign.center,
                      style: Theme.of(context).textTheme.headlineSmall,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'login.subtitle'.tr,
                      textAlign: TextAlign.center,
                      style: const TextStyle(color: AppColors.textMuted),
                    ),
                    const SizedBox(height: 24),
                    SegmentedButton<bool>(
                      segments: [
                        ButtonSegment(
                          value: false,
                          label: Text('login.doctor'.tr),
                        ),
                        ButtonSegment(
                          value: true,
                          label: Text('login.staff'.tr),
                        ),
                      ],
                      selected: {_staff},
                      onSelectionChanged: (v) =>
                          setState(() => _staff = v.single),
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      controller: _identifier,
                      keyboardType: TextInputType.emailAddress,
                      textInputAction: TextInputAction.next,
                      decoration: InputDecoration(
                        labelText: 'login.identifier'.tr,
                      ),
                      validator: (v) => (v ?? '').trim().isEmpty
                          ? 'common.required'.tr
                          : null,
                    ),
                    const SizedBox(height: 12),
                    TextFormField(
                      controller: _password,
                      obscureText: _hidden,
                      onFieldSubmitted: (_) => _submit(),
                      decoration: InputDecoration(
                        labelText: 'login.password'.tr,
                        suffixIcon: IconButton(
                          icon: Icon(
                            _hidden ? Icons.visibility : Icons.visibility_off,
                          ),
                          onPressed: () => setState(() => _hidden = !_hidden),
                        ),
                      ),
                      validator: (v) =>
                          (v ?? '').isEmpty ? 'common.required'.tr : null,
                    ),
                    if (_error != null) ...[
                      const SizedBox(height: 12),
                      Text(
                        _error!,
                        style: const TextStyle(color: AppColors.danger),
                      ),
                    ],
                    const SizedBox(height: 20),
                    FilledButton(
                      onPressed: _busy ? null : _submit,
                      child: _busy
                          ? const SizedBox(
                              height: 18,
                              width: 18,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : Text('login.submit'.tr),
                    ),
                    const SizedBox(height: 24),
                    const Center(child: LanguageSwitch()),
                    const SizedBox(height: 8),
                    TextButton(
                      onPressed: _serverDialog,
                      child: Text('server.title'.tr),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _serverDialog() => showServerDialog();
}
