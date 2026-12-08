import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:get/get.dart';

import '../core/i18n/app_translations.dart';
import '../core/i18n/language_controller.dart';
import '../core/session/session_controller.dart';
import '../core/theme/app_theme.dart';
import 'routes.dart';

class PatientApp extends StatelessWidget {
  const PatientApp({super.key});

  String get _first {
    final session = Get.find<SessionController>();
    if (!session.signedIn) return Routes.welcome;
    return session.profileIncomplete ? Routes.completeProfile : Routes.home;
  }

  @override
  Widget build(BuildContext context) {
    return GetMaterialApp(
      onGenerateTitle: (_) => 'app.name'.tr,
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      translations: AppTranslations(),
      locale: Get.find<LanguageController>().locale,
      fallbackLocale: AppLanguage.english.locale,
      supportedLocales: [for (final l in AppLanguage.values) l.locale],
      // So that date pickers, menus and the like follow the language too.
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      initialRoute: _first,
      getPages: Routes.pages,
    );
  }
}
