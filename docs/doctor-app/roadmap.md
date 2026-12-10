# Doctor app: roadmap

The app for **doctors and their staff**, built in Flutter in `doctor/`. It uses the same server and the same rules as the doctor web portal. Server routes are described in the [doctor API](../api/doctor-api-contract.md).

State on 1 December 2026: phase **A1** is done.

## How we work

Each phase is small, adds **one thing you can try**, and is finished before the next starts.

Every phase ends the same way:

1. `flutter analyze` finds nothing.
2. Automatic tests for the new screens and rules pass (with a pretend server).
3. The "Try it" steps below are done against the real server.
4. Both English and Bangla, on a small screen.
5. The phase is ticked here, and in the [phase tracker](../PHASE_TRACKER.md) when it completes a tracker task.
6. One commit or a few, then your go-ahead before the next phase.

Not in any phase: video calls, chat, payment, instant consultation. Slot and fee rules stay on the server; the app never calculates them itself.

## At a glance

| Milestone | Phases | You can then |
|---|---|---|
| A. Ground work | A1 to A4 | Open the app on a phone and reach the server |
| B. Sign in | B1 to B4 | Sign in as doctor or staff and stay signed in |
| C. Look at the day | C1 to C4 | See today's patients |
| D. Patients | D1 to D3 | Find and add patients |
| E. Booking | E1 to E6 | Book, move, cancel and close visits |
| F. Chambers and schedule | F1 to F6 | Manage where and when you sit |
| G. Profile and staff | G1 to G4 | Manage your profile and assistants |
| H. Prescription | H1 to H9 | Write, complete and share a prescription |
| I. Release | I1 to I4 | Give the app to real users |

**44 phases.** Milestones go in order. Inside a milestone, each phase builds on the one before.

---

## A. Ground work

| Phase | Build | Try it | Done when |
|---|---|---|---|
| **A1** ✅ | Folders, theme, English and Bangla, bottom bar, More menu | Switch language; close and reopen | Language is remembered |
| **A2** | Run on Android: an emulator or a phone | Install the app and open it | It opens on a device, with its name and icon |
| **A3** | Server address setting for development; one API client; friendly messages for no internet, slow server and server errors | A hidden test screen shows "connected"; stop the server and try again | Each failure shows its own message and a retry button |
| **A4** | Shared screen pieces: loading, empty list, error, confirm box, form field with the server's error under it, pull to refresh | See them on a sample screen | Later screens use only these |

## B. Sign in

| Phase | Build | Try it | Done when |
|---|---|---|---|
| **B1** | Sign-in screen, doctor or staff choice, mobile or email, password | Right password; wrong password; staff choosing doctor | Right people get in, others see why not |
| **B2** | Tokens kept in the phone's secure storage; stays signed in | Close and reopen the app | No sign-in asked again |
| **B3** | Silent renewal of the session; sent to sign-in when it ends; sign out | Wait past 15 minutes; admin suspends the doctor | Work continues, or sign-in appears cleanly |
| **B4** | Who is signed in: name, role; staff do not see doctor-only items | Sign in as staff | Staff menu is hidden for staff |

## C. Look at the day

| Phase | Build | Try it | Done when |
|---|---|---|---|
| **C1** | Dashboard numbers: to be seen today, completed, patients, chambers | Compare with the web dashboard | Same numbers |
| **C2** | Today's list and "Coming up" | Book from the web, pull to refresh | The new visit appears |
| **C3** | Appointment list: Today, Upcoming, Past, All, with more loading on scroll | Scroll a long list | Right visits in each tab |
| **C4** | Search by name or mobile, status filter, appointment details with history | Open a rescheduled visit | History reads the same as on the web |

## D. Patients

| Phase | Build | Try it | Done when |
|---|---|---|---|
| **D1** | Patient list with search | Search by name and by mobile | Only your own patients |
| **D2** | Patient details, with their appointments; call button | Open a patient; tap call | Details match the web |
| **D3** | Add a patient, with division and district | Add; add the same mobile again; add another doctor's patient | The same messages as the web |

## E. Booking

| Phase | Build | Try it | Done when |
|---|---|---|---|
| **E1** | Book: patient, chamber, date, turn | Book for a coming date | Appears on web and app |
| **E2** | Book from a patient's page; booking errors shown clearly | Book twice in a turn; take the last place from the web first | Clear message and fresh list |
| **E3** | Today: passed turns and times | Book today near the end of a turn | Only future serials are given |
| **E4** | Cancel with a reason | Cancel; try again on the web | Cancelled everywhere |
| **E5** | Mark completed and no-show, only when allowed | Try before the date and after | Buttons appear only when the server allows |
| **E6** | Reschedule: chamber, date, turn, serial, reason, fee warning | Move to another chamber | History shows the move; fee changes as warned |

Test scenarios for these are in [booking test scenarios](../booking/test-scenarios.md), groups H to M.

## F. Chambers and schedule

| Phase | Build | Try it | Done when |
|---|---|---|---|
| **F1** | Chamber list and weekly timetable (read only) | Compare with the web | Same hours |
| **F2** | Add and edit a chamber: own, hospital, online; fees | Add each kind; add a second online | Saved, or refused with the reason |
| **F3** | Edit one day's turns | Overlapping and impossible turns | Refused with the reason |
| **F4** | Copy turns to other days; switch off or delete a chamber | Delete a chamber with bookings | Refused; others work |
| **F5** | Off dates: list, add, remove | Add a free date, then remove it | Booking follows |
| **F6** | Off date on a booked day, with the cancel confirmation | Add on a booked date | Nothing is cancelled without the confirmation |

## G. Profile and staff

| Phase | Build | Try it | Done when |
|---|---|---|---|
| **G1** | View profile; edit allowed fields (doctor) | Change the fee and visit length | Web shows the change; staff cannot edit |
| **G2** | Profile photo and signature from camera or gallery | Upload; a file over 2 MB | Shown, or refused |
| **G3** | Staff list and add (doctor only) | Add staff and sign in with it | The new staff gets in |
| **G4** | Edit, switch off, reset password, delete staff | Switch off while they use the app | They are signed out |

## H. Prescription

The largest part, so it is cut finest. Do not start it before E is solid.

| Phase | Build | Try it | Done when |
|---|---|---|---|
| **H1** | Open or continue a draft from a visit; patient details | Enter age and weight; reopen | Kept; limits refused |
| **H2** | Chief complaints, diagnosis, tests, advice as lines | Add, remove, add the same twice | Matches the web |
| **H3** | Automatic saving with a visible "saved / not saved" state | Switch off the network while typing | Nothing is lost silently |
| **H4** | Medicines: search the catalog or type a name; frequency, duration, instruction | Add several | Same on the web |
| **H5** | Saved lines and saved medicines | Save and reuse | Shared with the web |
| **H6** | Vitals and histories (obstetric history for female patients) | Add and remove each | Listed correctly |
| **H7** | Earlier records of the patient, and follow-up | Open a second visit | Past visits shown; follow-up date right |
| **H8** | Review screen and **Complete** (doctor only) | Complete today's visit; try as staff | Visit completed; staff cannot |
| **H9** | Open, share and save the PDF | Complete, then share to another app | The same PDF as the web |

## I. Release

| Phase | Build | Try it | Done when |
|---|---|---|---|
| **I1** | Check every screen: small and large phones, large text, Bangla, back button, rotation | A walk through the whole app | No cut-off text or dead ends |
| **I2** | App icon, splash, version, app id | Install a fresh build | Looks like the product |
| **I3** | Signed Android build against the real server (HTTPS) | Install on a real phone | Works away from the office network |
| **I4** | Pilot with one doctor and one assistant, fix what they find | One week of real use with agreed rules | They can work without help |

iOS needs a Mac and an Apple developer account. It is left out until you have them.

---

## What you must provide, and when

| Needed | Before | Why |
|---|---|---|
| An Android phone with USB debugging, or an emulator | A2 | Nothing can be tried on a device without it |
| Permission to download each new package | A3 (`dio`), B2 (`flutter_secure_storage`), G2 (`image_picker`), H9 (opening and sharing files) | I ask each time |
| The real app id | I2 | Android now says `com.ghl.doctor_app`, iOS `com.ghl.doctorApp`; it cannot change after publishing |
| A server with HTTPS, and where files are stored | I3 | A phone cannot reach your computer in real use |
| A signing key you keep safely | I3 | Needed for updates later |
| A Bangla speaker to check the words | I1 | |

## Things to know early

1. **A phone cannot use `localhost`.** An emulator reaches your computer at `10.0.2.2`; a real phone needs the computer's network address. The server's `PUBLIC_API_URL` must use the same address, or photos and PDFs will not load.
2. **Plain HTTP** will be allowed in development builds only.
3. **The PDF** is made by the server using the web app, so the web app must be running too.
4. **Previewing a draft** looking like the final paper is not possible in the app. H8 shows a plain review; the real layout appears in the PDF after completing. If you need a true draft preview, the server must make draft PDFs: a separate decision.
5. **No offline use.** Without internet the app shows what failed; it does not queue changes.
6. **Not on the server yet**, so not in these phases: password reset or change, SMS sending, nutritionist form.

## Link to the phase tracker

| Tracker task | Roadmap phases |
|---|---|
| 8.1 Structure, theme, EN/BN | A1 |
| 8.2 API layer and auth | A2 to A4, B1 to B4 |
| 8.3 Profile | G1, G2 |
| 8.4 Patients | D1 to D3 |
| 8.5 Chambers and turns | F1 to F4 |
| 8.6 Schedule and off dates | F1, F5, F6 |
| 8.7 Staff | G3, G4 |
| 8.8 Appointments | C1 to C4, E1 to E6 |
| 8.9 Prescription editor | H1 to H7 |
| 8.10 Prescription view and send | H8, H9 (sending by SMS waits for the server) |
| 8.11 Release build | I1 to I4 |
