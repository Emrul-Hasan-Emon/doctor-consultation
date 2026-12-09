# Patient app redesign: database plan

## 1. `patient` (existing table, new columns)
| Column | Type | Notes |
|---|---|---|
| `gender` | enum `MALE`, `FEMALE`, `OTHER`, null | Pre-fills the prescription |
| `dateOfBirth` | date, null | Age is computed, never stored |
| `heightCm` | numeric(5,1), null | |
| `weightKg` | numeric(5,1), null | |
| `bloodGroup` | varchar(5), null | A+, A-, B+, B-, AB+, AB-, O+, O- |
| `divisionId`, `districtId` | now nullable | A patient who registers with an OTP has no address yet |

The mobile number stays on `user_account` and cannot be changed by the patient.
A patient registered by OTP starts with `name` = their mobile number; the app asks them to complete the profile.

## 2. `medical_document` (new)
| Column | Type | Notes |
|---|---|---|
| `id`, audit columns, `deletedAt` | from `AppBaseEntity` | creator type and id say who uploaded it |
| `patientId` | int, indexed | owner |
| `doctorId` | int, null, indexed | the doctor it was given for |
| `appointmentId` | int, null, indexed | set when attached to a booking |
| `kind` | enum `IMAGE`, `PDF` | |
| `title` | varchar(255), null | |
| `filePath` | varchar(512) | private storage key; links are signed and short-lived |
| `mimeType`, `sizeBytes` | varchar, int | image max 2 MB, PDF max 10 MB |

Indexes: `(patientId, id)` for the patient's own list, `(patientId, doctorId, id)` for a doctor's view of a patient, `(appointmentId)`.
A patient removing a document soft-deletes it (`deletedAt`); the file is removed from storage.

## 3. `diagnosis` (prescriptions)
- Drop the unique index on `appointmentId` (was one prescription per appointment).
- Add `sequence` int, default 1. Unique `(appointmentId, sequence)`.
- At most 3 prescriptions per appointment (constant in the service).

## Update: the document bag

A patient should never upload the same file twice. Documents now live in the patient's bag and are **shared** with bookings.

- `medical_document` (changed): belongs to the patient only. `doctorId` and `appointmentId` are gone. New: `description` (varchar 1000), `contentHash` (SHA-256, index with `patientId`, so the same file is reused, not stored again). Soft-deleted rows keep their file.
- `appointment_document` (new): `appointmentId`, `documentId`, audit columns, soft delete. Unique on (`appointmentId`, `documentId`) where `deletedAt` is null. A doctor reads a document only through a row here that points at one of their own bookings.
- Migration `1797200000000-DocumentBag` copies every existing `appointmentId` into `appointment_document`.
- Prescriptions are not copied: completed rows of `diagnosis` are listed in the bag by a query, so there is one source of truth. `GET patient/document/bag` merges both, newest first, with a cursor `<time>|<source>|<id>`.
- Deleting a document soft-deletes it and all its shares (it vanishes for every doctor). Unsharing from one booking soft-deletes only that share. Nothing is hard-deleted.
