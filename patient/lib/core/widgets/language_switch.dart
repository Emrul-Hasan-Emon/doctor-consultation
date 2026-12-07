import 'package:flutter/material.dart';
import 'package:get/get.dart';

import '../i18n/language_controller.dart';

class LanguageSwitch extends StatelessWidget {
  const LanguageSwitch({super.key});

  @override
  Widget build(BuildContext context) {
    final controller = Get.find<LanguageController>();
    return Obx(
      () => SegmentedButton<AppLanguage>(
        segments: [
          for (final language in AppLanguage.values)
            ButtonSegment(value: language, label: Text(language.label)),
        ],
        selected: {controller.language.value},
        onSelectionChanged: (chosen) => controller.choose(chosen.single),
      ),
    );
  }
}
