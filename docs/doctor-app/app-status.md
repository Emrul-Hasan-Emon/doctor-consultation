# Doctor app: what is built

Written 7 December 2026. `flutter analyze` is clean and `flutter test` passes (13 tests, with a pretend server).

## Screens

| Area | What it does |
|---|---|
| Sign in | Doctor or staff, mobile or email and password. The server address can be changed (More, Server, or on the sign in screen). A saved session opens straight into the app; an ended session returns here. |
| Dashboard | Today's counts, patients, chambers, next 7 days, today's and upcoming appointments. |
| Appointments | Today, upcoming, past, all. Search and status filter, endless list. |
| Appointment | Details, patient, history, activity. Confirm, start, hold, resume, complete, no show, cancel with a reason, move to another day or chamber (shows whether the fee stays). |
| Booking | Patient, chamber, visit type (consultation or report show) with its fee, then day, turn and serial. |
| Patients | Search, add (division and district), details with visits, book from a patient. |
| More | Profile and chambers (read only), days off (add, remove, optionally cancel that day's bookings), staff (doctors only: add, switch on or off), activity log, language, server, sign out. |

## Not built yet

- Prescription PDF link and send (8.10), the five history entries (vitals, past illness, drug, family, obstetric), saved items, and the past-records panel. Medicines screen shows "Coming soon".
- Editing the profile, chambers and weekly turns. These stay on the web portal.
- Release build and app icons (8.11).
- The booking screens look 30 days ahead.

## Deviations

- No extra packages: requests use `dart:io`, and tokens are kept in `shared_preferences`. Moving the tokens to `flutter_secure_storage` is the first hardening step before release.
- The default server address is `http://10.0.2.2:3001` (an Android emulator reaching the computer). A phone sets the computer's address under Server.

## Code map

`lib/core/api` (client, tokens, errors), `lib/core/session`, `lib/core/format`, `lib/core/widgets`, `lib/features/{auth,dashboard,appointments,patients,more,home}`.

## Prescription editor (8.9)
- Opens from an appointment that is In progress, On hold or Completed; opening is safe to repeat.
- Findings by kind (complaints, diagnosis, tests, advice), medicines from the catalog, the doctor's saved list or written by hand, and a follow-up in days with a note.
- Save draft sends the whole document (`PUT doctor/diagnosis/:id`). There is no autosave; leaving with unsaved changes asks first.
- Complete saves, then completes. Staff do not see the button, and the server refuses them too. A completed prescription is read only.
