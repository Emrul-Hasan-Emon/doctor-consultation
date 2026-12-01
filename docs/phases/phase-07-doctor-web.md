# Phase 7: Doctor web portal

Status: in progress. Doctors and their staff can use the portal; the printable prescription is done, PDF and sending are not.

## Goal
Doctors and doctor staff use the same features as the Doctor app from a browser.

## Approach
- Same Next.js app as the admin portal. All pages under `web/src/app/doctor`, login at `/doctor/login`, everything else in the `(dashboard)` group.
- Same backend `api/doctor/...` routes as the mobile app. Doctor staff sign in here too, without the Staff and Profile menus and without completing prescriptions.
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
- Prescriptions: editor, preview, completion and the printable page. See [phase 5](phase-05-prescription.md).
- Medicines: the doctor's own list with usual instructions.
- Profile: practice details, fees, addresses, photo and signature; registration details are read only. Checked over the API (27 checks); on screen, saving unchanged. Uploading an image was checked over the API only.
- Staff: the doctor adds, edits, deactivates, resets passwords and removes. Sign-in asks whether you are the doctor or staff; the session remembers which backend to refresh against.
- Admin can delete doctors and staff.
- Create and sign-in pages start empty each visit (`shared/forms/fresh-on-return.tsx`): Next keeps left pages mounted, which showed the last submitted form again.
- `npm run test:flows` in `backend/` runs 98 checks on a throwaway database: geo, hospital, doctor and staff CRUD, staff sign-in, scheduling rules as admin, doctor and staff, and deletion.
- In the browser: admin doctor, staff, hospital and geo create, edit and delete; overlapping hours; staff management; staff sign-in, a schedule change and a day off.
- The reference portal for ideas is `shukhee-doctor-web`.

## Next
Password change and reset; then PDF and SMS.
