# Patient API contract

Written 7 December 2026. Base path `/api`. Swagger shows the same at `/api/docs`.

## Sign in (no password)

A patient signs in with a code sent to the mobile number the clinic registered. Only the hash of the code is stored.

| Call | What it does |
|---|---|
| `POST auth/patient/otp/request` `{mobile}` | Sends a 6 digit code. The answer is `{sent: true, expiresInSeconds}` for every valid number, registered or not, so nobody can look up who is registered. Only a registered, active patient gets a code. One code a minute per number (429 otherwise). |
| `POST auth/patient/otp/verify` `{mobile, code}` | Signs in. A wrong, used or expired code is 401. Five wrong tries lock that code. Returns `{accessToken, refreshToken, expiresIn, user}`. |
| `POST auth/patient/select-doctor` `{doctorId, refreshToken}` | Chooses the doctor to book with. The refresh token is replaced, so the answer has a new pair. The doctor must be one of the patient's linked doctors. |
| `POST auth/patient/refresh` `{refreshToken}` | New pair; the chosen doctor stays. |
| `POST auth/patient/logout` `{refreshToken}` | Ends the session (204). |
| `GET auth/patient/session` | `user`; `doctorId` is the chosen doctor, or `null` when none is chosen yet. |

A patient with exactly one doctor starts with that doctor. A patient with several starts with `doctorId: null` and must call `select-doctor` before booking.

Development: `OTP_ECHO=true` adds `devCode` to the request answer. It is ignored when `NODE_ENV=production`. With no SMS provider yet the code is also written to the API log (`SmsService`).

## Doctors, chambers, profile (need a patient token)

| Call | Answer |
|---|---|
| `GET patient/doctor` | The linked doctors who can take bookings: name, photo, specialities, degrees, working place, biography. |
| `GET patient/doctor/current` | The chosen doctor. 404 until one is chosen. |
| `GET patient/chamber` | Active chambers of the chosen doctor: name, type, hospital, address, standard fee, advance booking days. |
| `GET patient/patient/profile` | Own details, with `profilePicUrl`. |
| `POST patient/patient/photo`, `DELETE patient/patient/photo` | The optional profile picture (multipart `file`). |
| `POST patient/patient/join { key }` | Ask to join a doctor with the six character key. The case and spaces do not matter. Wrong, unused or unavailable keys are all `404 No doctor has this key`; 409 if already with the doctor or already asked. Ten tries a minute. The request is `PENDING` until the doctor or an administrator accepts, and the patient is on none of the doctor's lists until then. Asking again after a refusal is allowed. |
| `GET patient/patient/requests` | Own requests that are waiting or were refused: `{ id, doctor, approval, requestedAt }`. |

## Appointments

| Call | What it does |
|---|---|
| `GET patient/appointment?from&to&date&status&chamberId&page&limit` | Own appointments with any doctor. Newest first, or soonest first when `from` or `date` is given. `patientId`, `doctorId` and `search` are refused. |
| `GET patient/appointment/availability?chamberId&from&to` | Open days and free places of a chamber of the chosen doctor (31 days at most). |
| `GET patient/appointment/slots?turnId&date&visitKind` | Serials of a turn. |
| `GET patient/appointment/quote?chamberId&date` | The fee of a consultation and of a report show for this patient. |
| `POST patient/appointment` `{chamberId, turnId, date, slotNumber?, visitKind?}` | Asks for an appointment. The patient and doctor come from the token; sending `patientId` or `doctorId` is a 400. The status is **Pending** until the clinic confirms. |
| `GET patient/appointment/:id` | One own appointment. Someone else's is 404. |
| `POST patient/appointment/:id/cancel` `{reason?}` | Cancels while Pending or Confirmed. After the consultation started it is 409. |

A chamber or turn of another doctor is 404, so a patient cannot book outside the chosen doctor.

## Not built yet

- Password-free sign in needs a real SMS provider (`SmsService.send`); until then codes go to the log.
- Moving an appointment is not offered to patients: they cancel and book again.
- Prescriptions are not shown to patients.
