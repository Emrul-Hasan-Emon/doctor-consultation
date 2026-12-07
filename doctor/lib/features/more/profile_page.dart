import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_parts.dart';

/// The doctor's own details, read only. Editing stays on the web portal.
class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('more.profile'.tr)),
      body: AsyncBody<Json>(
        load: () async =>
            await Get.find<ApiClient>().get('doctor/doctor/profile') as Json,
        builder: (context, p, reload) {
          String names(String key) => ((p[key] as List?) ?? const [])
              .map((e) => '${(e as Json)['name']}')
              .join(', ');
          return ListView(
            children: [
              SectionCard(
                title: 'more.profile'.tr,
                children: [
                  InfoRow(
                    'patient.name'.tr,
                    pick(
                      p['name'] as String?,
                      p['nameBN'] as String?,
                      isBangla,
                    ),
                  ),
                  InfoRow('patient.mobile'.tr, '${p['mobile'] ?? ''}'),
                  InfoRow('profile.email'.tr, '${p['email'] ?? ''}'),
                  InfoRow('profile.bmdc'.tr, '${p['bmdcCode'] ?? ''}'),
                  InfoRow('profile.specialities'.tr, names('specialities')),
                  InfoRow('profile.degrees'.tr, names('degrees')),
                  InfoRow('profile.workingAt'.tr, '${p['workingAt'] ?? ''}'),
                  InfoRow(
                    'profile.experience'.tr,
                    p['experience'] == null ? '' : '${p['experience']}',
                  ),
                  InfoRow(
                    'profile.duration'.tr,
                    '${p['consultationDurationMinutes']} min',
                  ),
                ],
              ),
            ],
          );
        },
      ),
    );
  }
}
