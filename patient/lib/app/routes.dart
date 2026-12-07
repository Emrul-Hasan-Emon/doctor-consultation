import 'package:get/get.dart';

import '../features/auth/login_page.dart';
import '../features/doctors/doctors_page.dart';
import '../features/home/home_page.dart';

/// Every screen the app can navigate to by name.
abstract final class Routes {
  static const home = '/';
  static const login = '/login';
  static const doctors = '/doctors';

  static final pages = <GetPage<void>>[
    GetPage(name: home, page: () => const HomePage()),
    GetPage(name: login, page: () => const LoginPage()),
    GetPage(name: doctors, page: () => const DoctorsPage()),
  ];
}
