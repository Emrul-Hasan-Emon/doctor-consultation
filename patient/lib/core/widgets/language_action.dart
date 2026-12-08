import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../i18n/language_controller.dart';

/// The language menu for the top of a screen.
class LanguageAction extends StatelessWidget {
  const LanguageAction({super.key, this.color});

  final Color? color;

  @override
  Widget build(BuildContext context) {
    final controller = Get.find<LanguageController>();
    return Obx(
      () => PopupMenuButton<AppLanguage>(
        tooltip: 'language.title'.tr,
        icon: Icon(Icons.translate, color: color),
        initialValue: controller.language.value,
        onSelected: controller.choose,
        itemBuilder: (_) => [
          for (final l in AppLanguage.values)
            CheckedPopupMenuItem(
              value: l,
              checked: controller.language.value == l,
              child: Text(l.label),
            ),
        ],
      ),
    );
  }
}
