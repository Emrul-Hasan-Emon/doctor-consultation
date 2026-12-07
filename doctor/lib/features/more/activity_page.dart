import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';
import '../../core/widgets/async_body.dart';
import '../appointments/appointment_detail_page.dart';

/// The latest activity on the doctor's appointments, sign-ins and records.
class ActivityPage extends StatelessWidget {
  const ActivityPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('activity.title'.tr)),
      body: AsyncBody<List<Json>>(
        load: () async {
          final data = await Get.find<ApiClient>().get(
            'doctor/activity',
            query: {'limit': 50},
          ) as Json;
          return (data['items'] as List).cast<Json>();
        },
        builder: (context, items, reload) {
          if (items.isEmpty) return EmptyView(text: 'activity.none'.tr);
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [for (final i in items) ActivityEntry(item: i)],
          );
        },
      ),
    );
  }
}
