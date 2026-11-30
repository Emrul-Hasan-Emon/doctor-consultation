# Phase 7: Doctor web portal

Status: in progress. Sign-in, dashboard, appointments, patients, chambers and schedule are done.

## Goal
Doctors and doctor staff use the same features as the Doctor app from a browser.

## Approach
- Same Next.js app as the admin portal. All pages under `web/src/app/doctor`, login at `/doctor/login`, everything else in the `(dashboard)` group.
- Same backend `api/doctor/...` routes as the mobile app. Doctor staff log in here too and get the same menus (staff management rules per the Phase 2 decision).
- Prescription editor at `/doctor/appointments/[id]/prescribe`, viewer at `.../prescription`.
- Doctor code lives in `src/apps/doctor`. What admin and doctor both need (API client, session, form components, tables, EN/BN fields) goes in `src/shared`, not copied. The doctor portal never imports from the admin one (`web/src/README.md`).
- Sign-in gets its own session, cookies and `/doctor/api` routes (`createSession`), and its gate in `proxy.ts`.
- Do the doctor web portal before the Flutter doctor app, so the API contract is proven first.

## Done
- Sign-in with mobile or email, its own session (cookies limited to `/doctor`), route gate and `/doctor/api` proxy. Routes: [doctor API](../api/doctor-api-contract.md).
- Layout with a sidebar badge for the visits still to be seen today.
- Dashboard: today and next 7 days, completed visits, patients, chambers, today's appointments and the next five.
- The sign-in screen and sidebar layout are shared with admin (`shared/auth`, `shared/layout`).
- Verified over HTTP on a copy of the database (28 checks: roles kept apart, own data only, token rotation, suspension ends a session) and in the browser.
- Appointments: Today, Upcoming, Past and All tabs with search and status filters; detail with history; complete, no-show and cancel; booking own patients.
- Patients: list with search, add, read-only details with their appointments with this doctor.
- Their routes were checked on a copy of the database (39 checks, mostly that one doctor cannot reach another's data). In the browser: booking and cancelling, the patient list and details, and the refused duplicate patient. Marking completed or no-show was checked over the API only.
- Chambers and online consultation: list, create, edit, delete, fees, and the weekly turn editor with overlap warnings. Schedule: the whole week on one view, days off.
- The chamber editor, weekly view and days-off card are shared with admin (`shared/chamber`).
- Their routes were checked on a copy of the database (33 checks). In the browser: the lists, saving the online hours unchanged, adding and removing a day off, and the overlap warning. Creating and deleting a chamber was checked over the API only.
- The other screens are placeholders. The reference portal for ideas is `shukhee-doctor-web`.

## Next
The prescription editor. Staff, medicines and profile screens are also open.
