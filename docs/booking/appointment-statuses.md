# Appointment statuses

Written in simple English. This is the current rule; older guides may still say "scheduled".

## The statuses

| Status | Meaning |
|---|---|
| **Pending** | A patient asked for the slot. Nobody has confirmed it yet. The slot is held. |
| **Confirmed** | Booked by an admin, a doctor or staff, or a pending request that was confirmed. Before 2 December 2026 this was called Scheduled. |
| **In progress** | The consultation has started. |
| **On hold** | The consultation is paused. |
| **Completed** | The consultation is finished. |
| **Cancelled** | Withdrawn before the consultation started. |
| **No show** | The patient did not come. |

## Who starts where

- Admin, doctor or staff book: **Confirmed** at once.
- A patient books: **Pending**. An admin, a doctor or staff must confirm it.

## Allowed moves

```mermaid
stateDiagram-v2
    [*] --> Pending: patient books
    [*] --> Confirmed: admin, doctor or staff books
    Pending --> Confirmed: confirm
    Pending --> Cancelled: decline or withdraw
    Confirmed --> InProgress: start
    Confirmed --> Cancelled: cancel
    Confirmed --> NoShow: patient did not come
    InProgress --> OnHold: hold
    OnHold --> InProgress: resume
    InProgress --> Completed: finish
    OnHold --> Completed: finish
    Confirmed --> Confirmed: rescheduled
    Pending --> Pending: rescheduled
```

Everything else is refused with a plain message. Examples: a consultation that has started cannot be cancelled, a confirmed appointment cannot be completed before it is started, and Completed, Cancelled and No show never change again.

| Move | Who | Time rule |
|---|---|---|
| Confirm | admin, doctor, staff | none |
| Start | admin, doctor, staff | not before the appointment date |
| Hold, resume, complete | admin, doctor, staff | none |
| No show | admin, doctor, staff | once the slot has started |
| Cancel | admin, doctor, staff, and the patient for their own | only while Pending or Confirmed |
| Reschedule | admin, doctor, staff | only while Pending or Confirmed; the status stays |

Writing a prescription needs a Confirmed, In progress or On hold appointment. Completing the prescription starts the consultation if it was only Confirmed, then completes it. A pending appointment cannot have a prescription.

## What still holds a slot

Pending, Confirmed, In progress, On hold, Completed and No show hold their slot. Only Cancelled frees it.

Rules such as "cannot delete a chamber, doctor or patient that has appointments" and "a doctor's day off cancels the day's appointments" now mean the appointments that are not finished. A day off cancels only those not started (Pending and Confirmed).

## What is recorded

Every move writes a status log row (from, to, who, when, reason) and an audit record, in the same transaction as the change. A reschedule writes a row whose from and to are the same, with the old time in the reason.

## Technical

- Code: `backend/src/modules/appointment/utils/status-rules.ts` (the one table of moves, with unit tests) and `appointment-booking.service.ts`.
- API: `PATCH :id/status { status }` takes CONFIRMED, IN_PROGRESS, ON_HOLD, COMPLETED or NO_SHOW. Cancelling stays on `POST :id/cancel`.
- Migration `AppointmentStatuses1796200000000` renames SCHEDULED to CONFIRMED in place and adds the three new values. Reverting it maps the three new statuses back to CONFIRMED.
- Not built yet: the patient routes that create a Pending appointment, and the automatic expiry of an unanswered request.
