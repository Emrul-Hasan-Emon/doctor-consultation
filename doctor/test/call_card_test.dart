import 'dart:convert';

import 'package:doctor_app/core/api/api_client.dart';
import 'package:doctor_app/core/i18n/app_translations.dart';
import 'package:doctor_app/features/calls/call_card.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:get/get.dart';
import 'package:shared_preferences/shared_preferences.dart';

Future<void> pumpCard(WidgetTester tester, String status) async {
  Get.reset();
  SharedPreferences.setMockInitialValues({});
  Get.put(
    ApiClient(
      await SharedPreferences.getInstance(),
      transport: (method, uri, headers, body) async => RawResponse(
        200,
        jsonEncode({
          'summary': {
            'attempts': 2,
            'answered': 1,
            'rejected': 1,
            'missed': 0,
            'cancelled': 0,
            'totalSeconds': 75,
          },
          'calls': [
            {
              'id': 1,
              'kind': 'AUDIO',
              'status': 'ENDED',
              'initiatedAt': '2026-12-08T04:00:00Z',
              'durationSeconds': 75,
            },
          ],
        }),
      ),
    ),
  );
  await tester.pumpWidget(
    GetMaterialApp(
      translations: AppTranslations(),
      locale: const Locale('en', 'US'),
      home: Scaffold(
        body: CallCard(appointmentId: 5, patientName: 'Rina', status: status),
      ),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('shows call buttons and the call history while in progress', (
    tester,
  ) async {
    await pumpCard(tester, 'IN_PROGRESS');
    expect(find.text('Audio call'), findsOneWidget);
    expect(find.text('Video call'), findsOneWidget);
    expect(find.textContaining('Talk time: 1:15'), findsOneWidget);
    expect(find.textContaining('Audio · Finished · 1:15'), findsOneWidget);
    final audio = tester.widget<ButtonStyleButton>(
      find.ancestor(
        of: find.text('Audio call'),
        matching: find.bySubtype<ButtonStyleButton>(),
      ),
    );
    expect(audio.onPressed, isNotNull);
  });

  testWidgets('cannot call before the consultation starts', (tester) async {
    await pumpCard(tester, 'CONFIRMED');
    final audio = tester.widget<ButtonStyleButton>(
      find.ancestor(
        of: find.text('Audio call'),
        matching: find.bySubtype<ButtonStyleButton>(),
      ),
    );
    expect(audio.onPressed, isNull);
    expect(find.textContaining('Start the consultation'), findsOneWidget);
  });
}
