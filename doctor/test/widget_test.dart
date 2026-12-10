import 'dart:convert';

import 'package:doctor_app/app/doctor_app.dart';
import 'package:doctor_app/app/routes.dart';
import 'package:doctor_app/core/api/api_client.dart';
import 'package:doctor_app/core/i18n/bn_bd.dart';
import 'package:doctor_app/core/i18n/en_us.dart';
import 'package:doctor_app/core/i18n/language_controller.dart';
import 'package:doctor_app/core/session/session_controller.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:get/get.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// The requests the pretend server saw, as "METHOD path".
final seen = <String>[];

const user = {'type': 'DOCTOR', 'name': 'Dr Test'};
const tokens = {'accessToken': 'a', 'refreshToken': 'r', 'user': user};

Future<RawResponse> server(
  String method,
  Uri uri,
  Map<String, String> headers,
  Object? body,
) async {
  final path = uri.path.replaceFirst('/api/', '');
  seen.add('$method $path');
  RawResponse ok(Object data) => RawResponse(200, jsonEncode(data));
  switch (path) {
    case 'auth/doctor/login':
      final sent = jsonDecode(body! as String) as Map;
      return sent['password'] == 'right-password'
          ? ok(tokens)
          : RawResponse(
              401,
              jsonEncode({'message': 'Wrong mobile number or password'}),
            );
    case 'auth/doctor/session':
      return ok(user);
    case 'auth/doctor/logout':
      return ok({});
    case 'doctor/appointment/summary':
      return ok({
        'today': {
          'confirmed': 3,
          'inProgress': 0,
          'onHold': 0,
          'completed': 2,
          'pending': 1,
        },
        'patients': 10,
        'chambers': 2,
        'next7Days': 5,
        'appointments': [],
        'upcoming': [],
      });
    case 'doctor/appointment':
    case 'doctor/patient':
      return ok({
        'items': [],
        'meta': {'page': 1, 'limit': 20, 'total': 0, 'totalPages': 1},
      });
    default:
      return ok({});
  }
}

Future<void> start(
  WidgetTester tester, {
  Map<String, Object> saved = const {},
  bool signedIn = true,
}) async {
  Get.reset();
  seen.clear();
  SharedPreferences.setMockInitialValues({
    if (signedIn) ...{
      'refreshToken': 'r',
      'accessToken': 'a',
      'role': 'doctor',
    },
    ...saved,
  });
  final prefs = await SharedPreferences.getInstance();
  Get.put(LanguageController(prefs));
  final api = Get.put(ApiClient(prefs, transport: server));
  final session = Get.put(SessionController(api));
  api.onSignedOut = () => Get.offAllNamed<void>(Routes.login);
  await session.restore();
  await tester.pumpWidget(const DoctorApp());
  await tester.pumpAndSettle();
}

Finder inBar(String label) =>
    find.descendant(of: find.byType(NavigationBar), matching: find.text(label));

void main() {
  test('both languages have the same words, none empty', () {
    expect(bnBd.keys.toSet(), enUs.keys.toSet());
    for (final words in [...enUs.values, ...bnBd.values]) {
      expect(words.trim(), isNotEmpty);
    }
  });

  testWidgets('without a session the sign in screen opens', (tester) async {
    await start(tester, signedIn: false);
    expect(find.text('Sign in'), findsWidgets);
    expect(find.byType(NavigationBar), findsNothing);
  });

  testWidgets('a wrong password shows the server message', (tester) async {
    await start(tester, signedIn: false);
    await tester.enterText(find.byType(TextField).at(0), '01711111111');
    await tester.enterText(find.byType(TextField).at(1), 'wrong-password');
    await tester.tap(find.byType(FilledButton));
    await tester.pumpAndSettle();
    expect(find.text('Wrong mobile number or password'), findsOneWidget);
    expect(find.byType(NavigationBar), findsNothing);
  });

  testWidgets('signing in opens the dashboard and keeps the tokens', (
    tester,
  ) async {
    await start(tester, signedIn: false);
    await tester.enterText(find.byType(TextField).at(0), '01711111111');
    await tester.enterText(find.byType(TextField).at(1), 'right-password');
    await tester.tap(find.byType(FilledButton));
    await tester.pumpAndSettle();
    expect(inBar('Dashboard'), findsOneWidget);
    expect(seen, contains('GET doctor/appointment/summary'));
    expect(
      (await SharedPreferences.getInstance()).getString('refreshToken'),
      'r',
    );
  });

  testWidgets('a saved session opens the app with the four tabs', (
    tester,
  ) async {
    await start(tester);
    for (final label in ['Dashboard', 'Appointments', 'Patients', 'More']) {
      expect(inBar(label), findsOneWidget);
    }
    expect(find.text('3'), findsOneWidget);
  });

  testWidgets('switches to Bangla at once and remembers it', (tester) async {
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(
      find.text('বাংলা'),
      200,
      scrollable: find.byType(Scrollable).last,
    );
    await tester.tap(find.text('বাংলা'));
    await tester.pumpAndSettle();

    expect(inBar('রোগী'), findsOneWidget);
    expect(find.text('প্রোফাইল'), findsOneWidget);
    expect(find.text('Profile'), findsNothing);
    final context = tester.element(find.byType(NavigationBar));
    expect(MaterialLocalizations.of(context).okButtonLabel, isNot('OK'));
    expect(
      (await SharedPreferences.getInstance()).getString('language'),
      'bangla',
    );
    expect(tester.takeException(), isNull);
  });

  testWidgets('opens in the remembered language', (tester) async {
    await start(tester, saved: {'language': 'bangla'});
    expect(inBar('ড্যাশবোর্ড'), findsOneWidget);
  });

  testWidgets('a nonsense saved language falls back to English', (
    tester,
  ) async {
    await start(tester, saved: {'language': 'klingon'});
    expect(inBar('Dashboard'), findsOneWidget);
  });

  testWidgets('signing out returns to the sign in screen', (tester) async {
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.text('Sign out'), 200);
    await tester.tap(find.text('Sign out'));
    await tester.pumpAndSettle();
    await tester.tap(find.widgetWithText(FilledButton, 'Sign out'));
    await tester.pumpAndSettle();
    expect(find.byType(NavigationBar), findsNothing);
    expect(seen, contains('POST auth/doctor/logout'));
    expect(
      (await SharedPreferences.getInstance()).getString('refreshToken'),
      isNull,
    );
  });

  testWidgets('fits a small phone with large text in Bangla', (tester) async {
    tester.view.physicalSize = const Size(320, 568);
    tester.view.devicePixelRatio = 1;
    tester.platformDispatcher.textScaleFactorTestValue = 1.5;
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);

    await start(tester, saved: {'language': 'bangla'});
    expect(tester.takeException(), isNull);
    await tester.tap(inBar('আরও'));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });
}
