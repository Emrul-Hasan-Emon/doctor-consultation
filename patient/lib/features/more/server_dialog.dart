import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../../core/api/api_client.dart';

/// Where the server is. For development: a phone cannot use localhost.
Future<void> showServerDialog() async {
  final api = Get.find<ApiClient>();
  final controller = TextEditingController(text: api.baseUrl);
  final save = await Get.dialog<bool>(
    AlertDialog(
      title: Text('server.title'.tr),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text('server.hint'.tr),
          const SizedBox(height: 12),
          TextField(
            controller: controller,
            keyboardType: TextInputType.url,
            decoration: const InputDecoration(
              labelText: 'http://10.0.2.2:3001',
            ),
          ),
        ],
      ),
      actions: [
        TextButton(
          onPressed: () => Get.back(result: false),
          child: Text('common.cancel'.tr),
        ),
        FilledButton(
          onPressed: () => Get.back(result: true),
          child: Text('common.save'.tr),
        ),
      ],
    ),
  );
  if (save == true) await api.setBaseUrl(controller.text);
  controller.dispose();
}
