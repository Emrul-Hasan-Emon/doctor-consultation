# Admin API contract

Source of truth for the backend admin routes and the admin web portal. Swagger at `/api/docs` is generated from the code and must match this.

## Conventions
- Base `http://localhost:3001`. All routes below are under `/api/admin/...`, role `ADMIN`, bearer JWT.
- Lists: query `page` (1-based), `limit` (max 100), `search`. Response `{ items: T[], meta: { page, limit, total, totalPages } }`.
- Dates `YYYY-MM-DD` (Asia/Dhaka calendar date). Times `HH:mm:ss` in responses, `HH:mm` or `HH:mm:ss` accepted. Weekday `0=Saturday ... 6=Friday`.
- Mobile accepted as `01XXXXXXXXX`, `8801...`, `+8801...`. Always returned as `01XXXXXXXXX`.
- Bilingual fields are `x` and `xBN`.
- Errors: Nest default `{ statusCode, message, error }`. Validation errors have `message: string[]`. 409 for conflicts, 404 for missing.
- Create returns the full resource (201). Patch returns the full resource (200). Optional body fields may be omitted. Send `null` to clear a nullable field.
- Nested short refs: `Ref = { id, name, nameBN }`.

## Location
- `GET /api/admin/location/divisions` -> `Ref[]` (name, nameBN)
- `GET /api/admin/location/districts?divisionId=` -> `(Ref & { divisionId })[]`

## Speciality `/api/admin/speciality`
- `GET /` list (`search`, `isActive`). `GET /options` -> all active `Ref[]` (not paginated). `GET /:id`. `POST /`. `PATCH /:id`.
- Resource: `{ id, name, nameBN, title, titleBN, value, icon, prescriptionType: GENERAL|NUTRITIONIST|OTHER, isActive, createdAt, updatedAt }`
- Body: `name` (req), `nameBN`, `title`, `titleBN`, `value` (req, unique slug, lowercase letters digits hyphen), `icon`, `prescriptionType` (req), `isActive`.

## Hospital `/api/admin/hospital`
- `GET /` (`search`, `status`, `divisionId`, `districtId`). `GET /options` -> `Ref[]`. `GET /:id`. `POST /`. `PATCH /:id`.
- Resource: `{ id, name, nameBN, alias, aliasBN, phone, email, address, addressBN, description, descriptionBN, banner, icon, status, divisionId, districtId, division: Ref, district: Ref, createdAt, updatedAt }`
- Body: `name` (req, unique), `nameBN`, `alias`, `aliasBN`, `phone`, `email`, `address`, `addressBN`, `description`, `descriptionBN`, `banner`, `icon`, `status`, `divisionId` (req), `districtId` (req, must belong to the division).

## Medicine catalog `/api/admin/medicine`
- `GET /` (`search` matches brand or generic, contains, case-insensitive; `isActive`, `isChronic`). `GET /:id`. `POST /`. `PATCH /:id`.
- `POST /import` body `{ items: MedicineInput[] }` (max 5000). Upsert on `sourceKey`. Response `{ created, updated, skipped, errors: { index, message }[] }`.
- Resource: `{ id, manufacturer, brandName, genericName, strength, dosage, dar, isChronic, isActive, sourceKey, createdAt, updatedAt }`
- Body: `manufacturer` (req), `brandName` (req), `genericName` (req), `strength`, `dosage` (req, form e.g. Tablet), `dar` (req), `isChronic`, `isActive`.
- `sourceKey` = sha1 of lowercase trimmed `brandName|strength|dosage|manufacturer`.

## Doctor `/api/admin/doctor`
- `GET /` (`search` name, nameBN, mobile, email, bmdcCode; `specialityId`, `isActive`).
- `GET /options?search=` -> `{ id, name, nameBN, specialityName }[]` (max 50, active only).
- `GET /:id`, `POST /`, `PATCH /:id`, `POST /:id/reset-password { password }` (204).
- `DELETE /:id` (204): soft-deletes the doctor with their chambers, staff and accounts, ends their sessions and frees the BMDC code. Past appointments and prescriptions stay. 409 while they have scheduled appointments from today, or patients with no other active doctor.
- `GET /:id/patients` (`search`, paginated): items `{ linkId, patientId, name, nameBN, mobile, division: Ref, district: Ref, linkedAt }` (active links only).
- Resource: `{ id, accountId, name, nameBN, mobile, email, profilePic, signatureUrl, degrees, degreesBN, experience, bmdcCode, bmdcExpiryDate, workingAt, workingAtBN, biography, biographyBN, consultationDurationMinutes, defaultFollowUpDays, isActive, accountActive, specialityId, speciality: Ref | null, patientCount, staffCount, chamberCount, createdAt, updatedAt }`. List items omit the long text fields.
- Create body: `name` (req), `nameBN`, `mobile` (req), `email`, `password` (req, min 8), `specialityId`, `degrees`, `degreesBN`, `experience`, `bmdcCode` (unique), `bmdcExpiryDate`, `workingAt`, `workingAtBN`, `biography`, `biographyBN`, `consultationDurationMinutes` (1..240, default 15), `defaultFollowUpDays`, `profilePic`, `signatureUrl`.
- Patch body: same without `password`, plus `isActive` (sets profile and account; deactivating revokes sessions).

## Doctor staff `/api/admin/doctor-staff`
- `GET /` (`doctorId`, `search`, `isActive`). `GET /:id`. `POST /`. `PATCH /:id`. `POST /:id/reset-password { password }` (204). `DELETE /:id` (204, soft delete; the mobile can be used again).
- Resource: `{ id, accountId, doctorId, doctor: Ref, name, nameBN, mobile, email, isActive, createdAt, profilePicUrl, signatureUrl, present, permanent, media, missingDocuments }`. `present` and `permanent` are `{ divisionId, districtId, areaId, subAreaId, address, division, district, area, subArea }`. `signatureUrl` is a ten minute link.
- Create: `doctorId` (req), `name` (req), `nameBN`, `mobile` (req), `email`, `password` (req, min 8), and the `present*` and `permanent*` address fields as for a doctor. Patch: the same without `doctorId` and `password`, plus `isActive`.
- `POST|DELETE /:id/profile-pic` and `/:id/signature` (multipart `file`, JPG, PNG or WebP up to 2 MB; the signature is private). The answer is the staff resource.
- `POST /:id/media` (multipart: `type` and `file`): a document, kept private. `type` is `NID`, `SSC`, `HSC` or `OTHER`. The kind (`IMAGE`, `VIDEO`, `PDF`, `DOC`) is read from the file's first bytes: images, PDF, Word (doc, docx) and video (MP4, WebM) up to 20 MB; anything else is 400. Files of one type pile up. `DELETE /:id/media/:mediaId`.
- `media[]` is `{ id, type, mediaType, fileName, url (ten minute link), createdAt }`. `missingDocuments` lists the required types not uploaded yet: only the national ID is required. The API does not refuse a staff member without it (files cannot ride in the JSON create); the forms ask for it before saving.
- Table `staff_media`: `staffId`, `type`, `mediaType`, `mediaPath`, `mediaUrl`, `fileName` and the usual creator fields. Staff also keep `profilePicPath`, `profilePicUrl`, `signaturePath`, `signatureUrl` and both addresses.

## Join requests `/api/admin/patient-request`
- `GET /?doctorId&approval&page&limit`: patients who asked to join a doctor with the key. `approval` is `PENDING` (default) or `REJECTED`. Item: `{ id, patientId, name, nameBN, mobile, profilePicUrl, doctor: Ref, approval, requestedAt }`.
- `POST /:id/approve` and `POST /:id/reject` (204). 404 for an unknown request, 409 if it was answered already. Approving activates the link; until then the patient is on no list of the doctor and cannot book.
- A doctor has a six character `accessKey` (letters and digits without I, O, 0, 1), shown in the doctor resource. `POST /api/admin/doctor/:id/access-key` makes a new one; the old one stops working.

## Patient `/api/admin/patient`
- `GET /` (`search` name or mobile; `divisionId`, `districtId`, `doctorId` (linked, active), `isActive`).
- `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id` (soft delete, 204; 409 if future scheduled appointments).
- `GET /:id/doctors` (paginated): items `{ linkId, doctorId, name, nameBN, mobile, speciality: Ref | null, isActive, linkedAt }` (active links).
- `PUT /:id/doctors { doctorIds: number[] }` (min 1) sets the active set: adds new links, reactivates old, deactivates others.
- `POST /:id/doctors { doctorId }`, `DELETE /:id/doctors/:doctorId` (409 if it is the last active doctor).
- `POST /:id/photo` (multipart `file`) and `DELETE /:id/photo`: the optional profile picture (`profilePicPath`, `profilePicUrl`).
- Resource: `{ id, accountId, name, nameBN, mobile, profilePicUrl, divisionId, districtId, division: Ref, district: Ref, address, addressBN, isActive, createdByType, doctors: { doctorId, name, nameBN }[] (active), createdAt, updatedAt }`
- Create: `name`, `mobile`, `divisionId`, `districtId` (req), `nameBN`, `address`, `addressBN`, `doctorIds` (req, min 1, unique, all active doctors). Patch: same without `doctorIds`, plus `isActive`.

## Chamber `/api/admin/chamber`
- `GET /` (`doctorId`, `hospitalId`, `chamberType`, `divisionId`, `isActive`, `search`): items have `{ id, name, nameBN, chamberType, doctor: Ref, hospital: Ref | null, division: Ref, district: Ref, address, isActive, openDays: number[] }`.
- `GET /:id` -> full resource with `days`. `POST /`. `PATCH /:id` (basic info only). `PUT /:id/schedule`. `DELETE /:id` (soft delete, 204; 409 if future scheduled appointments).
- `ChamberDay = { weekday: 0..6, isOff: boolean, turns: Turn[] }`, `Turn = { id?, startTime, endTime, maxPatients, maxReportPatients?, slotDurationMinutes?, isActive? }`. Response turns also have `sortOrder`, `slotCapacity` (bookable slots) and `reportSlotCapacity` (serials of the separate report show list). `maxReportPatients`: null means as many as `maxPatients`, 0 none; left out, an existing turn keeps its number. It cannot exceed what fits, or drop below a booked report serial (409). Changing a chamber's `reportSerialMode` from SEPARATE to SHARED is 409 while report serials are upcoming.
- Resource: `{ id, doctorId, doctor: Ref, name, nameBN, chamberType: SELF|HOSPITAL, hospitalId, hospital: Ref | null, divisionId, districtId, division: Ref, district: Ref, address, addressBN, description, descriptionBN, advanceBookingDays, isActive, days: ChamberDay[] (always 7, weekday 0..6, missing days returned as isOff=false with no turns), createdAt, updatedAt }`
- Create: `doctorId`, `chamberType`, `divisionId`, `districtId`, `address` (req), `hospitalId` (req iff HOSPITAL, forbidden for SELF, must be an active hospital), `name`, `nameBN`, `addressBN`, `description`, `descriptionBN`, `advanceBookingDays` (1..365, default 30), `isActive`, `days` (optional, same rules as PUT schedule).
- `PUT /:id/schedule { days: ChamberDay[] }` replaces the schedule in one transaction. Rules: unique weekdays, an `isOff` day has no turns, turns of one day validated with `validateTurns`, `slotDurationMinutes` defaults to the doctor's `consultationDurationMinutes`. A turn with `id` is updated, without is created. Existing turns missing from the payload are deleted if they never had an appointment, otherwise deactivated. A turn that has SCHEDULED appointments from today onward cannot change start, end or slot duration, cannot be deactivated, and cannot get `maxPatients` below the highest booked slot number: respond 409 with a clear message. Marking a day off or removing the day's turns while such appointments exist: 409.

## Schedule `/api/admin/schedule`
- `GET /daily?date=&doctorId=&specialityId=&search=` -> `{ date, weekday, doctors: DailyDoctor[] }`.
  `DailyDoctor = { doctor: Ref & { speciality: Ref | null }, offDate: { id, reason, reasonBN } | null, chambers: { chamber: { id, name, nameBN, chamberType, hospital: Ref | null, address }, isOff: boolean, turns: { turnId, startTime, endTime, fee, slotDurationMinutes, capacity, booked, remaining }[] }[] }`.
  Includes active doctors that have a chamber with turns that weekday, or an off date that day. `booked` counts every appointment that is not cancelled.
- `GET /doctors/:doctorId` -> `{ doctor: Ref & { consultationDurationMinutes }, chambers: ChamberResource[], offDates: OffDate[] (today onward) }`.
- `GET /doctors/:doctorId/off-dates?from=&to=` -> `OffDate[]` where `OffDate = { id, date, reason, reasonBN }`.
- `POST /doctors/:doctorId/off-dates { date, reason?, reasonBN?, cancelAppointments? }`: date must be today or later; 409 if already off; 409 with count if PENDING or CONFIRMED appointments exist that day unless `cancelAppointments: true`, which cancels them with reason "Doctor unavailable" and writes status logs. Returns `OffDate & { cancelledAppointments: number }`.
- `DELETE /doctors/:doctorId/off-dates/:id` (204).

## Appointment `/api/admin/appointment`

In availability and the daily schedule, `booked` counts live appointments and `remaining` counts places that can still be booked: free ones whose time has not passed.

- `GET /` (`from`, `to`, `date`, `doctorId`, `patientId`, `chamberId`, `status`, `search` patient name or mobile; default order date desc, slot asc): items `AppointmentListItem = { id, appointmentDate, slotNumber, reportSerial, slotStartTime, slotEndTime, status, category, fee, patient: { id, name, nameBN, mobile }, doctor: Ref, chamber: { id, name, nameBN, chamberType, hospital: Ref | null }, bookedByType, createdAt }`.
- `GET /summary` -> `{ doctors, patients, hospitals, activeChambers, today: { total, pending, confirmed, inProgress, onHold, completed, cancelled, noShow }, next7Days: number, recent: AppointmentListItem[] (latest 10 by createdAt) }`.
- `GET /availability?doctorId=&chamberId=&from=&to=` (max 31 days) -> `{ days: { date, weekday, isOpen, closedReason: DOCTOR_OFF|CHAMBER_OFF|NO_TURNS|PAST|OUT_OF_WINDOW|null, turns: { turnId, startTime, endTime, fee, slotDurationMinutes, capacity, booked, remaining, report: { capacity, booked, remaining } | null }[] }[] }`. `report` is the separate report show list; null where the chamber shares one list. The daily schedule's turns carry it too.
- `GET /slots?turnId=&date=&visitKind=` (`visitKind=REPORT` shows the report show list of a chamber that keeps one; otherwise the main list) -> `{ turnId, date, reportSerial, slots: { slotNumber, startTime, endTime, status: FREE|BOOKED|PAST, appointment: { id, status, patientName, patientMobile } | null }[] }`.
- `GET /:id` -> `AppointmentListItem & { patientDetails, durationMinutes, doctor/patient/chamber full refs, chamberTurn: { id, startTime, endTime }, cancelledAt, cancelReason, cancelledByType, completedAt, statusLog: { fromStatus, toStatus, actorType, actorId, reason, createdAt }[] }`.
- `POST /` book on behalf: `{ patientId, doctorId, chamberId, turnId, date, slotNumber? }` (first free slot if omitted). Rules: active patient linked (active link) to the doctor; chamber belongs to the doctor and is active; day open, not a doctor off date, not in the past (today: slot must start later than now), within `advanceBookingDays`; turn active and on that weekday; slot within capacity; patient has no other live appointment in the same turn and date (409); slot free (409 "Slot already booked", also when the DB unique index fires). Snapshots slot times, duration and fee. Status log written. All in one transaction.
- `GET /:id/reschedule-quote?chamberId&date` -> `{ allowed, fee, reason }`: the fee the appointment would have after such a move; saves nothing. `fee` is null and `reason` set when the move is not possible on fee grounds.
- `POST /:id/reschedule { chamberId, turnId, date, slotNumber?, reason? }` (PENDING or CONFIRMED only) moves the same appointment to another time of the same doctor and returns it. Every booking rule applies, ignoring the appointment itself; sending the time it already has is a 400. The fee follows the [moving rules](../booking/fee-plans.md#moving-an-appointment). The status stays as it was; a status log row with `fromStatus = toStatus` and the reason `Moved from <date> <time>[: reason]` records it. A started prescription stays with the appointment.
- `POST /:id/cancel { reason? }` (PENDING or CONFIRMED only; 409 once the consultation has started). `PATCH /:id/status { status: CONFIRMED|IN_PROGRESS|ON_HOLD|COMPLETED|NO_SHOW }`: every move is checked against the table in [appointment statuses](../booking/appointment-statuses.md) (CONFIRMED from PENDING, IN_PROGRESS from CONFIRMED or ON_HOLD, ON_HOLD from IN_PROGRESS, COMPLETED from IN_PROGRESS or ON_HOLD, NO_SHOW from CONFIRMED). 409 if IN_PROGRESS is asked before the appointment date, or NO_SHOW before the slot starts (Asia/Dhaka). Appointments booked by an admin, doctor or staff start CONFIRMED; a patient's start PENDING. Each move writes a status log with the admin as actor.

## Prescription templates `/api/admin/prescription-template/:doctorId`
Each route takes an optional `chamberId` query; without it, the design for every chamber that has none of its own.

| Route | Notes |
|---|---|
| `GET` | the design in use: `{ source: "default"\|"doctor"\|"chamber", templateId, layout, printBackground, backgroundUrl, nextBackgroundUrl }` |
| `PUT` | `{ layout, printBackground }`; stored as a new version |
| `POST background?page=first\|next` | multipart `file`, JPG, PNG or WebP up to 2 MB, private; a new version |
| `DELETE background?page=first\|next` | a new version without that image |
| `DELETE` | removes this scope's design (204); completed prescriptions keep theirs |
| `POST copy` | `{ fromDoctorId, fromChamberId?, withBackgrounds }`: takes over what applies there, as a new version |

`layout`: `{ page: { size: A4|A5, offsetX, offsetY }, next: { top, height }, fields: [], columns: [] }`. Lengths are millimetres from the top left, font sizes points. A field is one value at a fixed spot; a column is a stack of sections that continues on later pages from `next.top`. Both may set `font` (`sans`, `serif`, `mono`) and `color`; a column also `headingColor`. A section entry is `{ key, title?, hideTitle?, fontSize?, font?, color?, headingColor? }`, and its values win over the column's. Up to 12 columns, so each section can have its own spot. Shapes: `backend/src/database/interfaces/prescription-layout.ts`.

## Not in this contract (later phases)
Doctor and doctor-staff routes ([doctor API](doctor-api-contract.md)), patient actor routes, patient OTP login.

## Changes: geo, degrees, hospital, doctor
These replace the older location, hospital and doctor shapes above. Swagger (`/api/docs`) has the full DTOs.

- Geo `/api/admin/geo/{division|district|area|sub-area}`: list (`search`, `isActive`, parent ids), `GET /options`, `GET /:id`, `POST`, `PATCH /:id`, `DELETE /:id` (409 while used). Body `{ name, nameBN, isActive, divisionId|districtId|areaId }`: send the direct parent only. `/api/admin/location` is gone.
- Degree `/api/admin/degree`: same as speciality without `prescriptionType`; delete is refused while a doctor has it.
- Hospital: `{ name, nameBN, imagePath, imageUrl, address, addressBN, description, descriptionBN, isActive, divisionId, districtId, areaId, subAreaId }`; `DELETE /:id`; `POST|DELETE /:id/logo`. `status`, `alias`, `phone`, `email`, `banner`, `icon` were removed.
- Doctor: `specialityIds` (first is primary), `degreeIds`, `hospitalIds`, `status` (PENDING|APPROVED|REJECTED|SUSPENDED), `isActive`, `present*` and `permanent*` address fields; list filters `specialityId`, `degreeId`, `hospitalId`, `status`; `POST|DELETE /:id/profile-pic` and `/:id/signature`.
- Image upload: multipart field `file`, JPG, PNG or WebP, at most 2 MB.

## Changes: online consultation and chamber fees
- `chamberType` also accepts `ONLINE` (one per doctor). It has no hospital, division, district or address, and cannot be changed to or from a physical type.
- Fees are per chamber. `fee` is the standard consultation fee (defaults to the doctor's). The plan is `chargesReportFee`, `reportSerialMode: SHARED|SEPARATE` and `feeRules: { kind: CONSULTATION|REPORT, withinValue, withinUnit: DAY|MONTH, fee }[]`, see [fee plans](../booking/fee-plans.md). Resources return all three (list items return `chargesReportFee` and `feeRules`). On `PATCH`, leaving `feeRules` out keeps them and sending it replaces all; switching `chargesReportFee` off without `feeRules` drops the report rules. On `POST` without `feeRules`, a doctor's follow-up fee that differs from the chamber fee becomes a "within 1 month" rule. 400 when charging without a report rule, report rules without charging, a time frame listed twice, or longer than 365 days / 36 months. The chamber field `followupFee` is gone. Schedule turns have no `fee`; availability and daily-schedule turns report the standard `fee`. What a booking costs comes from the plan: ask `GET /admin/appointment/quote`.
- `GET /admin/appointment/quote?doctorId&patientId&chamberId&date` -> `{ date, standardFee, lastConsultation: { appointmentId, date } | null, consultation, report }`, the last two being `{ allowed, fee, window: { value, unit } | null, reason }`. 404 for a chamber that is not the doctor's, 400 for a patient not linked to the doctor.
- `POST /admin/appointment` takes `visitKind: CONSULTATION|REPORT` (default CONSULTATION) and charges from the plan; 409 with the reason when a report show is not allowed. Appointments return `visitKind`, `feeWindow` and `referenceAppointmentId`. Reschedule does not take `visitKind`; how the fee changes on a move is in [fee plans](../booking/fee-plans.md).
- A chamber with scheduled appointments from today cannot be deactivated (409), as its hours would otherwise be free to give away.
- A doctor's active turns may not overlap across chambers or online on the same weekday (409 naming the clash). Checked on schedule save, create and reactivation.

## Activity log

`GET /api/admin/activity` lists the audit log, newest first: who did what and when. Filters: `area` (`appointments`, `sign_in`, `prescriptions`, `people`, `clinic`, `catalog`), `entityType`, `entityId`, `action` (exact, such as `appointment.status`), `actorType` with `actorId`, `doctorId` (what concerns that doctor: their own and their staff's actions, work done for them, their appointments), `from` and `to` (Dhaka dates, both days included), `search` (actor name, action, record type or the saved details), `page`, `limit`.

Item: `{ id, at, actor: { type, id, name }, onBehalfOfDoctorId, action, label, detail, entityType, entityId, ip, changes, appointment }`. `label` and `detail` say it in words ("Confirmed the appointment", "Pending to Confirmed"). For an appointment, `appointment` has `{ id, date, startTime, patientId, patientName, doctorId, doctorName }`.

What is recorded: every appointment step (booked, moved with the fee change, confirmed, started, put on hold, resumed, completed, cancelled with its reason, no show), prescriptions, sign in, sign out, failed sign in and a lock after five failures, and changes to doctors, staff, patients, chambers, schedules, days off and catalog records.

## Admin accounts `/api/admin/admin-user` (super admin only)

An admin has a role: `SUPER_ADMIN` or `ADMIN`. Everything else in this contract is open to both; these routes answer 403 to a plain `ADMIN`. `/auth/admin/me` and the login answer carry `role`.

| Route | What it does |
| --- | --- |
| `GET /` | Page of admins. Query: `search` (name, mobile, email), `role`, `isActive`, `page`, `limit`. |
| `GET /:id` | One admin. |
| `POST /` | Create: `firstName`, `lastName?`, `mobile`, `email?`, `password` (10 or more characters, a letter and a digit), `role`. 409 when the mobile or email is taken. |
| `PATCH /:id` | Edit name, contact, `role`, or `isActive` (switching off ends their sessions). |
| `POST /:id/reset-password` | `{ password }`, same rule. Ends their sessions. 204. |
| `DELETE /:id` | Soft delete, ends their sessions. 204. |

Safeguards: you cannot switch off, demote or delete yourself (400), and the last active super admin cannot be removed or lowered (409).

`POST /api/auth/admin/change-password` `{ currentPassword, newPassword }` for the signed-in admin: 400 when the current password is wrong, the new one is the same or too weak; 204 and every session of the account ends, so sign in again.

## Security headers

The API sends helmet's headers and no `X-Powered-By`. `/api/docs` is off when `NODE_ENV=production` unless `SWAGGER_ENABLED=true`. The web app sends a CSP, `X-Frame-Options: DENY`, HSTS, `nosniff`, a referrer policy and a permissions policy (`next.config.ts`). `DB_SSL=true` now checks the server certificate; give `DB_SSL_CA` (path or PEM) for a private authority, or `DB_SSL_INSECURE=true` to skip the check on a private network.

## Online calls `/api/admin/call`

| Route | What it does |
| --- | --- |
| `GET /` | Page of all calls, newest first, with doctor and patient names. Query: `status`, `kind`, `doctorId`, `from`, `to` (Bangladesh days), `search`, `page`, `limit`. |
| `GET /overview` | `live`, `today`, `answeredToday`, `missedToday`, `otherToday`, `talkSecondsToday`, `answerRate`. |
| `POST /:id/end` | Ends a call that is ringing or in progress (end reason `ADMIN_ENDED`). 409 when it is over already. Audited. |
| `GET /appointment/:id` | The log of one visit. |

## Reports and exports `/api/admin/report`

`GET appointments.csv`, `patients.csv`, `doctors.csv` and `activity.csv` take the same query as the matching list and return every matching row as UTF-8 CSV with a byte order mark (at most 20,000 rows; 400 asks to narrow the filters). Cells that start like a formula are prefixed with `'`.

`GET appointments/summary?from&to&doctorId` (at most 366 days) returns `totals`, `byDoctor` and `byDay` with `total`, `completed`, `cancelled`, `noShow`, `open` and `fees` (fees of completed visits). `appointments/summary.csv` is the per-doctor table.

## Bulk actions `/api/admin/bulk`

`POST cancel-day` `{ doctorId, date, chamberId?, reason?, dryRun? }` cancels the doctor's PENDING, CONFIRMED and ON_HOLD bookings of that day, each through the normal cancel (history, payment refund). With `dryRun` it only lists them. Answers `matched`, `cancelled`, `items` and `failed`.

`POST set-active` `{ kind: 'doctor' | 'patient', ids (1 to 100), isActive }` switches many on or off, each through the normal update (sign-in ends or returns). Answers `requested`, `done` and `failed`.

Unanswered ringing calls are marked missed by a background sweep every 30 seconds, and the appointment table has indexes on `(chamberId, appointmentDate)` and `(appointmentDate, status)`.

## Settings `/api/admin/settings`

`GET` (any admin) returns `clinicName` and `callRingSeconds`. `PATCH` (super admin) changes them: name 1 to 80 characters, ring time 15 to 120 seconds. Stored in `app_setting`; the environment value `CALL_RING_SECONDS` is only the default.
