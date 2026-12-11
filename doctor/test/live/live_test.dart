// Walks the real screens against a running backend and reports what each one
// shows. Needs the backend on http://localhost:3001 and the demo doctor.
// Run: $env:LIVE_API=1; flutter test test/live/live_test.dart
// The report of what each screen shows goes to build/live_report.txt.
import 'dart:async';
import 'dart:io';

import 'package:doctor_app/app/doctor_app.dart';
import 'package:doctor_app/app/routes.dart';
import 'package:doctor_app/core/api/api_client.dart';
import 'package:doctor_app/core/i18n/language_controller.dart';
import 'package:doctor_app/core/session/session_controller.dart';
import 'package:doctor_app/core/widgets/async_body.dart';
import 'package:doctor_app/features/appointments/appointment_detail_page.dart';
import 'package:doctor_app/features/appointments/appointments_page.dart';
import 'package:doctor_app/features/chambers/chamber_detail_page.dart';
import 'package:doctor_app/features/chambers/chamber_form_page.dart';
import 'package:doctor_app/features/chambers/chamber_history_page.dart';
import 'package:doctor_app/features/dashboard/dashboard_page.dart';
import 'package:doctor_app/features/more/activity_page.dart';
import 'package:doctor_app/features/more/chambers_page.dart';
import 'package:doctor_app/features/more/profile_page.dart';
import 'package:doctor_app/features/more/schedule_page.dart';
import 'package:doctor_app/features/more/staff_page.dart';
import 'package:doctor_app/features/patients/join_requests_page.dart';
import 'package:doctor_app/features/patients/patient_detail_page.dart';
import 'package:doctor_app/features/patients/patients_page.dart';
import 'package:doctor_app/features/payments/payments_page.dart';
import 'package:doctor_app/features/prescription/medicines_page.dart';
import 'package:doctor_app/features/queue/queue_page.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:get/get.dart';
import 'package:shared_preferences/shared_preferences.dart';

const base = 'http://localhost:3001';
final report = StringBuffer();

Future<void> settle(WidgetTester tester) async {
  for (var i = 0; i < 60; i++) {
    await tester.runAsync(
      () => Future<void>.delayed(const Duration(milliseconds: 150)),
    );
    await tester.pump(const Duration(milliseconds: 100));
    if (find.byType(CircularProgressIndicator).evaluate().isEmpty && i > 2) {
      break;
    }
  }
  await tester.pump(const Duration(seconds: 1));
}

List<String> texts(WidgetTester tester) => [
  for (final w in tester.widgetList<Text>(find.byType(Text)))
    if ((w.data ?? '').trim().isNotEmpty) w.data!.trim(),
];

Future<void> visit(WidgetTester tester, String name, Widget page) async {
  unawaited(Get.to<void>(() => page));
  await tester.pump();
  await settle(tester);
  final problems = <String>[];
  if (find.byType(ErrorView).evaluate().isNotEmpty) problems.add('ERROR VIEW');
  final ex = tester.takeException();
  if (ex != null) problems.add('EXCEPTION: $ex');
  report.writeln(
    '=== $name ${problems.isEmpty ? '' : '!! ${problems.join(' | ')}'}',
  );
  report.writeln(texts(tester).join(' | '));
  Get.back<void>();
  await tester.pumpAndSettle();
}

void main() {
  testWidgets(
    'every screen against the live backend',
    skip: Platform.environment['LIVE_API'] == null,
    (tester) async {
      HttpOverrides.global = null;
      Get.reset();
      SharedPreferences.setMockInitialValues({'apiBase': base});
      final prefs = await SharedPreferences.getInstance();
      Get.put(LanguageController(prefs));
      final api = Get.put(ApiClient(prefs));
      final session = Get.put(SessionController(api));
      api.onSignedOut = () => Get.offAllNamed<void>(Routes.login);
      await tester.runAsync(
        () => session.signIn(
          staff: false,
          identifier: '01811000900',
          password: 'CallDemo-Only-1',
        ),
      );
      await tester.pumpWidget(const DoctorApp());
      await settle(tester);

      int? firstId(Object? page) {
        final items = (page is Map ? page['items'] : page) as List?;
        return items == null || items.isEmpty
            ? null
            : (items.first as Map)['id'] as int;
      }

      final apptId = await tester.runAsync(
        () async =>
            firstId(await api.get('doctor/appointment', query: {'limit': 1})),
      );
      final patient = await tester.runAsync(() async {
        final page =
            await api.get('doctor/patient', query: {'limit': 1}) as Map;
        final items = page['items'] as List;
        return items.isEmpty
            ? null
            : (items.first as Map).cast<String, dynamic>();
      });
      final chamberId = await tester.runAsync(
        () async => firstId(await api.get('doctor/chamber')),
      );
      final chamberJson = chamberId == null
          ? null
          : await tester.runAsync(
              () async => (await api.get('doctor/chamber/$chamberId') as Map)
                  .cast<String, dynamic>(),
            );
      report.writeln(
        'ids: appointment=$apptId patient=${patient?['id']} chamber=$chamberId',
      );

      await visit(tester, 'Dashboard', const Scaffold(body: DashboardPage()));
      await visit(tester, 'Appointments', const AppointmentsPage());
      await visit(tester, 'Queue', const QueuePage());
      await visit(tester, 'Patients', const PatientsPage());
      await visit(tester, 'Join requests', const JoinRequestsPage());
      await visit(tester, 'Chambers', const ChambersPage());
      await visit(tester, 'Schedule', const SchedulePage());
      await visit(tester, 'Payments', const PaymentsPage());
      await visit(tester, 'Staff', const StaffPage());
      await visit(tester, 'Activity', const ActivityPage());
      await visit(tester, 'Medicines', const MedicinesPage());
      await visit(tester, 'Profile', const ProfilePage());
      await visit(tester, 'New chamber form', const ChamberFormPage());
      if (apptId != null) {
        await visit(
          tester,
          'Appointment $apptId',
          AppointmentDetailPage(id: apptId),
        );
      }
      if (patient != null) {
        await visit(
          tester,
          'Patient ${patient['id']}',
          PatientDetailPage(patient: patient),
        );
      }
      if (chamberId != null) {
        await visit(
          tester,
          'Chamber $chamberId',
          ChamberDetailPage(id: chamberId),
        );
        await visit(
          tester,
          'Chamber history $chamberId',
          ChamberHistoryPage(chamberId: chamberId),
        );
        await visit(
          tester,
          'Edit chamber $chamberId',
          ChamberFormPage(chamber: chamberJson),
        );
      }
      File('build/live_report.txt').writeAsStringSync(report.toString());
      expect(
        report.toString(),
        isNot(contains('!!')),
        reason: report.toString(),
      );
    },
  );
}
