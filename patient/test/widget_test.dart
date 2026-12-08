import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:get/get.dart';
import 'package:patient_app/app/patient_app.dart';
import 'package:patient_app/app/routes.dart';
import 'package:patient_app/core/api/api_client.dart';
import 'package:patient_app/core/i18n/bn_bd.dart';
import 'package:patient_app/core/i18n/en_us.dart';
import 'package:patient_app/core/i18n/language_controller.dart';
import 'package:patient_app/core/session/session_controller.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// The requests the pretend server saw, as "METHOD path".
final seen = <String>[];

/// What the patient asked for with a key, as the server holds it.
var requests = <Map<String, dynamic>>[];

/// Calls the pretend server says are ringing for the patient.
var ringing = <Map<String, dynamic>>[];

Map<String, dynamic> user({int? doctorId}) => {
  'type': 'PATIENT',
  'name': 'Karim Hossain',
  'mobile': '01811000003',
  'doctorId': doctorId,
};

const doctor = {
  'id': 7,
  'name': 'Dr Test',
  'nameBN': null,
  'specialities': [
    {'id': 1, 'name': 'Cardiology'},
  ],
  'degrees': [
    {'id': 1, 'name': 'MBBS'},
  ],
};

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
    case 'auth/patient/otp/request':
      return ok({'sent': true, 'expiresInSeconds': 300});
    case 'auth/patient/otp/verify':
      final sent = jsonDecode(body! as String) as Map;
      return sent['code'] == '123456'
          ? ok({
              'accessToken': 'a',
              'refreshToken': 'r',
              'user': user(doctorId: null),
            })
          : RawResponse(
              401,
              jsonEncode({'message': 'Invalid or expired code'}),
            );
    case 'auth/patient/session':
      return ok(user(doctorId: 7));
    case 'auth/patient/logout':
      return ok({});
    case 'patient/doctor':
      return ok([doctor]);
    case 'patient/doctor/current':
      return ok(doctor);
    case 'patient/patient/requests':
      return ok(requests);
    case 'patient/patient/join':
      // The real server ignores case, so the pretend one does too.
      final key = ((jsonDecode(body! as String) as Map)['key'] as String)
          .toUpperCase();
      if (key != 'K7M2PQ') {
        return RawResponse(
          404,
          jsonEncode({'message': 'No doctor has this key'}),
        );
      }
      requests = [
        {
          'id': 3,
          'approval': 'PENDING',
          'doctor': {'id': 8, 'name': 'Dr Key', 'nameBN': null},
        },
      ];
      return ok(requests.single);
    case 'patient/call/incoming':
      return ok(ringing);
    case 'patient/call/9/reject':
      ringing = [];
      return ok({'id': 9, 'status': 'REJECTED'});
    case 'patient/appointment/feed':
      return ok({'items': [], 'nextCursor': null});
    case 'patient/doctor/browse':
      return ok({
        'items': [
          {...doctor, 'canBook': true, 'profilePicUrl': null},
        ],
        'nextCursor': null,
      });
    case 'patient/speciality/mine':
      return ok(doctor['specialities']!);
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
  requests = [];
  ringing = [];
  SharedPreferences.setMockInitialValues({
    if (signedIn) ...{
      'refreshToken': 'r',
      'accessToken': 'a',
      'role': 'patient',
    },
    ...saved,
  });
  final prefs = await SharedPreferences.getInstance();
  Get.put(LanguageController(prefs));
  final api = Get.put(ApiClient(prefs, transport: server));
  final session = Get.put(SessionController(api));
  api.onSignedOut = () => Get.offAllNamed<void>(Routes.login);
  await session.restore();
  await tester.pumpWidget(const PatientApp());
  await tester.pumpAndSettle();
}

Finder inBar(String label) =>
    find.descendant(of: find.byType(NavigationBar), matching: find.text(label));

/// The welcome slides, then the sign in screen.
Future<void> pastWelcome(WidgetTester tester) async {
  await tester.tap(find.text('Next'));
  await tester.pumpAndSettle();
  await tester.tap(find.text('Next'));
  await tester.pumpAndSettle();
  await tester.tap(find.text('Get started'));
  await tester.pumpAndSettle();
}

Future<void> signInWithCode(WidgetTester tester, String code) async {
  await pastWelcome(tester);
  await tester.enterText(find.byType(TextField).first, '01811000003');
  await tester.tap(find.byType(FilledButton));
  await tester.pumpAndSettle();
  await tester.enterText(find.byType(TextField).last, code);
  await tester.tap(find.byType(FilledButton));
  await tester.pumpAndSettle();
}

/// Lets the toasts queue run out so none is on screen when the test ends.
Future<void> toastsGo(WidgetTester tester) async {
  for (var i = 0; i < 4; i++) {
    await tester.pump(const Duration(seconds: 3));
  }
  await tester.pumpAndSettle();
}

void main() {
  test('both languages have the same words, none empty', () {
    expect(bnBd.keys.toSet(), enUs.keys.toSet());
    for (final words in [...enUs.values, ...bnBd.values]) {
      expect(words.trim(), isNotEmpty);
    }
  });

  testWidgets('without a session the welcome screen opens, then sign in', (
    tester,
  ) async {
    await start(tester, signedIn: false);
    expect(find.text('Next'), findsOneWidget);
    expect(find.byType(NavigationBar), findsNothing);
    await pastWelcome(tester);
    expect(find.text('Send code'), findsOneWidget);
  });

  testWidgets('a code is asked for, then a wrong one is refused', (
    tester,
  ) async {
    await start(tester, signedIn: false);
    await signInWithCode(tester, '000000');
    expect(seen, contains('POST auth/patient/otp/request'));
    expect(find.text('Invalid or expired code'), findsOneWidget);
    expect(find.byType(NavigationBar), findsNothing);
  });

  testWidgets('the right code signs in and lands on home', (tester) async {
    await start(tester, signedIn: false);
    await signInWithCode(tester, '123456');
    expect(inBar('Home'), findsOneWidget);
    expect(seen, contains('POST auth/patient/otp/verify'));
    final prefs = await SharedPreferences.getInstance();
    expect(prefs.getString('refreshToken'), 'r');
  });

  testWidgets('a key on the landing page asks to join a doctor', (
    tester,
  ) async {
    await start(tester);
    await tester.enterText(find.byType(TextField).first, 'ZZZZZZ');
    await tester.tap(find.text('Send'));
    await tester.pumpAndSettle();
    expect(find.text('No doctor has this key'), findsOneWidget);
    await toastsGo(tester);
    await tester.enterText(find.byType(TextField).first, 'k7m2pq');
    await tester.tap(find.text('Send'));
    await tester.pumpAndSettle();
    expect(seen, contains('POST patient/patient/join'));
    expect(find.text('Dr Key'), findsOneWidget);
    expect(find.text('Waiting for the doctor to accept'), findsOneWidget);
    await toastsGo(tester);
  });

  testWidgets('a saved session opens home with four tabs', (tester) async {
    await start(tester);
    for (final label in ['Home', 'Doctors', 'Appointments', 'More']) {
      expect(inBar(label), findsOneWidget);
    }
    expect(find.text('Nothing booked yet'), findsOneWidget);
  });

  testWidgets('the Doctors tab lists the doctors of the patient', (
    tester,
  ) async {
    await start(tester);
    await tester.tap(inBar('Doctors'));
    await tester.pumpAndSettle();
    expect(seen, contains('GET patient/doctor/browse'));
    expect(find.text('Dr Test'), findsOneWidget);
    expect(find.text('Cardiology'), findsWidgets);
  });

  testWidgets('a ringing call opens the call screen, and declining closes it', (
    tester,
  ) async {
    await start(tester);
    ringing = [
      {
        'id': 9,
        'appointmentId': 4,
        'kind': 'VIDEO',
        'status': 'RINGING',
        'ringingUntil': DateTime.now()
            .add(const Duration(seconds: 40))
            .toUtc()
            .toIso8601String(),
        'doctorName': 'Dr Test',
      },
    ];
    await tester.pump(const Duration(seconds: 3));
    await tester.pump();
    expect(find.text('Video call from your doctor'), findsOneWidget);
    expect(find.text('Answer'), findsOneWidget);
    await tester.tap(find.byIcon(Icons.call_end));
    await tester.pumpAndSettle();
    expect(seen, contains('POST patient/call/9/reject'));
    expect(find.text('Answer'), findsNothing);
    expect(inBar('Home'), findsOneWidget);
  });

  testWidgets('a call the doctor hangs up closes the call screen', (
    tester,
  ) async {
    await start(tester);
    ringing = [
      {
        'id': 9,
        'appointmentId': 4,
        'kind': 'AUDIO',
        'status': 'RINGING',
        'ringingUntil': DateTime.now()
            .add(const Duration(seconds: 40))
            .toUtc()
            .toIso8601String(),
        'doctorName': 'Dr Test',
      },
    ];
    await tester.pump(const Duration(seconds: 3));
    await tester.pump();
    expect(find.text('Audio call from your doctor'), findsOneWidget);
    // The doctor cancels: the server no longer lists it.
    ringing = [];
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
    expect(find.text('Answer'), findsNothing);
    expect(inBar('Home'), findsOneWidget);
    await toastsGo(tester);
  });

  testWidgets('switches to Bangla at once and remembers it', (tester) async {
    await start(tester);
    // The language switch is at the top of every tab.
    await tester.tap(find.byIcon(Icons.translate));
    await tester.pumpAndSettle();
    await tester.tap(find.text('বাংলা'));
    await tester.pumpAndSettle();
    expect(inBar('হোম'), findsOneWidget);
    await tester.tap(inBar('আরও'));
    await tester.pumpAndSettle();
    expect(find.text('প্রোফাইল'), findsOneWidget);
    expect(
      (await SharedPreferences.getInstance()).getString('language'),
      'bangla',
    );
    expect(tester.takeException(), isNull);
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
    expect(seen, contains('POST auth/patient/logout'));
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
