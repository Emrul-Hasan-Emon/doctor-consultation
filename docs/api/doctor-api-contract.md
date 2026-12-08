# Doctor API

Routes the doctor portal and app use. Response shapes that also exist for admin (auth response, appointment list item) are the same as in [admin-api-contract.md](admin-api-contract.md).

Every `/api/doctor/*` route takes the bearer token of a doctor or of one of their staff and only ever returns that doctor's data: the doctor id comes from the account, never from the request. An admin token gets 403.

Staff can do what the doctor can, except: manage staff, change the profile or its images, and complete a prescription (403).

## Auth `/api/auth/doctor`

| Route | Body | Returns |
|---|---|---|
| `POST login` | `{ identifier, password }` (mobile or email) | `{ accessToken, refreshToken, expiresIn, user }` |
| `POST refresh` | `{ refreshToken }` | a new pair; the old refresh token stops working |
| `POST logout` | `{ refreshToken }` | 204 |
| `GET me` | | `user`, with `type: "DOCTOR"` and `doctorId` |
| `GET session` | | doctor or staff: `{ accountId, type: "DOCTOR" \| "DOCTOR_STAFF", profileId, name, mobile, email, doctorId }` |

Staff use the same `login`, `refresh`, `logout` and `me` under `/api/auth/doctor-staff`. A staff member who is deactivated or removed, or whose doctor may not sign in, loses access at once.

- A doctor who is deactivated, rejected or suspended cannot sign in, and an open session ends as soon as an admin changes them. A pending doctor can sign in.
- Five failed attempts lock the account for 15 minutes.
- There is no self-service password reset: an admin resets a doctor's, the doctor or an admin resets a staff member's.

## Staff `/api/doctor/doctor-staff`

Doctor only. Another doctor's staff member is a 404.

| Route | Notes |
|---|---|
| `GET /?search&isActive&page&limit`, `GET :id` | the same resource as the [admin API](admin-api-contract.md): contact, photo, signature, addresses, `media[]`, `missingDocuments` |
| `POST /` | `{ name, nameBN?, mobile, email?, password, present*/permanent* address fields? }`, password at least 8 characters |
| `PATCH :id` | `{ name?, nameBN?, mobile?, email?, isActive?, address fields? }`; deactivating ends their sessions |
| `POST|DELETE :id/profile-pic`, `:id/signature` | multipart `file` |
| `POST :id/media`, `DELETE :id/media/:mediaId` | a document: `type` and `file`, as in the admin API |
| `POST :id/reset-password` | `{ password }`, 204 |
| `DELETE :id` | soft delete, 204 |

## Profile

`GET /api/doctor/doctor/profile` returns `{ id, name, nameBN, mobile, email, status, bmdcCode, profilePicUrl, specialities: Ref[], degrees: Ref[] }`.

Only the doctor (not staff) may change it:

| Route | Notes |
|---|---|
| `PATCH /api/doctor/doctor/profile` | `nameBN`, `biography(BN)`, `workingAt(BN)`, `experience`, `consultationDurationMinutes`, `fee`, `followupFee`, present and permanent address |
| `POST` / `DELETE .../profile-pic` | multipart `file`, JPG, PNG or WebP up to 2 MB |
| `POST` / `DELETE .../signature` | the same; private, shown through short-lived links |

Name, mobile, email, BMDC code, specialities, degrees, hospitals, status and commission are the administrator's: sending one is a 400. Fees and visit length apply to new chambers and turns; existing ones keep their own.

## Dashboard

`GET /api/doctor/appointment/summary` returns:

| Field | Meaning |
|---|---|
| `patients` | active patients linked to the doctor |
| `chambers` | active chambers, online included |
| `completedTotal` | all completed appointments |
| `today` | `{ total, pending, confirmed, inProgress, onHold, completed, cancelled, noShow }` |
| `next7Days` | pending or confirmed from tomorrow to +7 days |
| `appointments` | today's appointments in time order |
| `upcoming` | the next five pending or confirmed after today |

Dates are Asia/Dhaka calendar dates.

## Appointments `/api/doctor/appointment`

No route takes a `doctorId` (sending one is a 400). Another doctor's appointment or chamber is a 404.

| Route | Notes |
|---|---|
| `GET /` | admin's filters without `doctorId` (`date`, `from`, `to`, `status`, `patientId`, `chamberId`, `search`, `page`, `limit`), plus `order` = `asc`/`desc` for the days |
| `GET availability?chamberId&from&to` | own chamber, at most 31 days |
| `GET :id` | detail with status log |
| `POST /` | `{ patientId, chamberId, turnId, date, slotNumber? }`; the patient must be on the doctor's list |
| `POST :id/cancel` | `{ reason? }` |
| `PATCH :id/status` | `{ status: "CONFIRMED" | "IN_PROGRESS" | "ON_HOLD" | "COMPLETED" | "NO_SHOW" }`, see [appointment statuses](../booking/appointment-statuses.md) |

Booking, capacity, off-date and status rules are the same code as admin. A doctor who is not approved cannot book.

Fees: `GET quote?patientId&chamberId&date` and `visitKind` on booking work as in the [admin API](admin-api-contract.md), for own chambers and linked patients only. See [fee plans](../booking/fee-plans.md).

Rescheduling: `GET slots?turnId&date&visitKind` lists the serials of an own turn (see [separate report show serials](../booking/fee-plans.md)), `GET :id/reschedule-quote?chamberId&date` gives the fee after such a move, and `POST :id/reschedule { chamberId, turnId, date, slotNumber?, reason? }` moves an appointment that has not started, as in the [admin API](admin-api-contract.md). Staff may do both.

## Patients `/api/doctor/patient`

| Route | Notes |
|---|---|
| `GET /?search&page&limit` | patients with an active link to the doctor |
| `GET :id` | 404 unless linked |
| `POST /` | `{ name, nameBN?, mobile, divisionId, districtId, address?, addressBN? }`, linked to the doctor |
| `POST :id/photo` | multipart `file`: the picture of a patient on the doctor's list (404 otherwise) |

- A response never lists the patient's other doctors. There is no update or delete route.
- A mobile that is already registered is a 409. An existing patient is **not** linked automatically, because that would show their details to any doctor who knows the number: an administrator links them.

## Join requests `/api/doctor/patient-request`

| Route | Notes |
|---|---|
| `GET /?approval&page&limit` | the patients who typed the doctor's key; `PENDING` (default) or `REJECTED` |
| `POST :id/approve`, `POST :id/reject` | 204; another doctor's request is a 404, an answered one a 409. Staff may answer |

The doctor's own six character key is `accessKey` in `GET doctor/profile`; `POST doctor/doctor/access-key` makes a new one (doctor only) and the old one stops working.

## Chambers `/api/doctor/chamber`

Online consultation is a chamber of type `ONLINE`. Bodies and responses are admin's, without `doctorId`. Another doctor's chamber is a 404.

| Route | Notes |
|---|---|
| `GET /` | all own chambers with their 7-day week |
| `GET options` | active ones, short form, for pickers |
| `GET :id`, `POST /`, `PATCH :id`, `DELETE :id` | same rules as admin |
| `PUT :id/schedule` | replaces the week |

Hours cannot overlap across a doctor's chambers and online. A chamber with scheduled appointments from today cannot be deleted or deactivated. A doctor can have one online consultation.

## Schedule `/api/doctor/schedule`

| Route | Notes |
|---|---|
| `GET /` | `{ doctor: { consultationDurationMinutes, fee, followupFee, ... }, chambers, offDates }`, off dates from today |
| `POST off-dates` | `{ date, reason?, reasonBN?, cancelAppointments? }`; 409 while that day has appointments unless `cancelAppointments` |
| `DELETE off-dates/:id` | cancelled appointments are not restored |

Appointments cancelled by a day off record the doctor as the one who cancelled.

## Pickers

- `GET /api/doctor/hospital/options`: active hospitals.
- `GET /api/doctor/geo/{division|district|area|sub-area}/options`: same as admin.

## Prescriptions `/api/doctor/diagnosis`

One per appointment, a draft until completed. Another doctor's is a 404. A completed one never changes (409).

| Route | Notes |
|---|---|
| `POST appointment/:id` | opens the prescription, creating the empty draft; safe to repeat; 409 for a cancelled or no-show visit |
| `GET appointment/:id` | reads it, 404 when none was started |
| `PUT :id` | saves the whole draft: `{ items[], medicines[], followUpDay?, followUpComment?, patientDetails? }` replaces what is stored |
| `POST :id/complete` | doctor only (not staff). Needs at least one item or medicine. Completes the visit in the same transaction, so a future visit is refused. Sets `followUpDate` |
| `POST :id/pdf` | `{ url, generatedAt }`: a 10 minute link to the stored PDF of a completed prescription (409 on a draft), made now if missing. Staff may. 503 if it cannot be made; ask again |
| `POST :id/vitals`, `past-illness`, `drug-history`, `family-history`, `menstrual-history` | one history entry, stored at once |
| `DELETE :id/:type/:rowId` | removes an entry from a draft |
| `GET :id/past` | this patient's earlier entries and completed prescriptions **by this doctor** |
| `GET saved?kind&search`, `POST saved`, `DELETE saved/:id` | own saved complaints, diagnoses, tests, advice |

`items[].kind` is `CHIEF_COMPLAINT`, `DIAGNOSIS`, `LAB_TEST` or `ADVICE`. The response also carries the appointment, the doctor's printed header with a short-lived signature link, and the draft's history. `template` is the design to draw it with (as in the [admin API](admin-api-contract.md), without `source`): a draft follows the current one of the visit's chamber, a completed one keeps the version it was completed with.

## Medicines `/api/doctor/medicine`

`GET /?search` (two letters or more, active catalog, 20 rows), `GET saved`, `POST saved` (updates the same medicine), `DELETE saved/:id`.

## Not built yet

Self-service password reset and change, sending by SMS, the nutritionist form, coded diagnoses.

## Activity log

`GET /api/doctor/activity` is the same list as the admin one (see the admin contract for the filters and the item), limited to what concerns the doctor: their own actions, their staff's, work done for them by admin, and every action on their appointments, patients included. Staff see the same list as their doctor. `doctorId` in the query is ignored.
