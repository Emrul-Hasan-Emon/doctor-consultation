import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/widgets/async_body.dart';
import 'profile_form.dart';

/// My details: change them, add a photo.
class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('more.profile'.tr)),
      body: AsyncBody<Json>(
        load: () async =>
            await Get.find<ApiClient>().get('patient/patient/profile') as Json,
        builder: (context, profile, reload) =>
            ProfileForm(profile: profile, onSaved: (_) {}),
      ),
    );
  }
}
