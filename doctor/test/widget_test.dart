import 'package:doctor_app/app/doctor_app.dart';
import 'package:doctor_app/core/i18n/bn_bd.dart';
import 'package:doctor_app/core/i18n/en_us.dart';
import 'package:doctor_app/core/i18n/language_controller.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:get/get.dart';
import 'package:shared_preferences/shared_preferences.dart';

Future<void> start(
  WidgetTester tester, {
  Map<String, Object> saved = const {},
}) async {
  Get.reset();
  SharedPreferences.setMockInitialValues(saved);
  Get.put(LanguageController(await SharedPreferences.getInstance()));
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

  testWidgets('starts in English with the four tabs', (tester) async {
    await start(tester);
    for (final label in ['Dashboard', 'Appointments', 'Patients', 'More']) {
      expect(inBar(label), findsOneWidget);
    }
  });

  testWidgets('switches to Bangla at once and remembers it', (tester) async {
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('বাংলা'));
    await tester.pumpAndSettle();

    expect(inBar('রোগী'), findsOneWidget);
    expect(find.text('প্রোফাইল'), findsOneWidget);
    expect(find.text('Profile'), findsNothing);
    // Flutter's own widgets follow too.
    final context = tester.element(find.byType(NavigationBar));
    expect(MaterialLocalizations.of(context).okButtonLabel, isNot('OK'));
    final preferences = await SharedPreferences.getInstance();
    expect(preferences.getString('language'), 'bangla');
    expect(tester.takeException(), isNull);
  });

  testWidgets('changing language keeps the open screen', (tester) async {
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('বাংলা'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('English'));
    await tester.pumpAndSettle();

    // Still on the More tab, in English again.
    expect(find.text('Chambers'), findsOneWidget);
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

  testWidgets('a menu item opens its screen and goes back', (tester) async {
    await start(tester);
    await tester.tap(inBar('More'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Chambers'));
    await tester.pumpAndSettle();
    expect(find.text('Coming soon'), findsOneWidget);
    await tester.pageBack();
    await tester.pumpAndSettle();
    expect(find.text('Staff'), findsOneWidget);
  });

  testWidgets('fits a small phone with large text in Bangla', (tester) async {
    tester.view.physicalSize = const Size(320, 568);
    tester.view.devicePixelRatio = 1;
    tester.platformDispatcher.textScaleFactorTestValue = 1.5;
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);

    await start(tester, saved: {'language': 'bangla'});
    await tester.tap(inBar('আরও'));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });
}
