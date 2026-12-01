# Prescription: database design

Every table and field used to write, print and design a prescription. Taken from the running PostgreSQL schema on 1 December 2026.

- Database: PostgreSQL. Schema changes are made with migrations only.
- Code: `backend/src/database/entities/prescription/`.
- Names are `camelCase` columns in `snake_case` tables.

## Contents

1. [How the tables connect](#1-how-the-tables-connect)
2. [Columns every table has](#2-columns-every-table-has)
3. [`diagnosis`: the prescription](#3-diagnosis-the-prescription)
4. [`diagnosis_item`: complaints, diagnoses, tests, advice](#4-diagnosis_item)
5. [`diagnosis_medicine`: prescribed medicines](#5-diagnosis_medicine)
6. [History tables](#6-history-tables)
7. [`doctor_saved_item`](#7-doctor_saved_item)
8. [`doctor_medicine`](#8-doctor_medicine)
9. [`medicine`: the catalog](#9-medicine)
10. [`prescription_template`: designs](#10-prescription_template)
11. [`sms_outbox`](#11-sms_outbox)
12. [Fields in other tables that a prescription uses](#12-fields-in-other-tables)
13. [Value lists (enums)](#13-value-lists)
14. [Rules the database enforces](#14-rules-the-database-enforces)
15. [Rules only the application enforces](#15-rules-only-the-application-enforces)
16. [Columns that exist but are not used yet](#16-not-used-yet)

---

## 1. How the tables connect

```mermaid
erDiagram
    appointment ||--o| diagnosis : "has at most one"
    doctor ||--o{ diagnosis : writes
    diagnosis ||--o{ diagnosis_item : contains
    diagnosis ||--o{ diagnosis_medicine : contains
    diagnosis ||--o{ vitals : records
    diagnosis ||--o{ past_illness : records
    diagnosis ||--o{ drug_history : records
    diagnosis ||--o{ family_history : records
    diagnosis ||--o{ menstrual_history : records
    prescription_template |o--o{ diagnosis : "drawn with"
    doctor ||--o{ prescription_template : designs
    chamber |o--o{ prescription_template : "may override"
    doctor ||--o{ doctor_saved_item : keeps
    doctor ||--o{ doctor_medicine : keeps
    medicine |o--o{ diagnosis_medicine : "copied from"
```

In words:

- One **appointment** can have **one prescription** (`diagnosis`). Never two.
- A prescription has many **lines** (`diagnosis_item`) and many **medicines** (`diagnosis_medicine`).
- **History** entries (blood pressure, past illness and so on) belong to the prescription they were typed on, and also carry the patient, so that they can be shown again at a later visit.
- A **design** (`prescription_template`) belongs to a doctor, and optionally to one chamber.

## 2. Columns every table has

All tables below inherit these. They are not repeated in each table. (`sms_outbox` has them too.)

| Column | Type | Empty allowed | Meaning |
|---|---|---|---|
| `id` | integer, auto number | no | Primary key. |
| `createdAt` | timestamp with time zone | no | When the row was made. |
| `updatedAt` | timestamp with time zone | no | When it was last changed. |
| `deletedAt` | timestamp with time zone | yes | Set instead of deleting ("soft delete"). Used by `prescription_template`; most prescription tables never set it. |
| `createdBy` | integer | yes | Profile id of the person who made it (doctor id, staff id or admin id). |
| `creatorName` | varchar(255) | yes | Their name at that time. |
| `creatorType` | enum | yes | `ADMIN`, `DOCTOR`, `DOCTOR_STAFF` or `PATIENT`. Tells which table `createdBy` points at. |
| `updatedBy` | integer | yes | The same, for the last change. |
| `updaterName` | varchar(255) | yes | |
| `updaterType` | enum | yes | |

These are filled automatically from the signed-in person. They are empty for data made by scripts.

> **Note:** each save of a draft deletes and re-creates its lines and medicines. So for `diagnosis_item` and `diagnosis_medicine`, the "created" values describe the **last save**, not the first time a line was typed.

## 3. `diagnosis`: the prescription

One row per appointment. It starts as an empty draft.

| Column | Type | Empty | Default | Meaning |
|---|---|---|---|---|
| `appointmentId` | integer | no | | The visit. **Unique**, so a visit has one prescription. Points to `appointment.id`. |
| `doctorId` | integer | no | | The doctor who owns it. Points to `doctor.id`. Indexed. Used on every request to keep doctors apart. |
| `status` | enum | no | `DRAFT` | `DRAFT` can be changed. `COMPLETED` can never be changed. |
| `followUpDay` | integer | yes | | Come back after this many days (1 to 365). |
| `followUpDate` | date | yes | | Filled at completion: visit date plus `followUpDay`. |
| `followUpComment` | text | yes | | A note about the follow-up (up to 2000 characters). |
| `completedAt` | timestamp tz | yes | | When the doctor completed it. |
| `templateId` | integer | yes | | The design it was completed with. Empty on a draft, and empty on a completed one that used the built-in design. Points to `prescription_template.id`. |
| `mealInstruction` | jsonb | yes | | Planned for a nutritionist's diet chart: a list of `{ mealType, instruction, duration }`. **Not used yet.** |
| `pdfFileKey` | varchar(1024) | yes | | Planned: where the stored PDF is. **Not used yet.** |
| `pdfGeneratedAt` | timestamp tz | yes | | **Not used yet.** |
| `smsSentAt` | timestamp tz | yes | | **Not used yet.** |
| `textSmsSentAt` | timestamp tz | yes | | **Not used yet.** |

**Delete rules:** the appointment, doctor and template rows cannot be removed from the database while a prescription points at them (`RESTRICT`). Medical records are not deleted.

## 4. `diagnosis_item`

One short line of text on a prescription.

| Column | Type | Empty | Default | Meaning |
|---|---|---|---|---|
| `diagnosisId` | integer | no | | Which prescription. Deleted with it (`CASCADE`). |
| `kind` | enum | no | | `CHIEF_COMPLAINT`, `DIAGNOSIS`, `LAB_TEST` or `ADVICE`. |
| `text` | varchar(500) | no | | The words, for example "Fever for 3 days". Spaces at both ends are removed. |
| `code` | varchar(50) | yes | | Optional code such as an ICD-11 code. Indexed. The screens do not fill it yet. |
| `sortOrder` | integer | no | 0 | Position, in the order the lines were sent. |

Index: (`diagnosisId`, `kind`, `sortOrder`).

Rows are used instead of one block of JSON so that lines can be searched and counted later.

## 5. `diagnosis_medicine`

One medicine on a prescription.

| Column | Type | Empty | Default | Meaning |
|---|---|---|---|---|
| `diagnosisId` | integer | no | | Which prescription. Deleted with it. |
| `sortOrder` | integer | no | 0 | Position on the prescription. |
| `medicineId` | integer | yes | | The catalog medicine it came from. Empty when the doctor typed the name. No database link: the catalog may change freely. |
| `doctorMedicineId` | integer | yes | | **Not used yet.** |
| `brandName` | varchar(255) | no | | Name printed, for example "Napa 500 mg". |
| `genericName` | varchar(1024) | yes | | For example "Paracetamol". |
| `manufacturer` | varchar(255) | yes | | |
| `strength` | varchar(1024) | yes | | For example "500 mg". |
| `dosage` | varchar(100) | yes | | The **form**: Tablet, Syrup and so on. (Not "how much to take".) |
| `dar` | varchar(100) | yes | | Drug registration number. |
| `frequency` | varchar(255) | yes | | Free text, for example "1+0+1". |
| `duration` | varchar(255) | yes | | For example "10 days". |
| `instruction` | varchar(500) | yes | | For example "After meal". |
| `isChronic` | boolean | no | false | Marked as a long-term medicine. |

**Why the names are copied:** if the catalog is corrected later, an old prescription still says exactly what the doctor wrote.

Indexes: `diagnosisId`, `medicineId`.

## 6. History tables

Five tables share these columns:

| Column | Type | Empty | Meaning |
|---|---|---|---|
| `diagnosisId` | integer | no | The prescription it was typed on. Deleted with it. Indexed. |
| `appointmentId` | integer | no | That visit. Copied from the prescription, never taken from the request. |
| `patientId` | integer | no | The patient. Indexed, because earlier records are found by patient. |
| `doctorId` | integer | no | The doctor. |
| `date` | date | no | The day the entry was **typed** (Dhaka date), which may differ from the visit date. |

Unlike lines and medicines, a history entry is **saved the moment it is added**.

### 6.1 `vitals`

| Column | Type | Empty | Meaning |
|---|---|---|---|
| `bloodPressure` | varchar(20) | yes | Text, for example "120/80". |
| `pulseRate` | varchar(20) | yes | |
| `temperature` | varchar(20) | yes | |
| `respiratoryRate` | varchar(20) | yes | |
| `spo2` | varchar(20) | yes | Blood oxygen. |

Values are text, not numbers: the system does not check whether a blood pressure is sensible.

### 6.2 `past_illness`

| Column | Type | Empty | Default | Meaning |
|---|---|---|---|---|
| `illness` | varchar(1000) | no | | The earlier illness. |
| `reportedBy` | enum | no | `PATIENT` | `PATIENT` or `DOCTOR`. The screens always send the default. |

### 6.3 `drug_history`

| Column | Type | Empty | Default | Meaning |
|---|---|---|---|---|
| `drug` | varchar(1000) | no | | A medicine already being taken. |
| `reportedBy` | enum | no | `PATIENT` | As above. |

### 6.4 `family_history`

| Column | Type | Empty | Meaning |
|---|---|---|---|
| `history` | varchar(1000) | no | An illness in the family. |

### 6.5 `menstrual_history`

Offered on screen only when the patient's gender is Female.

| Column | Type | Empty | Meaning |
|---|---|---|---|
| `lmp` | date | yes | Last menstrual period. |
| `edd` | date | yes | Expected delivery date. |
| `menstrualCycle` | enum | yes | `Regular` or `Irregular`. |
| `gravida` | integer | yes | Number of pregnancies (0 to 30). |
| `para` | varchar(50) | yes | Number of births, as written by the doctor. |
| `alc` | varchar(50) | yes | Age of last child. |
| `marriedFor` | varchar(100) | yes | |

At least one field must be filled.

## 7. `doctor_saved_item`

A doctor's own reusable lines ("My list").

| Column | Type | Empty | Meaning |
|---|---|---|---|
| `doctorId` | integer | no | Owner. Removed with the doctor. |
| `kind` | enum | no | `CHIEF_COMPLAINT`, `DIAGNOSIS`, `LAB_TEST` or `ADVICE`. |
| `text` | varchar(500) | no | The words. |

**Unique:** (`doctorId`, `kind`, `text`). Saving the same words twice keeps one row. Removing it deletes the row.

## 8. `doctor_medicine`

A doctor's own medicine list with their usual instructions ("My medicines").

| Column | Type | Empty | Default | Meaning |
|---|---|---|---|---|
| `doctorId` | integer | no | | Owner. |
| `medicineId` | integer | yes | | Catalog medicine, or empty for a typed one. No database link. |
| `brandName` | varchar(255) | yes | | Required by the API, even though the column allows empty. |
| `genericName` | varchar(1024) | yes | | |
| `manufacturer` | varchar(255) | yes | | |
| `strength` | varchar(1024) | yes | | |
| `dosage` | varchar(100) | yes | | Form. |
| `dar` | varchar(100) | yes | | |
| `frequency` | varchar(255) | yes | | Usual frequency. |
| `duration` | varchar(255) | yes | | Usual duration. |
| `instruction` | varchar(500) | yes | | Usual instruction. |
| `isChronic` | boolean | no | false | |

**Unique:** (`doctorId`, `medicineId`). Typed medicines have no `medicineId`, so the application matches them by `brandName`. Saving the same medicine again **updates** it.

Search indexes (trigram) on lower-case `brandName` and `genericName`.

## 9. `medicine`

The shared catalog, managed by the admin.

| Column | Type | Empty | Default | Meaning |
|---|---|---|---|---|
| `manufacturer` | varchar(255) | no | | |
| `brandName` | varchar(255) | no | | |
| `genericName` | varchar(1024) | no | | |
| `strength` | varchar(1024) | yes | | |
| `dosage` | varchar(100) | no | | Form: Tablet, Capsule, Syrup... |
| `dar` | varchar(100) | no | | Registration number. |
| `isChronic` | boolean | no | false | |
| `isActive` | boolean | no | true | Inactive medicines are not offered to doctors. There is no delete: switch it off. |
| `sourceKey` | varchar(64) | yes | | A fingerprint (SHA-1) of lower-case, trimmed `brandName\|strength\|dosage\|manufacturer`. **Unique.** It stops duplicates and lets an import update existing rows. |

Search indexes (trigram) on lower-case `brandName` and `genericName`.

## 10. `prescription_template`

One **version** of a design. Rows are never edited: every save adds a row. The newest row of a doctor (or of a doctor's chamber) is the current design.

| Column | Type | Empty | Default | Meaning |
|---|---|---|---|---|
| `doctorId` | integer | no | | Whose design. |
| `chamberId` | integer | yes | | Empty = for all the doctor's chambers that have none of their own. |
| `layout` | jsonb | no | | The design itself (below). |
| `backgroundPath` | varchar(1024) | yes | | Private file key of the pad image for page 1. |
| `nextBackgroundPath` | varchar(1024) | yes | | The same for later pages. |
| `printBackground` | boolean | no | true | False for pre-printed paper: the image is shown on screen only. |

Index: (`doctorId`, `chamberId`, `id`).

- "Remove design" sets `deletedAt` on all rows of that scope. Completed prescriptions can still read their row.
- Image files are **never deleted**, because old prescriptions still use them.

### 10.1 What is inside `layout`

All lengths are **millimetres from the top left** of the page. Font sizes are **points**.

```json
{
  "page": { "size": "A4", "offsetX": 0, "offsetY": 0 },
  "next": { "top": 58, "height": 198 },
  "fields": [ { "key": "patient.name", "x": 12, "y": 45, "w": 58, "fontSize": 10, "pages": "every" } ],
  "columns": [ { "x": 76, "y": 58, "w": 122, "h": 198, "fontSize": 10.5, "sections": [ { "key": "medicines" } ] } ]
}
```

**`page`**

| Key | Values | Meaning |
|---|---|---|
| `size` | `A4` (210 × 297), `A5` (148 × 210) | Paper. |
| `offsetX` | -30 to 30 | Shifts everything except the background right (negative: left), to suit a printer. |
| `offsetY` | -30 to 30 | Shifts down (negative: up). |

**`next`** (second and later pages)

| Key | Limits | Meaning |
|---|---|---|
| `top` | 0 to 420 | Where columns start. |
| `height` | 20 to 420 | How tall they may be. |

**`fields`** (up to 60): one value at a fixed spot.

| Key | Required | Meaning |
|---|---|---|
| `key` | yes | What to show (list below). |
| `x`, `y` | yes | Position (0 to 420). |
| `w` | yes | Width (1 to 420). |
| `fontSize` | yes | 5 to 48. |
| `pages` | yes | `first`, `every` or `last`. |
| `bold` | no | |
| `align` | no | `left`, `center`, `right`. |
| `color` | no | `#rrggbb`. |
| `font` | no | `sans`, `serif`, `mono`. |
| `text` | no | For `text`: the words. For other fields: a label put before the value, such as "Age". Up to 500 characters. |

Field keys: `doctor.name`, `doctor.nameBN`, `doctor.degrees`, `doctor.specialities`, `doctor.bmdc`, `visit.date`, `patient.name`, `patient.age`, `patient.gender`, `patient.weight`, `patient.height`, `patient.mobile`, `signature`, `text`, `line`.

An empty value prints nothing, not even its label.

**`columns`** (up to 12): a stack of sections that continues onto later pages.

| Key | Required | Meaning |
|---|---|---|
| `x`, `y` | yes | Position on page 1. |
| `w` | yes | Width (15 or more). |
| `h` | yes | Height on page 1 (20 or more). Text beyond it goes to the next page. |
| `fontSize` | yes | 5 to 48. |
| `font`, `color`, `headingColor` | no | Defaults for its sections. |
| `sections` | yes | The sections, top to bottom. |

**`sections`** entries

| Key | Required | Meaning |
|---|---|---|
| `key` | yes | `complaints`, `vitals`, `pastIllness`, `drug`, `family`, `menstrual`, `diagnosis`, `tests`, `medicines`, `advice`, `followUp`. |
| `title` | no | Own heading (up to 100 characters). |
| `hideTitle` | no | Print no heading. |
| `fontSize`, `font`, `color`, `headingColor` | no | Win over the column's. |

A section with nothing to show takes no room.

## 11. `sms_outbox`

Prepared for sending SMS reliably: the request writes a row, a separate worker sends it. **No code writes or reads it yet.**

| Column | Type | Meaning |
|---|---|---|
| `toMobile` | varchar(20) | Receiver. |
| `template` | varchar(100) | Which message. |
| `payload` | jsonb | Values for the message. |
| `status` | enum, default `PENDING` | `PENDING`, `SENT`, `FAILED`. |
| `attempts` | integer, default 0 | Tries so far. |
| `lastError` | varchar(500) | |
| `providerMessageId` | varchar(100) | Id from the SMS company. |
| `sentAt` | timestamp tz | |

Index: (`status`, `createdAt`).

## 12. Fields in other tables

| Table.column | Used for |
|---|---|
| `appointment.patientDetails` (jsonb) | A copy of the patient's details **for this visit**: `fullName`, `mobile`, `gender`, `age`, `weight` (kg), `height` (cm). Edited on the prescription screen. Changing it does not change the patient's profile. |
| `appointment.appointmentDate` | Printed date; completion is refused before it; follow-up is counted from it. |
| `appointment.chamberId` | Picks the chamber's design. |
| `appointment.status` | Cancelled or missed visits cannot have a prescription. Completing a prescription sets `COMPLETED`. |
| `appointment.category` | `NEW` or `FOLLOW_UP`. Always `NEW` today. |
| `doctor.name`, `nameBN`, `bmdcCode`, `degreeIds`, `specialityIds` | Printed header. Read **live**, not copied into the prescription. |
| `doctor.signaturePath` | Signature image (private). |
| `doctor.defaultFollowUpDays` | Stored on the doctor; the prescription screen does not use it yet. |
| `speciality.prescriptionType` | `GENERAL`, `NUTRITIONIST`, `OTHER`. Stored; every doctor gets the general form today. |
| `audit_log` | Records `PRESCRIPTION_COMPLETE`, `PRESCRIPTION_TEMPLATE_SAVE`, `PRESCRIPTION_TEMPLATE_REMOVE` and medicine changes. |

## 13. Value lists

| Name | Values |
|---|---|
| Prescription status | `DRAFT`, `COMPLETED` |
| Line kind | `CHIEF_COMPLAINT`, `DIAGNOSIS`, `LAB_TEST`, `ADVICE` |
| Reported by | `PATIENT`, `DOCTOR` |
| Menstrual cycle | `Regular`, `Irregular` |
| Gender (in `patientDetails`) | `Male`, `Female`, `Other` |
| SMS status | `PENDING`, `SENT`, `FAILED` |
| Prescription type | `GENERAL`, `NUTRITIONIST`, `OTHER` |

## 14. Rules the database enforces

- One prescription per appointment (unique index).
- A doctor cannot have the same saved line twice, or the same catalog medicine twice in their list.
- The catalog cannot hold the same brand, strength, form and manufacturer twice.
- Lines, medicines and history entries cannot exist without their prescription.
- An appointment, doctor or design in use by a prescription cannot be deleted from the database.

## 15. Rules only the application enforces

- A completed prescription never changes.
- Doctors and staff see only their own doctor's records.
- Only the doctor completes; staff may draft.
- No prescription for a cancelled or missed visit.
- At least one line or medicine before completion.
- Length and number limits are checked by the API (the column sizes are a second safety net).

## 16. Not used yet

`diagnosis.mealInstruction`, `pdfFileKey`, `pdfGeneratedAt`, `smsSentAt`, `textSmsSentAt`; `diagnosis_medicine.doctorMedicineId`; `diagnosis_item.code` (accepted by the API, never filled by the screens); the whole `sms_outbox` table.
