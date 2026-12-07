import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'app/patient_app.dart';
import 'app/routes.dart';
import 'core/api/api_client.dart';
import 'core/i18n/language_controller.dart';
import 'core/session/session_controller.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final prefs = await SharedPreferences.getInstance();
  Get.put(LanguageController(prefs), permanent: true);
  final api = Get.put(ApiClient(prefs), permanent: true);
  final session = Get.put(SessionController(api), permanent: true);
  // A refresh that fails ends the session: back to the sign in screen.
  api.onSignedOut = () async {
    await session.clear();
    await Get.offAllNamed<void>(Routes.login);
  };
  await session.restore();
  runApp(const PatientApp());
}
