# Prescription: API guidelines and business logic

For developers of the web portal, the mobile apps and the backend. Status codes and messages here were produced by running the cases against a copy of the database on 1 December 2026.

Related: [database design](01-database-design.md), [test cases](03-guide-and-test-cases.md). Live reference: Swagger at `http://localhost:3001/api/docs`.

## Contents

1. [General guidelines](#1-general-guidelines)
2. [Who may do what](#2-who-may-do-what)
3. [The life of a prescription](#3-the-life-of-a-prescription)
4. [Business rules](#4-business-rules)
5. [Prescription routes](#5-prescription-routes)
6. [History routes](#6-history-routes)
7. [Saved lines](#7-saved-lines)
8. [Medicines (doctor)](#8-medicines-doctor)
9. [Medicine catalog (admin)](#9-medicine-catalog-admin)
10. [Design templates (admin)](#10-design-templates-admin)
11. [Errors](#11-errors)
12. [Guidelines for client developers](#12-guidelines-for-client-developers)
13. [Guidelines for backend developers](#13-guidelines-for-backend-developers)

---

## 1. General guidelines

| Topic | Rule |
|---|---|
| Base address | `http://localhost:3001/api` in development. |
| Format | JSON. File uploads use `multipart/form-data` with the field `file`. |
| Sign in | `Authorization: Bearer <access token>`. |
| Unknown fields | Refused with 400 (`property x should not exist`). Send only documented fields. |
| Dates | `YYYY-MM-DD`, meaning a calendar day in **Asia/Dhaka**. |
| Times of events | ISO timestamps with time zone. |
| Ids | Whole numbers. |
| Ownership | The doctor is always taken from the signed-in account. Never send a doctor id to a doctor route. |
| Not yours | Another doctor's record answers **404**, not 403, so its existence is not revealed. |
| Rate limit | Sign-in is limited to 10 tries a minute per address; other requests have a general limit. |

## 2. Who may do what

| Action | Doctor | Doctor's staff | Admin | Patient |
|---|---|---|---|---|
| Open, read, edit a draft | yes | yes | no | no |
| Add or remove history entries | yes | yes | no | no |
| **Complete** a prescription | yes | **no (403)** | no | no |
| See earlier records of a patient | yes | yes | no | no |
| Manage saved lines and own medicines | yes | yes | no | no |
| Search the medicine catalog | yes | yes | no | no |
| Manage the medicine catalog | no | no | yes | no |
| Design prescription templates | no | no | yes | no |

- A staff member acts for one doctor. If the staff member is switched off or removed, or the doctor may no longer sign in, access stops at the next request.
- Admins cannot yet **read** prescriptions (`/api/admin/diagnosis` has no routes).

## 3. The life of a prescription

```mermaid
stateDiagram-v2
    [*] --> None
    None --> Draft : open (visit not cancelled or missed)
    Draft --> Draft : save, add history
    Draft --> Completed : doctor completes (visit date reached)
    Completed --> [*]
```

| State | Can be edited | Design used | Signature printed |
|---|---|---|---|
| Draft | yes | the current one | no; "Draft, not valid" is printed across the page |
| Completed | **never** | the one saved at completion | yes |

There is no "reopen", "amend" or "delete" for a completed prescription.

### What completion does, in one transaction

1. Locks the draft so two requests cannot complete it together.
2. Checks the visit belongs to the doctor and is not cancelled or missed.
3. Requires at least one line (complaint, diagnosis, test, advice) **or** one medicine.
4. If the visit is `CONFIRMED`, starts it (refused before the visit date), then marks it `COMPLETED`. An `IN_PROGRESS` or `ON_HOLD` visit is marked `COMPLETED` directly. A `PENDING` visit has no prescription.
5. Stores the design in use (`templateId`).
6. Sets `status = COMPLETED`, `completedAt`, and `followUpDate` (visit date + `followUpDay`).
7. Writes an audit record.

If any step fails, nothing changes: the prescription stays a draft and the visit keeps its status.

## 4. Business rules

### 4.1 Opening
- A visit has at most one prescription. Opening again returns the same one (safe to repeat, also from two tabs at once).
- A **cancelled** or **missed** visit cannot get a prescription (409).
- A visit already marked completed by hand **can** still get one and complete it.
- A future visit can be opened and drafted; it cannot be completed yet.

### 4.2 Saving
- `PUT` replaces **all** lines and medicines with what is sent. Send the whole draft every time.
- `followUpDay` and `followUpComment` are also replaced: omit them or send `null` to clear.
- `patientDetails` is replaced only when sent. It is stored on the appointment.
- Texts are trimmed before they are checked, so only spaces counts as empty. Empty optional medicine fields are stored as null.
- A catalog `medicineId`, when given, must exist. Names are still copied from the request.
- Saving is refused when completed (409), or when the visit was cancelled or missed (409).

### 4.3 History
- Stored immediately, one entry per request, and dated with today's Dhaka date.
- At least one field must have a value.
- Only drafts accept additions or removals, and not when the visit was cancelled or missed (409).
- Visit, patient and doctor ids come from the prescription, never from the request.

### 4.4 Earlier records
- Only what **this doctor** recorded for **this patient**. Records from other doctors are never shown.
- Up to 20 entries of each history kind (from any other prescription, finished or not) and up to 10 earlier **completed** prescriptions, newest first.

### 4.5 Which design applies
1. The design of the visit's chamber, if it has one.
2. Otherwise the doctor's design.
3. Otherwise the built-in design.

A draft always follows the current answer. A completed prescription keeps the version stored at completion, even if the design is later changed or removed.

**Not locked:** the doctor's name, degrees, specialities, BMDC number and signature are read from the doctor's profile every time, also for old prescriptions.

### 4.6 Files
- Signatures and pad images are **private**. Responses carry links that expire after **10 minutes**. Do not store them; ask again.
- Accepted images: JPG, PNG, WebP, at most 2 MB. The type is judged by the file's content, not its name. SVG is refused.

## 5. Prescription routes

All under `/api/doctor/diagnosis`. Doctor or staff unless said.

### 5.1 `POST appointment/:appointmentId` — open
Creates the empty draft if needed and returns the prescription. Answers **200**.

| Case | Status | Message |
|---|---|---|
| OK (new or existing) | 200 | |
| Unknown or another doctor's visit | 404 | Appointment not found |
| Cancelled or missed visit | 409 | This appointment was cancelled or missed, so it has no prescription |

### 5.2 `GET appointment/:appointmentId` — read

| Case | Status | Message |
|---|---|---|
| OK | 200 | |
| Never opened, or not yours | 404 | Prescription not found |

**Response**

```json
{
  "id": 12,
  "status": "DRAFT",
  "completedAt": null,
  "followUpDay": 7,
  "followUpDate": null,
  "followUpComment": null,
  "appointment": { "id": 40, "appointmentDate": "2026-12-01", "patient": {}, "chamber": {}, "patientDetails": {} },
  "doctor": { "name": "", "nameBN": null, "bmdcCode": null, "specialities": [], "degrees": [], "signatureUrl": null },
  "template": { "templateId": null, "layout": {}, "printBackground": true, "backgroundUrl": null, "nextBackgroundUrl": null },
  "items": [ { "kind": "DIAGNOSIS", "text": "Viral fever", "code": null } ],
  "medicines": [ { "medicineId": null, "brandName": "Napa 500 mg", "frequency": "1+0+1", "duration": "5 days", "instruction": "After meal", "isChronic": false } ],
  "history": { "vitals": [], "pastIllness": [], "drug": [], "family": [], "menstrual": [] }
}
```

(Objects shown as `{}` are shortened here.)

### 5.3 `PUT :id` — save the draft

```json
{
  "items": [ { "kind": "CHIEF_COMPLAINT", "text": "Fever for 3 days" } ],
  "medicines": [ { "brandName": "Napa 500 mg", "frequency": "1+0+1", "duration": "5 days", "instruction": "After meal" } ],
  "followUpDay": 7,
  "followUpComment": "Come earlier if fever rises",
  "patientDetails": { "fullName": "Arif Mahmud", "gender": "Male", "age": 42, "weight": 70.5, "height": 170 }
}
```

| Field | Required | Limits |
|---|---|---|
| `items` | yes (may be empty) | up to 100 |
| `items[].kind` | yes | one of the four kinds |
| `items[].text` | yes | 1 to 500 characters |
| `items[].code` | no | up to 50 |
| `medicines` | yes (may be empty) | up to 50 |
| `medicines[].brandName` | yes | 1 to 255 |
| `medicines[].medicineId` | no | must exist in the catalog |
| `medicines[].genericName`, `strength` | no | up to 1024 |
| `medicines[].manufacturer`, `frequency`, `duration` | no | up to 255 |
| `medicines[].dosage`, `dar` | no | up to 100 |
| `medicines[].instruction` | no | up to 500 |
| `medicines[].isChronic` | no | true or false |
| `followUpDay` | no | whole number 1 to 365 |
| `followUpComment` | no | up to 2000 |
| `patientDetails.fullName` | yes, when `patientDetails` is sent | 1 to 255 |
| `patientDetails.gender` | no | `Male`, `Female`, `Other` |
| `patientDetails.age` | no | whole number 0 to 150 |
| `patientDetails.weight` | no | 0 to 500 (kg) |
| `patientDetails.height` | no | 0 to 300 (cm) |
| `patientDetails.mobile` | no | up to 20 |

| Case | Status | Message |
|---|---|---|
| OK | 200 | returns the whole prescription |
| Not found or not yours | 404 | Prescription not found |
| Completed | 409 | A completed prescription cannot be changed |
| Visit cancelled or missed | 409 | This appointment was cancelled or missed, so it has no prescription |
| Unknown catalog id | 400 | Medicine not found in the catalog |
| A limit broken | 400 | a list, for example `items.0.text must be shorter than or equal to 500 characters` |

A `text`, `brandName` or `fullName` of only spaces is refused: for example `items.0.text should not be empty`. The same applies to saved lines, history entries and catalog medicines.

### 5.4 `POST :id/complete` — doctor only
No body.

| Case | Status | Message |
|---|---|---|
| OK | 200 | |
| Staff | 403 | Not allowed for this account type |
| Not yours | 404 | Prescription not found |
| Nothing prescribed (history alone does not count) | 400 | Add a complaint, diagnosis, medicine, test or advice first |
| Visit date not reached | 409 | Cannot complete an appointment before its date |
| Already completed | 409 | A completed prescription cannot be changed |

### The PDF: `POST :id/pdf` — doctor and staff

Answers `{ url, generatedAt }`. The link works for 10 minutes.

| Case | Status | Message |
|---|---|---|
| OK | 200 | |
| Not yours | 404 | Prescription not found |
| Still a draft | 409 | Only a completed prescription has a PDF |
| The browser or web page failed | 503 | The PDF could not be made. Try again in a moment. |

- It is made once, right after completion, without delaying the answer. A failure there does not undo the completion; the next request tries again.
- The file is kept as it was first made, so a later change of the doctor's name or signature does not alter it.
- It always shows the pad image and leaves out the printer offsets: it is a document, not a print job for a pre-printed pad.
- The server opens the web app's `/print/prescription` page in its own Chrome or Edge and hands it the data. Settings: `WEB_URL`, and `CHROME_PATH` if the browser is not in the usual place.

### 5.5 `GET :id/past` — earlier records

Returns `{ vitals[], pastIllness[], drug[], family[], menstrual[], prescriptions[] }`, where each prescription is `{ appointmentId, date, diagnoses[], medicines[] }`. 404 if the prescription is not yours.

## 6. History routes

All under `/api/doctor/diagnosis/:id`. Answer **201** with the stored row.

| Route | Body |
|---|---|
| `POST vitals` | `bloodPressure?`, `pulseRate?`, `temperature?`, `respiratoryRate?`, `spo2?` (each up to 20) |
| `POST past-illness` | `illness` (required, up to 1000), `reportedBy?` |
| `POST drug-history` | `drug` (required, up to 1000), `reportedBy?` |
| `POST family-history` | `history` (required, up to 1000) |
| `POST menstrual-history` | `lmp?`, `edd?` (real calendar dates), `menstrualCycle?`, `gravida?` (0 to 30), `para?`, `alc?`, `marriedFor?` |
| `DELETE :type/:rowId` | `type` is one of the five names above. Answers **204**. |

| Case | Status | Message |
|---|---|---|
| Nothing filled | 400 | Fill in at least one field |
| Not a date, or a day that does not exist (2026-02-30) | 400 | lmp must be a real date written YYYY-MM-DD |
| Unknown entry | 404 | Entry not found |
| Unknown type in the address | 400 | Validation failed (enum string is expected) |
| Completed | 409 | A completed prescription cannot be changed |

## 7. Saved lines

| Route | Notes |
|---|---|
| `GET /api/doctor/diagnosis/saved?kind=&search=` | Own lines, A to Z, up to 200. `search` ignores capitals. |
| `POST /api/doctor/diagnosis/saved` `{ kind, text }` | 201. Saving the same words again returns the existing one. |
| `DELETE /api/doctor/diagnosis/saved/:id` | 204. Another doctor's: 404 "Saved item not found". |

## 8. Medicines (doctor)

| Route | Notes |
|---|---|
| `GET /api/doctor/medicine?search=` | Active catalog medicines whose brand **or** generic name contains the words. Fewer than 2 characters returns an empty list. Up to 20. |
| `GET /api/doctor/medicine/saved` | Own list, up to 200. |
| `POST /api/doctor/medicine/saved` | Same shape as a prescription medicine. The same medicine is updated, not duplicated. 201. |
| `DELETE /api/doctor/medicine/saved/:id` | 204. 404 "Saved medicine not found". |

## 9. Medicine catalog (admin)

All under `/api/admin/medicine`.

| Route | Notes |
|---|---|
| `GET /?search=&isActive=&isChronic=&page=&limit=` | Paginated, newest first. |
| `GET :id` | |
| `POST /` | `manufacturer`, `brandName`, `genericName`, `dosage`, `dar` required; `strength?`, `isChronic?`, `isActive?`. |
| `PATCH :id` | Any of the same. Required ones cannot be set to null. |
| `POST import` | `{ items: [...] }`, up to 5000. Each item is checked alone. Returns `{ created, updated, skipped, errors: [{ index, message }] }`. 200. |

- Two medicines are "the same" when brand, strength, form and manufacturer match (ignoring capitals and outer spaces). Creating a duplicate: 409 "A medicine with the same brand, strength, dosage and manufacturer already exists".
- Import updates existing ones, skips unchanged ones and repeated rows (the first wins), and never deletes.
- There is no delete. Set `isActive: false`.

## 10. Design templates (admin)

All under `/api/admin/prescription-template/:doctorId`, with an optional `?chamberId=`.

| Route | Notes |
|---|---|
| `GET` | `{ source: "default"\|"doctor"\|"chamber", templateId, layout, printBackground, backgroundUrl, nextBackgroundUrl }` |
| `PUT` | `{ layout, printBackground }`. Stored as a new version. |
| `DELETE` | Removes this scope's design. 204. |
| `POST copy` | `{ fromDoctorId, fromChamberId?, withBackgrounds }`. Takes over what applies there. 200. |
| `POST background?page=first\|next` | Image upload. 201. A new version. |
| `DELETE background?page=first\|next` | A new version without that image. |

| Case | Status |
|---|---|
| Unknown doctor, or a chamber that is not this doctor's | 404 |
| Unknown key, value out of range, bad colour | 400 |
| Not an admin | 403 |

The shape of `layout` is described in the [database design](01-database-design.md#101-what-is-inside-layout).

## 11. Errors

```json
{ "statusCode": 409, "message": "A completed prescription cannot be changed", "error": "Conflict" }
```

Validation errors put a **list** in `message`.

| Status | Meaning | What a client should do |
|---|---|---|
| 400 | The request is wrong | Show the message beside the form. Do not retry unchanged. |
| 401 | Not signed in, or the session ended | Refresh the token; if that fails, go to sign-in. |
| 403 | This kind of account may not | Hide the action. |
| 404 | Not there, or not yours | Show "not found". |
| 409 | The current state forbids it | Show the message and reload the record. |
| 429 | Too many requests | Wait, then retry. |
| 500 | Server fault | Report it. Do not loop. |
| 503 | The PDF could not be made | Let the user try again. |

## 12. Guidelines for client developers

1. **Open once, then read.** Call `POST appointment/:id` when the writing screen opens; use `GET` afterwards.
2. **Autosave the whole draft**, a short while after typing stops, and **one save at a time**, so an old save cannot overwrite a newer one. The web portal waits 1.2 seconds.
3. **Show the save state** (saved, saving, not saved) and warn before leaving with unsaved changes.
4. **Save before completing**, and do not complete if the save failed.
5. **Confirm before completing**: it cannot be undone.
6. Hide **Complete** from staff, and disable it for future visits or an empty prescription. The server checks anyway.
7. Trim text and drop empty lines before sending.
8. Do not cache `signatureUrl` or background links.
9. Draw with `template.layout`; do not hard-code a design. The web component is `web/src/shared/prescription/pages.tsx`.
10. Keep one medicine's fields together on a page; never cut a line across pages.

## 13. Guidelines for backend developers

- Layout of code: `modules/<feature>/{controllers,services,dtos,utils}`, with one controller and service per kind of user (`doctor-*`, `admin-*`).
- Take the doctor from the actor (`actor.doctorId`), never from the body or address.
- Start every change with `lockWritable` inside the transaction: it locks the draft and refuses a completed prescription or a cancelled or missed visit.
- Do multi-step changes in one transaction and pass its `manager` to every call.
- Copy names into prescription rows; never rely on the catalog staying the same.
- Never delete template files or completed medical records.
- Add a migration for any schema change; generate it against an empty, migrated database.
- Tests: `npm test` (unit) and `npm run test:flows` (over HTTP on a throwaway database).
