import 'package:get/get.dart';

import 'bn_bd.dart';
import 'en_us.dart';

/// The app's words. Write `'some.key'.tr` in a widget, never the words.
/// Every key must be in both languages; a test checks it.
class AppTranslations extends Translations {
  @override
  Map<String, Map<String, String>> get keys => {'en_US': enUs, 'bn_BD': bnBd};
}
