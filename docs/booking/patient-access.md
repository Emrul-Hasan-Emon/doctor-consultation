# Patient access: web and app

Written 7 December 2026.

## What a patient can do

1. Sign in with their mobile number and a code.
2. Choose a doctor (only when linked to more than one).
3. See that doctor's chambers, free days and turns, and the fee of the visit before booking.
4. Ask for an appointment. It waits as **Pending** until the clinic confirms it.
5. See their appointments and cancel one that has not started.

## Rules

- Only a patient already added by a clinic or the admin can sign in. There is no self sign up.
- The answer to "send me a code" is the same for every number.
- A code works once, for 5 minutes, after at most 5 tries. A new code can be asked for once a minute.
- A patient books only with the doctor chosen at sign in, and can switch doctor on the My doctor page. Everything on screen then belongs to the new doctor.
- The doctor and the patient are never sent by the screen: they come from the token.

## Web portal (`/patient`)

| Page | Use |
|---|---|
| Login | Mobile, then code. |
| Home | The chosen doctor and the next appointments. |
| My doctor | Choose or switch doctor. |
| My appointments | Upcoming and past, a row opens the appointment. |
| Book appointment | Chamber, visit type with its fee, day, turn. |
| Appointment | Details, history, cancel. |
| Profile | Own details. Changes go through the clinic. |

Code: `web/src/apps/patient`, `web/src/app/patient`. The shared proxy (`web/src/shared/server/session.ts`) gained a sign in route name (`loginRoute`), an `exchange` call for choosing a doctor (the refresh token stays in its cookie) and forwards calls that need no session, such as asking for a code.

## Backend

`auth/services/patient-auth.service.ts` (codes), `auth-core.service.ts` (`loginPatient`, `selectDoctor`), `appointment/services/patient-appointment.service.ts`, `doctor/services/patient-doctor.service.ts`, `chamber/services/patient-chamber.service.ts`, `patient/services/patient-patient.service.ts`, `shared/sms/sms.service.ts`. Tests: the "Patient sign in and booking" section of `backend/test/booking-flows.mjs`.
