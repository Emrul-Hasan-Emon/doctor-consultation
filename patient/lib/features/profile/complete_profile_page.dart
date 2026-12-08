import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../app/routes.dart';
import '../../core/api/api_client.dart';
import '../../core/widgets/async_body.dart';
import '../../core/widgets/language_action.dart';
import 'profile_form.dart';

/// Shown once, after a new patient's first sign in: who are you?
class CompleteProfilePage extends StatelessWidget {
  const CompleteProfilePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('profile.completeTitle'.tr),
        automaticallyImplyLeading: false,
        actions: const [LanguageAction()],
      ),
      body: AsyncBody<Json>(
        load: () async =>
            await Get.find<ApiClient>().get('patient/patient/profile') as Json,
        builder: (context, profile, reload) => Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
              child: Text('profile.completeHint'.tr),
            ),
            Expanded(
              child: ProfileForm(
                profile: profile,
                onSaved: (_) => Get.offAllNamed<void>(Routes.home),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
