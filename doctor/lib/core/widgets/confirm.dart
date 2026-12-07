import 'package:flutter/material.dart';
import 'package:get/get.dart';

Future<bool> confirmDialog(String title, String message, String action) async {
  final ok = await Get.dialog<bool>(
    AlertDialog(
      title: Text(title),
      content: Text(message),
      actions: [
        TextButton(
          onPressed: () => Get.back(result: false),
          child: Text('common.cancel'.tr),
        ),
        FilledButton(
          onPressed: () => Get.back(result: true),
          child: Text(action),
        ),
      ],
    ),
  );
  return ok ?? false;
}

/// Asks for an optional reason.
Future<String?> askReason(String title, String action) async {
  final controller = TextEditingController();
  final result = await Get.dialog<bool>(
    AlertDialog(
      title: Text(title),
      content: TextField(
        controller: controller,
        maxLength: 255,
        decoration: InputDecoration(labelText: 'common.reason'.tr),
      ),
      actions: [
        TextButton(
          onPressed: () => Get.back(result: false),
          child: Text('common.back'.tr),
        ),
        FilledButton(
          onPressed: () => Get.back(result: true),
          child: Text(action),
        ),
      ],
    ),
  );
  final text = controller.text.trim();
  controller.dispose();
  return result == true ? text : null;
}
