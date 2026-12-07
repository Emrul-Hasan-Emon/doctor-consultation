# Activity log

Every change is written to the `audit_log` table in the same transaction as the change, so a change without its entry cannot happen. Entries are never edited or deleted.

| Part | What it holds |
|---|---|
| `actorType`, `actorId`, `creatorName` | Who acted: admin, doctor, doctor staff or patient, and their name at that time |
| `onBehalfOfDoctorId` | The doctor, when an admin or staff member acted for them |
| `action`, `entityType`, `entityId` | What was done, to which record |
| `changes` | The details (from and to, reason, fee) |
| `ip` | Where the request came from |

## What is recorded

| Area | Entries |
|---|---|
| Appointments | booked, moved (with the fee change), confirmed, started, put on hold, resumed, completed, cancelled (with the reason), no show |
| Prescriptions | completed, template saved or removed |
| Sign in | signed in, signed out, failed sign in, locked after five failures |
| People | doctors, staff, patients: added, changed, removed, password reset |
| Clinic | chambers, weekly schedules, days off |
| Catalog | degrees, specialities, hospitals, geography, medicines |

An appointment also keeps its own status history (`appointment_status_log`), which the appointment page shows. The activity log adds the booking, the moves and the fee.

## Reading it

- Admin: `GET /api/admin/activity`, the **Activity** screen in the admin portal, and the activity of one appointment on its page.
- Doctor and staff: `GET /api/doctor/activity`, limited to their own doctor.
- Patients do not see the log.

Details of the request and answer are in the API contracts.
