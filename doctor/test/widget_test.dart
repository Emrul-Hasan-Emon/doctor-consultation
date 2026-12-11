import 'dart:async';
import 'dart:convert';

import 'package:doctor_app/app/doctor_app.dart';
import 'package:doctor_app/app/routes.dart';
import 'package:doctor_app/core/api/api_client.dart';
import 'package:doctor_app/core/i18n/bn_bd.dart';
import 'package:doctor_app/core/i18n/en_us.dart';
import 'package:doctor_app/core/i18n/language_controller.dart';
import 'package:doctor_app/core/session/session_controller.dart';
import 'package:doctor_app/features/appointments/appointment_detail_page.dart';
import 'package:doctor_app/features/prescription/prescription_page.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:get/get.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// The requests the pretend server saw, as "METHOD path".
final seen = <String>[];

const user = {'type': 'DOCTOR', 'name': 'Dr Test'};
const tokens = {'accessToken': 'a', 'refreshToken': 'r', 'user': user};

const emptyPage = {
  'items': [],
  'meta': {'page': 1, 'limit': 20, 'total': 0, 'totalPages': 1},
};

Map<String, Object?> row(int id, String name, String status, int serial) => {
  'id': id,
  'status': status,
  'slotNumber': serial,
  'slotStartTime': '09:00:00',
  'reportSerial': false,
  'arrivedAt': null,
  'patient': {'name': name, 'mobile': '017'},
  'chamber': {'chamberType': 'OWN', 'name': 'Main'},
};

final chamberJson = <String, Object?>{
  'id': 5,
  'name': 'Main chamber',
  'nameBN': null,
  'chamberType': 'SELF',
  'hospital': null,
  'divisionId': 1,
  'districtId': 2,
  'division': {'id': 1, 'name': 'Dhaka'},
  'district': {'id': 2, 'name': 'Dhaka City'},
  'address': '12 Road',
  'fee': 500,
  'chargesReportFee': false,
  'reportSerialMode': 'SHARED',
  'paymentMode': 'CASH_OR_ADVANCE',
  'feeRules': [
    {
      'kind': 'CONSULTATION',
      'withinValue': 1,
      'withinUnit': 'MONTH',
      'fee': 200,
    },
  ],
  'advanceBookingDays': 30,
  'isActive': true,
  'days': [
    {
      'weekday': 0,
      'isOff': false,
      'turns': [
        {
          'id': 1,
          'startTime': '09:00:00',
          'endTime': '12:00:00',
          'maxPatients': 10,
          'slotDurationMinutes': 15,
          'isActive': true,
        },
      ],
    },
  ],
};

final queueRows = {
  'items': [
    row(1, 'Seeing Sam', 'IN_PROGRESS', 1),
    row(2, 'Waiting Wen', 'CONFIRMED', 2),
    row(3, 'Held Hana', 'ON_HOLD', 3),
  ],
  'meta': {'page': 1, 'limit': 100, 'total': 3, 'totalPages': 1},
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
        'allTime': {
          'pending': 41,
          'confirmed': 42,
          'inProgress': 43,
          'onHold': 44,
          'completed': 45,
          'cancelled': 46,
          'noShow': 47,
        },
        'appointments': [],
        'upcoming': [],
      });
    case 'doctor/appointment':
      if (uri.queryParameters.containsKey('date')) return ok(queueRows);
      return ok(emptyPage);
    case 'doctor/medicine/saved':
      return method == 'GET'
          ? ok([
              {'id': 7, 'brandName': 'Napa', 'frequency': '1+0+1'},
            ])
          : ok({});
    case 'doctor/patient-request':
      return ok({
        'items': [
          {
            'id': 9,
            'name': 'Join Jo',
            'nameBN': null,
            'mobile': '0170',
            'requestedAt': '2026-12-10T05:00:00.000Z',
          },
        ],
        'meta': {'page': 1, 'limit': 100, 'total': 1, 'totalPages': 1},
      });
    case 'doctor/patient-request/9/approve':
      return ok({});
    case 'doctor/chamber':
      return ok([chamberJson]);
    case 'doctor/chamber/5':
      return ok(chamberJson);
    case 'doctor/chamber/5/changes':
      return ok({
        'items': [
          {
            'id': 1,
            'kind': 'UPDATED',
            'changedAt': '2026-12-10T05:00:00.000Z',
            'changedByName': 'Dr Test',
            'changedByType': 'DOCTOR',
            'changes': [
              {'field': 'fee', 'from': 400, 'to': 500},
            ],
          },
        ],
        'meta': {'page': 1, 'limit': 5, 'total': 1, 'totalPages': 1},
      });
    case 'doctor/schedule':
      return ok({
        'doctor': {
          'id': 1,
          'consultationDurationMinutes': 15,
          'fee': 500,
          'followupFee': 200,
        },
        'chambers': [chamberJson],
        'offDates': [],
      });
    case 'doctor/geo/division/options':
    case 'doctor/hospital/options':
      return ok([
        {'id': 1, 'name': 'Dhaka'},
      ]);
    case 'doctor/geo/district/options':
      return ok([
        {'id': 2, 'name': 'Dhaka City'},
      ]);
    case 'doctor/doctor/profile':
      return ok({
        'id': 1,
        'accessKey': 'ABC123',
        'name': 'Dr Test',
        'nameBN': null,
        'mobile': '0181',
        'email': null,
        'status': 'APPROVED',
        'bmdcCode': 'A-1',
        'profilePicUrl': null,
        'signatureUrl': null,
        'specialities': [],
        'degrees': [],
        'fee': 500,
        'followupFee': 200,
        'consultationDurationMinutes': 15,
        'experience': null,
      });
    case 'doctor/doctor/access-key':
      return ok({'accessKey': 'NEW999'});
    case 'doctor/doctor/password':
      return ok({});
    case 'doctor/activity':
      return ok(emptyPage);
    case 'doctor/appointment/1':
      return ok({
        'id': 1,
        'status': 'COMPLETED',
        'appointmentDate': '2026-12-10',
        'slotStartTime': '09:00:00',
        'slotEndTime': '09:15:00',
        'slotNumber': 1,
        'visitKind': 'CONSULTATION',
        'reportSerial': false,
        'fee': 500,
        'patient': {'name': 'Rx Rita', 'mobile': '017'},
        'chamber': {'chamberType': 'SELF', 'name': 'Main'},
        'statusLog': [],
      });
    case 'doctor/diagnosis/appointment/1/all':
      return ok([
        {
          'id': 10,
          'sequence': 1,
          'status': 'COMPLETED',
          'completedAt': '2026-12-10T05:00:00.000Z',
        },
      ]);
    case 'doctor/diagnosis/10/pdf':
      return ok({'url': 'https://files.example/rx-10.pdf'});
    case 'doctor/diagnosis/appointment/1':
      final finished = uri.queryParameters['sequence'] == '1';
      return ok({
        'id': finished ? 10 : 11,
        'sequence': finished ? 1 : 2,
        'status': finished ? 'COMPLETED' : 'DRAFT',
        'items': [],
        'medicines': [],
        'appointment': {
          'patientDetails': null,
          'patient': {'name': 'Rx Rita', 'mobile': '017'},
        },
      });
    case 'doctor/diagnosis/appointment/1/another':
      return ok({});
    case 'doctor/document':
      return ok({
        'items': [
          {
            'id': 3,
            'kind': 'PDF',
            'title': 'Blood report',
            'sizeBytes': 2048,
            'url': '/files/3.pdf',
            'uploadedBy': {'type': 'PATIENT', 'name': 'Rita'},
            'createdAt': '2026-12-09T05:00:00.000Z',
          },
        ],
        'nextCursor': null,
      });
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

  testWidgets('a saved session opens the app with the five tabs', (
    tester,
  ) async {
    await start(tester);
    for (final label in ['Dashboard', 'Appointments', "Today's queue", 'Patients', 'More']) {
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
      scrollable: find
          .descendant(
            of: find.byType(ListView).last,
            matching: find.byType(Scrollable),
          )
          .first,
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

  testWidgets('the dashboard shows the code, remaining and status counts', (
    tester,
  ) async {
    await start(tester);
    expect(find.text('ABC123'), findsOneWidget);
    expect(find.text('Your unique code'), findsOneWidget);
    expect(find.text('Book appointment'), findsOneWidget);
    expect(find.text('Add patient'), findsOneWidget);
    expect(find.text('Staff'), findsOneWidget);
    expect(
      seen.any((s) => s.startsWith('GET doctor/appointment') && s != ''),
      isTrue,
    );
    await tester.scrollUntilVisible(find.text('Nothing booked ahead'), 200);
    await tester.scrollUntilVisible(find.text('Consultations by status'), 200);
    await tester.scrollUntilVisible(find.text('47'), 200);
    expect(find.text('41'), findsOneWidget);

    await tester.ensureVisible(find.text('No show'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('No show'));
    await tester.pumpAndSettle();
    expect(find.text('No show'), findsWidgets);
    expect(find.byType(TabBar), findsOneWidget);
  });

  testWidgets('the queue shows who is seen, waiting and held', (tester) async {
    await start(tester);
    await tester.tap(inBar("Today's queue"));
    await tester.pumpAndSettle();
    expect(find.text('Seeing Sam'), findsOneWidget);
    expect(find.text('Waiting Wen'), findsOneWidget);
    await tester.scrollUntilVisible(find.text('Held Hana'), 200);
    expect(find.text('On hold'), findsOneWidget);
    await tester.drag(find.byType(ListView).last, const Offset(0, 600));
    await tester.pumpAndSettle();

    await tester.tap(find.widgetWithText(OutlinedButton, 'Arrived'));
    await tester.pumpAndSettle();
    expect(seen, contains('POST doctor/appointment/2/arrival'));

    await tester.tap(find.widgetWithText(FilledButton, 'Complete'));
    await tester.pumpAndSettle();
    expect(seen, contains('PATCH doctor/appointment/1/status'));
  });

  testWidgets('the medicine list can be opened and a medicine removed', (
    tester,
  ) async {
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.text('Medicines'), 200);
    await tester.ensureVisible(find.text('Medicines'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Medicines'));
    await tester.pumpAndSettle();
    expect(find.text('Napa'), findsOneWidget);
    await tester.tap(find.byIcon(Icons.delete_outline));
    await tester.pumpAndSettle();
    await tester.tap(find.widgetWithText(FilledButton, 'Remove'));
    await tester.pumpAndSettle();
    expect(seen, contains('DELETE doctor/medicine/saved/7'));
    await tester.pump(const Duration(seconds: 3));
    await tester.pumpAndSettle();
  });

  testWidgets('a saved medicine edits only its usual way', (tester) async {
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.text('Medicines'), 200);
    await tester.ensureVisible(find.text('Medicines'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Medicines'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Napa'));
    await tester.pumpAndSettle();
    expect(find.text('Medicine'), findsNothing);
    expect(find.text('How often'), findsOneWidget);
    await tester.tap(find.widgetWithText(FilledButton, 'Save'));
    await tester.pumpAndSettle();
    expect(seen, contains('POST doctor/medicine/saved'));
    await tester.pump(const Duration(seconds: 3));
    await tester.pumpAndSettle();
  });

  testWidgets('the dashboard staff card opens the staff list', (tester) async {
    await start(tester);
    await tester.tap(find.text('Staff'));
    await tester.pumpAndSettle();
    expect(find.byType(AppBar), findsWidgets);
    expect(seen.any((r) => r.contains('doctor/doctor-staff')), isTrue);
  });

  testWidgets('a join request can be accepted', (tester) async {
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    expect(find.byType(Badge), findsOneWidget);
    await tester.tap(find.text('Join requests'));
    await tester.pumpAndSettle();
    expect(find.text('Join Jo'), findsOneWidget);
    await tester.tap(find.widgetWithText(FilledButton, 'Accept'));
    await tester.pumpAndSettle();
    expect(seen, contains('POST doctor/patient-request/9/approve'));
    await tester.pump(const Duration(seconds: 3));
    await tester.pumpAndSettle();
  });

  testWidgets('a chamber opens with fees, hours and history', (tester) async {
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Chambers'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Main chamber'));
    await tester.pumpAndSettle();
    expect(find.text('Fees'), findsOneWidget);
    expect(find.textContaining('within 1 month'), findsOneWidget);
    await tester.scrollUntilVisible(find.text('Change history'), 300);
    expect(find.text('Details changed'), findsOneWidget);
  });

  testWidgets('a chamber can be edited and its schedule saved', (tester) async {
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Chambers'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Main chamber'));
    await tester.pumpAndSettle();
    await tester.tap(find.byTooltip('Edit chamber'));
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(
      find.text('Save changes'),
      300,
      scrollable: find
          .descendant(
            of: find.byType(ListView).last,
            matching: find.byType(Scrollable),
          )
          .first,
    );
    await tester.tap(find.text('Save changes'));
    await tester.pumpAndSettle();
    expect(seen, contains('PATCH doctor/chamber/5'));
    await tester.pump(const Duration(seconds: 3));
    await tester.pumpAndSettle();
  });

  testWidgets('the chamber form fits a small phone with large text', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(320, 568);
    tester.view.devicePixelRatio = 1;
    tester.platformDispatcher.textScaleFactorTestValue = 1.5;
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.text('Chambers'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Chambers'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Main chamber'));
    await tester.pumpAndSettle();
    await tester.tap(find.byTooltip('Edit chamber'));
    await tester.pumpAndSettle();
    final list = find
        .descendant(
          of: find.byType(ListView).last,
          matching: find.byType(Scrollable),
        )
        .first;
    await tester.scrollUntilVisible(
      find.text('Save schedule'),
      300,
      scrollable: list,
    );
    expect(tester.takeException(), isNull);
  });

  testWidgets('the profile shows the key, saves, and changes the password', (
    tester,
  ) async {
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Profile'));
    await tester.pumpAndSettle();
    expect(find.text('ABC123'), findsOneWidget);
    final list = find
        .descendant(
          of: find.byType(ListView).last,
          matching: find.byType(Scrollable),
        )
        .first;

    await tester.scrollUntilVisible(
      find.text('Save profile'),
      300,
      scrollable: list,
    );
    await tester.ensureVisible(find.text('Save profile'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Save profile'));
    await tester.pumpAndSettle();
    expect(seen, contains('PATCH doctor/doctor/profile'));
    await tester.pump(const Duration(seconds: 3));
    await tester.pumpAndSettle();

    await tester.scrollUntilVisible(
      find.widgetWithText(FilledButton, 'Change password'),
      300,
      scrollable: list,
    );
    await tester.ensureVisible(
      find.widgetWithText(FilledButton, 'Change password'),
    );
    await tester.pumpAndSettle();
    final boxes = find.widgetWithText(TextField, 'Current password');
    await tester.enterText(boxes, 'old-password');
    await tester.enterText(
      find.widgetWithText(TextField, 'New password (at least 8 characters)'),
      'new-password-1',
    );
    await tester.enterText(
      find.widgetWithText(TextField, 'New password again'),
      'new-password-1',
    );
    await tester.tap(find.widgetWithText(FilledButton, 'Change password'));
    await tester.pumpAndSettle();
    expect(seen, contains('POST doctor/doctor/password'));
    expect(find.byType(NavigationBar), findsNothing);
    await tester.pump(const Duration(seconds: 3));
    await tester.pumpAndSettle();
  });

  testWidgets('a visit lists its prescriptions and documents', (tester) async {
    await start(tester);
    await tester.tap(inBar('Appointments'));
    await tester.pumpAndSettle();
    unawaited(Get.to<void>(() => AppointmentDetailPage(id: 1)));
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.text('Prescription 1'));
    await tester.pumpAndSettle();
    expect(find.text('Prescription 1'), findsOneWidget);
    expect(find.text('Write another prescription'), findsOneWidget);
    await tester.ensureVisible(find.text('Blood report'));
    await tester.pumpAndSettle();
    expect(find.text('Blood report'), findsOneWidget);
    await tester.tap(find.text('Write another prescription'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 500));
    expect(seen, contains('POST doctor/diagnosis/appointment/1/another'));
  });

  testWidgets('a finished prescription can be opened as a PDF', (tester) async {
    await start(tester);
    unawaited(
      Get.to<void>(() => const PrescriptionPage(appointmentId: 1, sequence: 1)),
    );
    await tester.pumpAndSettle();
    expect(find.text('Print'), findsOneWidget);
    await tester.tap(find.text('Open PDF'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 500));
    expect(seen, contains('POST doctor/diagnosis/10/pdf'));
    await tester.pump(const Duration(seconds: 5));
    await tester.pumpAndSettle();
  });

  testWidgets('signing out returns to the sign in screen', (tester) async {
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    await tester.scrollUntilVisible(find.text('Sign out'), 200);
    await tester.ensureVisible(find.text('Sign out'));
    await tester.pumpAndSettle();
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
