# Doctor API

Routes the doctor portal and app use. Response shapes that also exist for admin (auth response, appointment list item) are the same as in [admin-api-contract.md](admin-api-contract.md).

Every `/api/doctor/*` route takes a doctor's (later also their staff's) bearer token and only ever returns that doctor's data: the doctor id comes from the token, never from the request. An admin token gets 403.

## Auth `/api/auth/doctor`

| Route | Body | Returns |
|---|---|---|
| `POST login` | `{ identifier, password }` (mobile or email) | `{ accessToken, refreshToken, expiresIn, user }` |
| `POST refresh` | `{ refreshToken }` | a new pair; the old refresh token stops working |
| `POST logout` | `{ refreshToken }` | 204 |
| `GET me` | | `user`, with `type: "DOCTOR"` and `doctorId` |

- A doctor who is deactivated, rejected or suspended cannot sign in, and an open session ends as soon as an admin changes them. A pending doctor can sign in.
- Five failed attempts lock the account for 15 minutes.
- There is no password reset for doctors yet: an admin resets it.

## Profile

`GET /api/doctor/doctor/profile` returns `{ id, name, nameBN, mobile, email, status, bmdcCode, profilePicUrl, specialities: Ref[], degrees: Ref[] }`.

## Dashboard

`GET /api/doctor/appointment/summary` returns:

| Field | Meaning |
|---|---|
| `patients` | active patients linked to the doctor |
| `chambers` | active chambers, online included |
| `completedTotal` | all completed appointments |
| `today` | `{ total, scheduled, completed, cancelled, noShow }` |
| `next7Days` | scheduled from tomorrow to +7 days |
| `appointments` | today's appointments in time order |
| `upcoming` | the next five scheduled after today |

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
| `PATCH :id/status` | `{ status: "COMPLETED" | "NO_SHOW" }` |

Booking, capacity, off-date and status rules are the same code as admin. A doctor who is not approved cannot book.

## Patients `/api/doctor/patient`

| Route | Notes |
|---|---|
| `GET /?search&page&limit` | patients with an active link to the doctor |
| `GET :id` | 404 unless linked |
| `POST /` | `{ name, nameBN?, mobile, divisionId, districtId, address?, addressBN? }`, linked to the doctor |

- A response never lists the patient's other doctors. There is no update or delete route.
- A mobile that is already registered is a 409. An existing patient is **not** linked automatically, because that would show their details to any doctor who knows the number: an administrator links them.

## Chambers `/api/doctor/chamber`

Online consultation is a chamber of type `ONLINE`. Bodies and responses are admin's, without `doctorId`. Another doctor's chamber is a 404.

| Route | Notes |
|---|---|
| `GET /` | all own chambers with their 7-day week |
| `GET options` | active ones, short form, for pickers |
| `GET :id`, `POST /`, `PATCH :id`, `DELETE :id` | same rules as admin |
| `PUT :id/schedule` | replaces the week |

Hours cannot overlap across a doctor's chambers and online. A chamber with scheduled appointments from today cannot be deleted. A doctor can have one online consultation.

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

## Not built yet

Doctor staff sign-in, password reset, and the doctor routes for medicines, staff, profile edit and prescriptions.
