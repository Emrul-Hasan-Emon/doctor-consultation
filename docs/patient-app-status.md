# Patient app status

Flutter app in `patient/`, GetX, English and Bangla. It uses only `get`,
`shared_preferences` and `intl`; requests go through `dart:io` `HttpClient`.

## Done
- Sign in with a mobile number and a one-time code (`auth/patient/otp/*`).
- Choosing a doctor when the patient has several (`auth/patient/select-doctor`),
  and switching doctor later from More.
- Home with the doctor's details and the next appointment.
- Doctors list, chambers, booking (chamber, visit type, date, turn, slot, fee).
- My appointments with detail, and cancelling while Pending or Confirmed.
- Profile, language switch, server address, sign out. Tokens refresh once on a 401.
- `flutter analyze` is clean; `flutter test` runs 8 tests with a fake transport.

## Deviations
- Tokens are kept in `shared_preferences`, not `flutter_secure_storage`.
- The SMS service only logs. Set `OTP_ECHO=true` (never in production) to get
  the code in the response; otherwise read it from the backend log.

## Not done
- Release build and signing (9.8).
- Patient prescriptions, rescheduling by the patient, master-data routes.
- The booking screen offers the next 30 days only.
