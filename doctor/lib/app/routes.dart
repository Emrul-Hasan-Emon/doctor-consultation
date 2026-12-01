import 'package:get/get.dart';

import '../features/home/home_page.dart';

/// Every screen the app can navigate to by name.
abstract final class Routes {
  static const home = '/';

  static final pages = <GetPage<void>>[
    GetPage(name: home, page: () => const HomePage()),
  ];
}
