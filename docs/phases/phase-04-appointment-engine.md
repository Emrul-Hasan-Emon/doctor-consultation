# Phase 4: Appointment booking engine

Status: engine and admin routes done. Doctor and patient listing, timezone boundary tests pending.

## Planned approach
- Slots are computed, not stored: slot N starts at `turn.start + (N-1) * turn.slotDurationMinutes`.
- Booking runs in one transaction: validate doctor link, chamber ownership, open day, no off-date, free slot, remaining capacity. The unique `activeSlotKey` is the final guard against a race.
- Fee, duration and slot times are copied onto the appointment.
- Every status change writes `AppointmentStatusLog`.
- Bookings must be within `Chamber.advanceBookingDays`. `category` is `FOLLOW_UP` when the patient has a completed prescription from this doctor whose follow-up date has not passed.
- Cancel frees the slot (status CANCELLED takes the row out of the partial unique index).
- Tests: parallel bookings of the last seat, cancel then rebook, off-date, Asia/Dhaka date boundaries.

## Done
Engine and admin routes done.

### How
- **Shared services** in the appointment module: `AppointmentAvailabilityService` (availability by date range, slots for a turn) and `AppointmentBookingService` (book, cancel, change status). They take an explicit actor, so the doctor and patient actors will reuse them.
- **Booking** runs in one transaction. It locks the turn row, re-counts live appointments, picks the lowest free slot when none is given, then snapshots slot times, duration and fee. The partial unique index on (turn, date, slot) is the last guard. Queries inside the transaction run one after another because a transaction is one connection.
- **Rules:** active patient with an active link to the doctor, chamber belongs to the doctor, open weekday, no doctor off-date, not in the past (today: slot must start later than now in Asia/Dhaka), within `advanceBookingDays`, one live booking per patient per turn and date.
- **Closed reasons** reported by availability, in this order: past, out of window, doctor off, chamber off, no turns.
- Every transition writes `AppointmentStatusLog`. Allowed moves are in one table (`status-rules.ts`, see [appointment statuses](../booking/appointment-statuses.md)). Since 2 December 2026 `SCHEDULED` is `CONFIRMED`, and `PENDING`, `IN_PROGRESS` and `ON_HOLD` exist.

### Verified
- 10 parallel requests for the last free slot: one 201, nine 409 (`backend/test/appointment-concurrency.mjs`).
- Cancelled slot can be booked again. Duplicate patient in the same turn is refused with a visible message in the UI.
- 22 unit tests on the pure rules and slot math.

### Not verified
The explicit "slot already booked" catch for a database unique violation never fires in practice because the turn lock serializes bookings first. Doctor and patient actor use of the services is untested.

## Corner-case testing (1 December 2026)

`backend/test/booking-flows.mjs` runs after the other flows: input, the booking window, same-day booking, capacity, closing, rescheduling, days off, requests arriving together, and a final check that the database holds nothing impossible.

Faults it found, now fixed:

| Fault | Fix |
|---|---|
| A booking made while its chamber was deleted or switched off, or its patient deleted, stayed scheduled | Booking and rescheduling share-lock the doctor, chamber and patient, in that order, before the turn |
| Saving hours while someone booked could deadlock (500) | Same lock order |
| Today's passed serials were counted as free, so a finished turn was still offered | `remaining` counts only free serials not yet begun, in availability and the daily schedule |
| A huge id number answered 500 | Postgres "out of range" is a 400 |

Also done: Asia/Dhaka midnight tests (task 4.8).

## Reschedule (task 4.9)

- The same appointment row moves, so its number, history and any started prescription stay. Booking and rescheduling share one set of rules (`reserve`).
- Locks are taken in booking's order (turn, doctor, then the appointment), so it cannot deadlock with booking or with adding a day off.
- Only date, turn, serial and chamber change; the patient and doctor never do. The fee changes only with the chamber.
- Doctor and staff routes are now exercised by the flow tests.
- Verified: flow tests for the rules, access, two moves to one serial at once and a started prescription; and one move each from the doctor and admin panels in the browser.
- Not built: telling the patient (needs SMS).
- Known gaps, not chosen for now: every booking is `NEW` at the full fee (the follow-up rule above is not applied); a serial whose time has passed cannot be booked even while its turn is running (by design for now); only the admin screen picks a serial when booking.
