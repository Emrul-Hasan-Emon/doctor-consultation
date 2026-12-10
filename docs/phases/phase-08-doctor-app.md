# Phase 8: Doctor app

Status: started. Structure, theme and English/Bangla are done; no sign-in or data yet.

The work is split into small phases in the [doctor app roadmap](../doctor-app/roadmap.md).

## Planned approach
- Follow the reference app's concepts: Flutter, GetX, Dio, EN/BN translations.
- Reuse ideas only: auth interceptor with refresh, i18n structure, shared widgets.
- Drop instant consultation, calls, emergency and the SSK side.
- Slot generation happens on the server, not in the app.
- One app for doctor and staff login.

## Done
### 8.1 Structure, theme, EN/BN

- Layout and rules: [`doctor/lib/README.md`](../../doctor/lib/README.md). `app/` (app, routes), `core/` (theme, i18n, widgets), `features/`.
- Packages: `get` (state, navigation, words), `shared_preferences` (remembers the language), `flutter_localizations` and `intl` (Flutter's own widgets in Bangla).
- Theme uses the web portals' teal and zinc.
- Screens: a bottom bar (Dashboard, Appointments, Patients, More) and the More menu with the language switch. The screens behind them say "Coming soon".
- Changing language redraws the widgets itself instead of `Get.updateLocale`, which reassembles the whole app, blocks touches meanwhile and could not be tested from a tap.
- The app is named "Doctor Consultation" on Android and iOS.
- Verified: `flutter analyze`, 8 widget tests (words match in both languages, switching, remembering, small phone with large text), and a web build of a scratch copy looked at in a browser. Not tried: an Android or iOS device or emulator, or an Android build.
- Bangla uses the phone's own font.

## Prescription screens (from the reference audit)
- One prescribe screen for all roles. Sections shown depend on `Speciality.prescriptionType` (GENERAL, NUTRITIONIST, OTHER), gender (menstrual history for female) and appointment category (no follow-up on a follow-up).
- Summary page plus a chip bar. Each section opens a bottom sheet. Medicine is a full page.
- Per-doctor saved vocabulary ("recent written history") and saved medicines.
- Debounce search at 250-300 ms (the reference uses 50 ms, effectively none). Queue and surface autosave errors.
- Drop video call, chat and call-log chips, the session-complete screen, and the dead nutritionist/other legacy screens.
