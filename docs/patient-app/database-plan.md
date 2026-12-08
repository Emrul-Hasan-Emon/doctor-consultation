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
