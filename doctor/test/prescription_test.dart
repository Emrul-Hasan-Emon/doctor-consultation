import 'dart:convert';

import 'package:doctor_app/core/api/api_client.dart';
import 'package:doctor_app/core/i18n/app_translations.dart';
import 'package:doctor_app/core/session/session_controller.dart';
import 'package:doctor_app/features/prescription/prescription_page.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:get/get.dart';
import 'package:shared_preferences/shared_preferences.dart';

final seen = <String>[];
final bodies = <String, Object?>{};
var status = 'DRAFT';
var type = 'DOCTOR';

Map<String, dynamic> prescription() => {
  'id': 9,
  'status': status,
  'followUpDay': null,
  'followUpDate': null,
  'followUpComment': null,
  'items': [
    {'kind': 'DIAGNOSIS', 'text': 'Fever'},
  ],
  'medicines': [],
  'appointment': {
    'patient': {'name': 'Karim', 'mobile': '01811000003'},
    'patientDetails': null,
  },
};

Future<RawResponse> server(
  String method,
  Uri uri,
  Map<String, String> headers,
  Object? body,
) async {
  final path = uri.path.replaceFirst('/api/', '');
  seen.add('$method $path');
  if (body != null) bodies['$method $path'] = jsonDecode(body as String);
  RawResponse ok(Object data) => RawResponse(200, jsonEncode(data));
  if (path == 'doctor/diagnosis/appointment/5') return ok(prescription());
  if (path == 'doctor/medicine/saved') return ok([]);
  if (path == 'auth/doctor/session') return ok({'type': type, 'name': 'Dr'});
  return ok({});
}

Future<void> open(WidgetTester tester) async {
  // Tall enough that the lazy list builds the buttons at the bottom.
  tester.view.physicalSize = const Size(800, 3000);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  Get.reset();
  seen.clear();
  bodies.clear();
  SharedPreferences.setMockInitialValues({
    'refreshToken': 'r',
    'accessToken': 'a',
    'role': 'doctor',
  });
  final prefs = await SharedPreferences.getInstance();
  final api = Get.put(ApiClient(prefs, transport: server));
  await Get.put(SessionController(api)).restore();
  await tester.pumpWidget(
    GetMaterialApp(
      translations: AppTranslations(),
      locale: const Locale('en', 'US'),
      home: const PrescriptionPage(appointmentId: 5),
    ),
  );
  await tester.pumpAndSettle();
}

/// Lets a toast's timer run out so none is pending when the test ends.
Future<void> toastsGo(WidgetTester tester) async {
  // Toasts queue, one after another.
  for (var i = 0; i < 3; i++) {
    await tester.pump(const Duration(seconds: 3));
  }
  await tester.pumpAndSettle();
}

void main() {
  setUp(() {
    status = 'DRAFT';
    type = 'DOCTOR';
  });

  testWidgets('opens the draft and shows what was written', (tester) async {
    await open(tester);
    expect(seen, contains('POST doctor/diagnosis/appointment/5'));
    expect(find.text('Fever'), findsOneWidget);
    expect(find.text('Complete'), findsOneWidget);
  });

  testWidgets('saves the whole draft with a follow-up', (tester) async {
    await open(tester);
    await tester.enterText(find.byType(TextField).first, '7');
    await tester.tap(find.text('Save draft'));
    await tester.pumpAndSettle();
    await toastsGo(tester);
    final sent = bodies['PUT doctor/diagnosis/9'] as Map;
    expect(sent['followUpDay'], 7);
    expect((sent['items'] as List).single['text'], 'Fever');
  });

  testWidgets('completing saves first, then completes', (tester) async {
    await open(tester);
    await tester.tap(find.text('Complete'));
    await tester.pumpAndSettle();
    await tester.tap(
      find.descendant(
        of: find.byType(AlertDialog),
        matching: find.byType(FilledButton),
      ),
    );
    await tester.pumpAndSettle();
    await toastsGo(tester);
    final put = seen.indexOf('PUT doctor/diagnosis/9');
    final done = seen.indexOf('POST doctor/diagnosis/9/complete');
    expect(put, greaterThanOrEqualTo(0));
    expect(done, greaterThan(put));
  });

  testWidgets('staff cannot complete', (tester) async {
    type = 'DOCTOR_STAFF';
    await open(tester);
    expect(find.text('Save draft'), findsOneWidget);
    expect(find.text('Complete'), findsNothing);
  });

  testWidgets('a completed prescription is read only', (tester) async {
    status = 'COMPLETED';
    await open(tester);
    expect(find.text('Fever'), findsOneWidget);
    expect(find.text('Save draft'), findsNothing);
    expect(find.text('Complete'), findsNothing);
  });
}
