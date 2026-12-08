import 'package:get/get.dart';

import '../features/auth/login_page.dart';
import '../features/profile/complete_profile_page.dart';
import '../features/welcome/welcome_page.dart';
import '../features/home/home_page.dart';

/// Every screen the app can navigate to by name.
abstract final class Routes {
  static const home = '/';
  static const login = '/login';
  static const welcome = '/welcome';
  static const completeProfile = '/complete-profile';

  static final pages = <GetPage<void>>[
    GetPage(name: home, page: () => const HomePage()),
    GetPage(name: login, page: () => const LoginPage()),
    GetPage(name: welcome, page: () => const WelcomePage()),
    GetPage(name: completeProfile, page: () => const CompleteProfilePage()),
  ];
}
