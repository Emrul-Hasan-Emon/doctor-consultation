# Admin journey review

Reviewed on 10 December 2026: the admin API (`backend/src/modules/*/controllers/admin-*`), every admin page (`web/src/apps/admin`), the schema, the tests and the running system. Findings are ranked; nothing here has been changed yet.

## What is healthy

- All 17 admin screens load with real data, no errors and no sideways scroll; each loaded in under 0.5 s on the dev machine.
- Backend `tsc` clean, 111 unit tests pass, admin web lint clean. Integration flows exist for booking, chambers, calls, portals and the patient app (run by hand with `npm run test:flows`).
- Every change is written to an audit log and shown on the Activity page; lists are paginated (limit capped at 100); the double-booking guard is a database index.

## The journey, step by step

| Step | What exists | What is missing |
|---|---|---|
| Sign in | Login, refresh, lockout after 5 failures, httpOnly cookies | Change password, forgot password, sign-in history, "sign out everywhere" |
| Dashboard | Counts, today by status, latest bookings, quick actions | Trends, revenue, no-show rate, busiest doctors and chambers, calls today |
| Set up the platform | Specialities, degrees, locations, hospitals, medicines (CSV import) | Medicine delete or deactivate; a seeded medicine list (it is empty on the dev database) |
| Onboard a doctor | Create, edit, reset password, access key, photo and signature, chambers, schedule, off-dates, prescription design | Approval queue for self-registered doctors, document checks (licence), bulk import |
| Onboard a patient | Create, link doctors, join requests approve or reject | Merge duplicate patients, bulk import |
| Run the day | Booking wizard, reschedule, cancel, status, daily schedule, per-chamber bookings, call log of a visit | Waiting list, bulk cancel for a doctor's day off, a view of all online calls |
| Money | The fee is stored on each appointment | Everything else: paid or unpaid, receipts, refunds, daily collection, doctor payouts |
| Oversight | Activity log with filters | Export, alerts, scheduled reports |
| Admin team | One seeded `SUPER_ADMIN` | Create other admins, roles and permissions, a profile page |

## Remaining work, by priority

### P0: do before any real user

1. **No admin account management.** The only admin is the seeded one and its password is the default from `.env.example`; there is no screen or route to change it, add an admin or remove one. `AdminRole` (`SUPER_ADMIN`, `ADMIN`) is stored but never checked anywhere. Build: change password, admin list and create, role guard (`SUPER_ADMIN` only for admin accounts, deletes and settings).
2. **No security headers.** Neither the backend nor the web app sends `X-Frame-Options`, a Content-Security-Policy, HSTS or `nosniff` (the backend also reveals `X-Powered-By: Express`). Add `helmet` to Nest and `headers()` to `next.config.ts`.
3. **Swagger is public** at `/api/docs`, including in production. Switch it off, or protect it, when `NODE_ENV=production`.
4. **Database TLS is not checked:** `DB_SSL=true` sets `rejectUnauthorized: false`. Use the provider's CA certificate.
5. **No CI.** There is no `.github` folder. Add a pipeline that runs backend build, unit tests and flows, web lint and type-check, and both Flutter apps' analyze and test, on every push.

### P1: features that complete the product

6. **Payments and money.** Add payment status and method on appointments, a receipt, refund on cancel, and a daily collection report. This is the largest gap for a real clinic business.
7. **Reports and export.** CSV or Excel export from appointments, patients, doctors and the activity log; reports by doctor, chamber, date range, status and no-shows.
8. **Notifications.** SMS or push for booking confirmation, reminders, reschedule and "your doctor is calling". No SMS provider is wired yet (sign-in codes go to the server log), and a closed patient app cannot ring for a call.
9. **Online consultation overview.** An admin page of all calls (live now, missed, talk time, failures) with the existing per-visit log, plus an admin button to end a stuck live call.
10. **Role-limited admins** (support staff who book but cannot delete or see money), once item 1 exists.
11. **Settings page:** booking window, cancellation rules, ring time, clinic name and logo, SMS templates.
12. **Bulk actions:** cancel or move all of one doctor's bookings on a day off, bulk activate or deactivate, CSV import for doctors and patients.

### P2: optimisation

13. **Missing database indexes.** `appointment` has no index on `chamberId` (the new chamber filter and the per-chamber bookings tab scan the table) and none on `appointmentDate` alone (the admin list with a date filter and no doctor). Add `(chamberId, appointmentDate)` and `(appointmentDate, status)`.
14. **Stale ringing calls.** A call that nobody reads stays `RINGING` in the database until something calls `expireStale`. Add a small scheduled sweep, which also lets the webhook-less setup stay correct.
15. **Dashboard queries.** Cache the counts for 30 to 60 seconds, or add a `/admin/dashboard` endpoint that returns all counts in one query; the page currently makes several requests.
16. **Add a compression and cache policy** to the API (`compression`, `Cache-Control` on option lists such as specialities, degrees and locations).
17. **Large lists:** the filter dropdowns and pickers load 20 to 100 rows; keep server search, but add virtual scrolling or "type to search" hints once there are thousands of doctors.
18. **Route boundaries:** the admin area has no `error.tsx` or `loading.tsx`, so a crash in one page shows the generic Next error and a slow route shows nothing. Add both under `app/admin/(dashboard)/`.

### P3: quality and polish

19. **Tests:** nothing tests the admin web screens. Add Playwright smoke tests for sign-in, create doctor, book, cancel, and call log; turn the integration flows into a CI job with a throwaway database.
20. **Accessibility:** two form fields on Add doctor have no label (found by script). Run an axe pass over the admin screens, and check the dark sidebar contrast.
21. **Bangla:** admin screens are English only; doctors' and patients' names have Bangla fields. Decide whether admin needs a language switch.
22. **Mobile admin:** the shell is responsive but no table has a card layout on a phone.
23. **Docs are stale.** `docs/PHASE_TRACKER.md` was last updated on 7 December and does not list online calls, chamber bookings, the file-storage redesign, the company website or the admin journey items above; `docs/api/admin-api-contract.md` has no calls route. Update both with each change.
24. **Phase 10 (hardening) has not started:** permission-matrix tests per actor, backup and migration runbook, monitoring and error reporting (for example Sentry), structured logs, health endpoint and graceful shutdown.

## Suggested order

1. P0 items 1 to 5 (about 2 to 3 days).
2. Payments (6) and export (7), then notifications (8).
3. Indexes, sweep and dashboard (13 to 15) together; they are small.
4. Calls overview (9) and role-limited admins (10).
5. Tests, accessibility and docs (19 to 23) alongside every step.
