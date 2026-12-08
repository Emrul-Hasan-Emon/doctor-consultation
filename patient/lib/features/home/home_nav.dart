import 'package:get/get.dart';

/// Which bottom tab is showing, so any screen can switch it.
class HomeNav extends GetxController {
  static const home = 0;
  static const doctors = 1;
  static const appointments = 2;
  static const more = 3;

  final tab = home.obs;
}
