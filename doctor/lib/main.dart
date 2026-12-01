import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'app/doctor_app.dart';
import 'core/i18n/language_controller.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  Get.put(
    LanguageController(await SharedPreferences.getInstance()),
    permanent: true,
  );
  runApp(const DoctorApp());
}
