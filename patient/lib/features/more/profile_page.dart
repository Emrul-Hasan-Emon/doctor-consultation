import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/format/format.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_parts.dart';

/// The patient's own details, read only. The clinic keeps them up to date.
class ProfilePage extends StatelessWidget {
  const ProfilePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('more.profile'.tr)),
      body: AsyncBody<Json>(
        load: () async =>
            await Get.find<ApiClient>().get('patient/patient/profile') as Json,
        builder: (context, p, reload) => ListView(
          children: [
            SectionCard(
              title: 'more.profile'.tr,
              children: [
                InfoRow(
                  'profile.name'.tr,
                  pick(p['name'] as String?, p['nameBN'] as String?, isBangla),
                ),
                InfoRow('profile.mobile'.tr, '${p['mobile'] ?? ''}'),
                InfoRow('profile.division'.tr, '${p['division'] ?? ''}'),
                InfoRow('profile.district'.tr, '${p['district'] ?? ''}'),
                InfoRow(
                  'profile.address'.tr,
                  pick(
                    p['address'] as String?,
                    p['addressBN'] as String?,
                    isBangla,
                  ),
                ),
                const SizedBox(height: 8),
                Text('profile.hint'.tr, style: const TextStyle(fontSize: 12)),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
