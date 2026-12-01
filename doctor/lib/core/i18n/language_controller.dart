import 'package:flutter/widgets.dart';
import 'package:get/get.dart';
import 'package:shared_preferences/shared_preferences.dart';

enum AppLanguage {
  english(Locale('en', 'US'), 'English'),
  bangla(Locale('bn', 'BD'), 'বাংলা');

  const AppLanguage(this.locale, this.label);

  final Locale locale;

  /// The language's own name, so it can be found whatever is chosen now.
  final String label;
}

/// The chosen language, remembered on the phone.
class LanguageController extends GetxController {
  LanguageController(this._preferences)
    : language =
          (AppLanguage.values.asNameMap()[_preferences.getString(_key)] ??
                  AppLanguage.english)
              .obs;

  static const _key = 'language';

  final SharedPreferences _preferences;
  final Rx<AppLanguage> language;

  Locale get locale => language.value.locale;

  Future<void> choose(AppLanguage next) async {
    language.value = next;
    await _preferences.setString(_key, next.name);
    Get.locale = next.locale;
    Get.appUpdate();
    _redrawAll();
  }

  /// Redraws every widget so that it reads the new words. Unlike
  /// Get.updateLocale this does not reassemble the app: touches keep working
  /// and each screen keeps its state.
  void _redrawAll() {
    void mark(Element element) {
      element.markNeedsBuild();
      element.visitChildren(mark);
    }

    WidgetsBinding.instance.rootElement?.visitChildren(mark);
  }
}
