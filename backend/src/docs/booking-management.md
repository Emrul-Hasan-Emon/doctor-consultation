# Booking Management: The Complete Guide (with Payments)

This guide explains **everything about booking**: how a place with a doctor is reserved, every situation that can happen on the way (the happy path and the problems), and **how the money (payment) is tied to each step**.

It is written for **non-technical readers**: a new doctor, a staff member, an Admin, or a patient's helper. No computer knowledge is needed. Words that may be new are explained in the last section.

> This guide **includes** the Payment Management guide inside it (Parts 6 to 8), so you can see the booking and the payment side by side. The separate guides **Appointment Management** and **Payment Management** go deeper on each topic.

---

## Contents

1. The big picture
2. Who is who
3. What must be ready before anyone can book
4. How places (slots and serials) work
5. How to book: step by step
6. The fee: how the price is decided
7. Payment: how money works
8. Payment journeys, one by one
9. How booking and payment move together (relationship table)
10. Changing a booking: moving (reschedule)
11. Ending a booking: cancel, no-show, completed
12. Cancelling many bookings at once (day off or emergency)
13. All scenarios in one list
14. Who can do what
15. What the Admin does here
16. Common questions
17. Words used in this guide

---

## 1. The big picture

A **booking** (also called an **appointment**) is a reserved place for **one patient**, with **one doctor**, in **one chamber**, on **one day**, in **one turn**, with **one serial number** (the patient's place in the line).

Every booking has **two parts that travel together**:

| Part | What it tells you | Possible values |
|---|---|---|
| **Booking status** | Where the visit stands | Pending, Confirmed, In progress, On hold, Completed, Cancelled, No-show |
| **Payment status** | Where the money stands | Due, Paid, Refund due |

The two are separate, but they affect each other (see Part 9). For example: a booking at an **advance-only** chamber is only confirmed **after the money arrives**, and a **paid** booking that is cancelled turns into **Refund due**.

The simple story:

1. **Book**: a place is reserved and the fee is fixed.
2. **Pay**: in cash at the chamber, or online with Pay now.
3. **Confirm**: the clinic accepts the booking (or it is confirmed by itself).
4. **Visit**: the patient arrives, is seen, and gets a prescription.
5. **End**: the visit is completed, or cancelled, or the patient does not come.

---

## 2. Who is who

| Role | Who they are | In one line |
|---|---|---|
| **Patient** | A person who wants to see the doctor | Asks for a place, may pay online, can cancel their own booking. |
| **Doctor** | The person who gives the consultation | Books for patients, confirms, sees patients, collects cash. |
| **Staff** | The doctor's helper (receptionist, assistant) | Runs the day: books, confirms, notes arrivals, collects cash. Works for **one** doctor. |
| **Admin** | The person who runs the whole system | Can see, book, move and cancel for **any** doctor. Sets up online payment options. |

---

## 3. What must be ready before anyone can book

If any of these is missing, the system **refuses** and shows a clear message. Nothing is booked and no money record is made.

| Rule | In simple words | Message you may see |
|---|---|---|
| Patient is **linked** to the doctor | The patient must be on the doctor's list. | "Patient is not linked to this doctor" |
| Doctor is **approved and active** | A pending or suspended doctor cannot take bookings. | "Doctor is not approved and active" |
| Patient is **active** | A switched-off patient cannot book. | "Patient is not active" |
| Chamber is **active** and belongs to the doctor | A closed chamber takes no bookings. | "Chamber is closed on this day" |
| The turn is **active** and runs on that **weekday** | The date's weekday must match the turn. | "Turn does not run on that weekday" |
| The date is **not in the past** | | "Cannot book a date in the past" |
| The date is **within the advance booking window** | Each chamber allows booking only some days ahead (30 by default, can be 1 to 365). | "Date is beyond the 30 day advance booking window" |
| The doctor is **not off** that day | A day off blocks bookings. | "Doctor is off on this date" |
| The chamber's weekday is **not marked Off** | | "Chamber is closed on this day" |
| The patient has **no other booking in the same turn on the same date** | One place per patient per turn. | "Patient already has an appointment in this turn on this date" |
| The place is **free** and **has not started** | | "Slot already booked", "Slot has already started" |
| The turn is **not full** | | "No free slot left in this turn" |

### How a patient becomes linked

A patient enters the doctor's **key** in the app and sends a **join request**. The doctor (or staff) **accepts** it. Or the doctor adds the patient directly. Until then the patient cannot book. A patient also chooses **one doctor at sign-in**, and can only book with that doctor.

---

## 4. How places (slots and serials) work

### Chambers, days and turns

- A **chamber** is a place where the doctor sits: their own clinic, a hospital, or **online**.
- Each chamber has **days** (Saturday to Friday). Each day has one or more **turns** (for example "Morning 9:00 to 12:00").
- Each turn has a **start time**, **end time**, **how many patients at most** and **minutes per patient**.

### Serial numbers are worked out, not stored

The places are calculated from the turn. **Serial 1** starts at the turn's start time. **Serial 2** starts one slot later, and so on.

Example: a turn from 9:00 to 12:00, 15 minutes each, max 10 patients.
- The turn has room for 12 slots, but the maximum is 10, so there are **10 serials**.
- Serial 1 = 9:00, serial 2 = 9:15, ... serial 10 = 11:15.

### The report show list

A **report show** is a visit where the patient brings test reports after a consultation. Each chamber chooses how these are handled:

| Chamber setting | What it means |
|---|---|
| **Shared** | Report shows use the **same serials** as normal patients. |
| **Separate** | Report shows have **their own list** of serials, with their own maximum (or the same maximum if none is given). |

### Which serial does the patient get?

- If a **particular serial** is chosen, the patient gets that one, if it is free and has not started.
- If **none is chosen**, the system gives the **lowest free serial** that has not already started today.
- A serial whose **start time has passed today** cannot be booked. Serials of **future days** can.

---

## 5. How to book: step by step

### Who books and what happens next

| Who books | Where | Starting status |
|---|---|---|
| **Patient** | In the app | **Pending**: a request that waits for the clinic |
| **Doctor** | Doctor portal / app | **Confirmed** straight away |
| **Staff** | Doctor portal / app | **Confirmed** straight away |
| **Admin** | Admin portal | **Confirmed** straight away |

### The steps

1. **Pick the patient.** (For a patient booking themselves, it is the patient.)
2. **Pick the chamber.**
3. **Pick the date.** The screen shows which dates are open and which are closed (day off, chamber closed, full, past, too far ahead).
4. **Pick the turn.**
5. **Pick the visit kind**: **Consultation** (normal visit) or **Report show**.
6. **See the fee.** The price is shown **before** booking. (Part 6.)
7. **Pick a serial**, or leave it to take the lowest free one.
8. **Confirm the booking.**

The system saves, in one go: the place, the fee, the starting status and the **payment record**. If anything fails, **nothing** is saved.

### Two people try to take the same place

Bookings in the same turn are handled **one at a time**. If two people press the button together, the **first** wins and the second sees "Slot already booked" and can choose another serial.

### Two kinds of visit

| Visit kind | When it is possible |
|---|---|
| **Consultation** | Any time (if the other rules pass). |
| **Report show** | Only if the patient has a **completed consultation in the same chamber** earlier. Otherwise: "A report show needs a completed consultation in this chamber". |

---

## 6. The fee: how the price is decided

The fee is worked out **when booking** from the **chamber's fee settings** and the patient's history **in that chamber**. It is then **saved with the booking**.

### Consultation fee

1. The patient has **no earlier completed consultation** in this chamber, or no time frame covers the new date: the **standard fee** is charged. This is called a **new** visit.
2. The patient had a completed consultation, and a **follow-up time frame** still covers the new date (for example "within 14 days, 200 taka"): the **follow-up fee** is charged. This is a **follow-up** visit.
3. If more than one time frame covers the date, the one that **ends first** applies. If two end the same day, the **cheaper** one applies.

### Report show fee

- The patient needs an earlier **completed consultation** in this chamber.
- If the chamber **does not charge a report fee**, a report show is **free**.
- If it **does charge**, a **report show time frame** must still cover the date. If the time has passed, the system says "The report show time has passed; book a consultation instead".

### Things worth knowing

- Only **completed consultations in the same chamber** count. Other chambers and report shows do not.
- A **free** visit (fee 0) is marked **Paid** at once. Nothing to collect.
- The fee **does not change** later if the doctor edits the chamber's fees. Only a **move** (Part 10) can re-work it.
- A patient (and a doctor) can ask the system for the **fee quote** before booking. A doctor can only quote for **their own linked patients**.

---

## 7. Payment: how money works

*(This part is the Payment Management guide, placed here so you can read it with the booking.)*

### 7.1 The basics

- Every booking has **exactly one payment**. It is created **at the moment of booking**.
- The payment has: an **amount** (the fee), a **status**, a **method**, and a **history**.
- The system **records** payments. It does **not** hold or send real money. Sending a refund is done **outside** the system.

### 7.2 Payment statuses

| Status | In simple words | How it gets there |
|---|---|---|
| **Due** | Nothing received yet | At booking (fee above 0). After a cash payment is taken back. After a failed online try. |
| **Paid** | Money received | Cash marked as paid, online payment succeeded, or the visit is free. |
| **Refund due** | Paid, then cancelled: money owed back | When a paid booking is cancelled. |

### 7.3 The chamber's payment rule

Each chamber picks **one** rule. It only controls what a **patient** can do online.

| Rule | What it means |
|---|---|
| **Cash only** | Patient pays at the chamber. **Pay now is not available.** |
| **Cash or pay in advance** | Patient pays at the chamber **or** uses **Pay now**. (Default.) |
| **Advance only** | Patient **must pay online**. The place is held for 15 minutes. |

When **doctor, staff or Admin** book for a patient, the payment is **always cash, to be collected at the chamber**, even in an advance-only chamber, and the booking is **Confirmed**.

### 7.4 Payment methods

| Method | Used for |
|---|---|
| **Cash** | Paid in person at the chamber |
| **Mobile wallet** (bKash, Nagad...) | Online |
| **Bank** | Online |
| **Card** | Online |

### 7.5 Who can do what with a payment

| Action | Patient | Doctor | Staff | Admin |
|---|:---:|:---:|:---:|:---:|
| See payments | Own | Own doctor's | Own doctor's | All |
| Pay now (online) | Yes | No | No | No |
| Mark cash as paid | No | Yes | Yes | Yes |
| Take cash payment back to Due | No | Yes | Yes | Yes |
| Change an online payment by hand | No | No | No | No |
| Create or edit payment gateways | No | No | No | Yes |

### 7.6 The payment history (diary)

Everything is written down and nothing is erased:

| History line | Meaning |
|---|---|
| **Created** | The payment was made with the booking (or a note that a hold ended) |
| **Marked paid** | Someone marked cash as received |
| **Reverted to due** | Someone took cash back (reason saved) |
| **Gateway initiated** | The patient started an online try |
| **Gateway paid** | The provider confirmed the money |
| **Gateway failed** | The try failed, the amount did not match, or the transaction number was already used |
| **Gateway duplicate** | The provider repeated old news, ignored |
| **Refund due** | The booking was cancelled after payment |
| **Expired** | An advance booking was not paid in time |

Each line shows who did it, when, the old and new status, any note, and any proof file. Only the **Admin** also sees the technical messages exchanged with the gateway.

### 7.7 Safety checks on online payments

- The provider's message must carry a **secret signature**, or it is **rejected**.
- The **amount** it reports must match the payment, or it counts as **failed**.
- A **transaction number** can be used for **one payment only**.
- The **same message twice** is noticed and **not counted twice**.

### 7.8 Online payment options (gateways)

A **gateway** is a payment option the patient picks under **Pay now**. Only the **Admin** manages them: create (unique name), edit, switch on or off, add or remove an icon, delete. Every change is written in the audit log.

> **Test mode:** at the moment **no real bank or wallet is connected**. Every gateway is a **test (sandbox)** gateway that takes **no real money**. On a live system, test mode is **off by default**, so Pay now says the gateway is **not connected yet** until the technical team connects a real provider. **Cash** works normally either way.

---

## 8. Payment journeys, one by one

### Journey A: Pay cash at the chamber

1. The booking is made. Payment: **Due**, method **Cash**.
2. The patient comes and pays cash.
3. **Doctor, staff or Admin** opens the booking and chooses **Mark as paid**. A **note** and a **proof file** (a receipt photo, for example) are optional.
4. Payment: **Paid**. The person's name and the time are saved.

**By mistake?** Choose **Take back to Due**. A **reason is required**; a proof file is optional. This works for **cash only** and not on a **Cancelled** booking.

### Journey B: Pay now (online)

For chambers that are **Cash or pay in advance** or **Advance only**.

1. The patient opens the booking and chooses **Pay now**.
2. The patient picks a **payment option** (only options the Admin switched **on**).
3. The patient gives the details for the **way** to pay:
   - **Mobile wallet**: the wallet name and a valid Bangladeshi mobile number.
   - **Bank**: bank name, account holder and account number (branch and routing number optional).
   - **Card**: all optional (holder name, last 4 digits, brand).
4. The payment starts. It stays **Due** for now. The try is written in the history.
5. The provider says **success** (payment becomes **Paid**) or **failed** (stays **Due**; try again, or pay cash if the chamber allows).

Pay now works only if the booking is **Pending or Confirmed**, the payment is **Due**, and the chamber is **not cash-only**. **An online payment cannot be changed by hand**, not even by the Admin.

### Journey C: Advance-only chamber

1. The patient books. Booking: **Pending**. Payment: **Due**. The place is **held for 15 minutes**.
2. The patient pays online in time. Payment: **Paid**. Booking: **Confirmed** by itself.
3. If **not paid in time**, the system **cancels the booking** and frees the place. (It checks about **every half minute**.)
4. Each new Pay now try gives **another 15 minutes**.

If the **doctor, staff or Admin marks cash as paid** on a held booking, it is **Confirmed** too.

> The 15 minutes and half-minute check are the normal settings. The technical team can change them.

### Journey D: Free visit

Fee is 0 taka. Payment is **Paid** from the start. No money step. For an advance-only chamber nothing is held, since there is nothing to pay.

### Journey E: Paid, then cancelled

Payment becomes **Refund due**. The system records that money is owed. The doctor or clinic returns it **outside** the system. There is **no button yet to mark a refund as finished**.

### Journey F: Paid online just after cancellation

The patient finishes paying after the booking was cancelled. The money arrived, so the payment becomes **Refund due**.

---

## 9. How booking and payment move together

This table is the heart of the guide. Read it left to right.

| What happens | Booking status | Payment status |
|---|---|---|
| Patient books, **cash or advance** chamber | Pending | Due (cash) |
| Patient books, **advance-only** chamber | Pending (held 15 min) | Due, with a hold |
| Doctor/staff/Admin books | Confirmed | Due (cash) |
| Any booking with **fee 0** | As above | **Paid** at once |
| Cash marked as paid | Same (or **Confirmed** if it was a held advance booking) | **Paid** |
| Cash payment taken back | Same | **Due** |
| Online payment succeeds | Pending becomes **Confirmed** if advance-only held | **Paid** |
| Online payment fails | Same | **Due** |
| Advance hold runs out | **Cancelled** | Due (hold ends) |
| Clinic confirms a Pending booking | **Confirmed** | Unchanged |
| Patient arrives (note only) | Unchanged | Unchanged |
| Consultation starts | **In progress** | Unchanged |
| Consultation paused or resumed | **On hold** / **In progress** | Unchanged |
| Consultation completed | **Completed** | Unchanged |
| No-show | **No-show** | Unchanged |
| Cancel a **Paid** booking | **Cancelled** | **Refund due** |
| Cancel an **unpaid** booking | **Cancelled** | Due (nothing owed) |
| Move to a new date/chamber, payment **Due** | Same | Due (amount follows the new fee) |
| Move, payment **Paid**, **same fee** | Same | Paid |
| Move, payment **Paid**, **different fee** | **Refused** | Unchanged |
| Moving a free visit to a paid one | Same | Back to **Due** (new amount) |

**Key points about the relationship:**

- **Payment does not decide whether the doctor may see the patient.** A cash booking can be seen **before** it is marked paid. It is the clinic's choice to collect first.
- **Payment decides confirmation only for advance-only chambers.** Their bookings stay Pending until the money arrives.
- **A payment never changes the booking's status on its own**, except confirming a held advance booking and the automatic cancel when the hold runs out.
- **Cancelling** is the one booking event that changes a **paid** payment (to Refund due).

---

## 10. Changing a booking: moving (reschedule)

A booking can be moved to **another date, turn, serial or chamber** of the **same doctor**. It stays the **same booking**, so a prescription already started stays with it.

**Who can move it:** doctor, staff, Admin. (A **patient** cannot move a booking; they cancel and book again.)

**Rules:**

- Only **Pending or Confirmed** bookings can move. A visit that has started cannot.
- The new place must pass **all the booking rules** in Part 3.
- It must be **different** from the old one: "Choose a different date, turn or serial".
- A **reason** may be written. It is saved in the history.

**What happens to the fee:**

| Situation | Result |
|---|---|
| **Same chamber**, the follow-up time frame **still covers** the new date | Fee **stays the same** |
| Same chamber, standard fee stays standard | Fee **stays the same** |
| **Different chamber** | Fee is **worked out again** for the new place |
| A report show that is **no longer allowed** there | The move is **refused** |

**What happens to the payment:**

| Payment | Result |
|---|---|
| **Due** | Follows the new fee |
| **Paid**, same fee | Stays Paid |
| **Paid**, different fee | **Move refused**. For cash: take it back to Due, move, mark paid again. An online payment cannot be taken back by hand. |
| **Paid**, was a free visit, new place has a fee | Goes back to **Due** for the new amount |
| **Due**, new place is free | Becomes **Paid** with nothing to collect |

A doctor, staff or Admin can see the **new fee before moving** ("reschedule quote").

---

## 11. Ending a booking

### Completed

The doctor sees the patient, writes the prescription, and the visit is marked **Completed** (completing the prescription also starts and completes the visit). **Completed is final.** A completed consultation counts toward **follow-up fees** for later bookings in the same chamber.

### Cancelled

| Who | When | Notes |
|---|---|---|
| **Patient** | Their own booking, while **Pending or Confirmed** | Can give a reason. |
| **Doctor, staff, Admin** | Any booking **before the visit starts** | Can give a reason. |
| **The system** | An advance-only booking **not paid in time** | Note: "Payment was not completed in time". |

- A visit that has **started** (In progress or On hold) **cannot be cancelled**.
- A cancelled booking **frees its place** for others.
- Payment effects: see Part 8, Journey E, and Part 9.
- Who cancelled, when and why are saved.

### No-show

The patient did not come. **Doctor, staff or Admin** mark it, but **only after the slot's start time has passed**. It is final. There is no payment change; the clinic decides what to do about any cash already taken.

### Starting the visit

**Doctor, staff or Admin** can start a **Confirmed** visit **from the booking's date** (a patient may be seen early on that day, but not before the day). A **Pending** booking must first be **confirmed**.

### Arrival

On the **day**, staff or the doctor can **note that the patient has arrived** (for **Pending or Confirmed** bookings only). It is a note for the queue, **not** a status change. It can be taken back.

### On hold

A visit in progress can be put **On hold** (for example a patient goes for a test) and **resumed** later.

### Status moves allowed

| From | To | By |
|---|---|---|
| Pending | Confirmed | Doctor, staff, Admin |
| Pending | Cancelled | Anyone (patient: own) |
| Confirmed | In progress | Doctor, staff, Admin |
| Confirmed | No-show | Doctor, staff, Admin (after slot start) |
| Confirmed | Cancelled | Anyone (patient: own) |
| In progress | On hold or Completed | Doctor, staff, Admin |
| On hold | In progress or Completed | Doctor, staff, Admin |
| Completed, Cancelled, No-show | (nothing, final) | |

Anything else is refused with a clear message (for example "Start the consultation before completing it").

---

## 12. Cancelling many bookings at once (day off or emergency)

The **Admin** can cancel **all of a doctor's bookings for one day**, for example when the doctor is unwell. Options:

- A **preview** (dry run) shows who would be cancelled, **without changing anything**.
- It can cover **one chamber** or **all** that day.
- Only **Pending, Confirmed and On hold** bookings are picked up. **In progress** ones are not. A visit that is already **On hold** has started, so the normal rules may refuse to cancel it; it then shows in the "could not be cancelled" list.
- **Each booking is cancelled the normal way**: reason saved, history written, and **every paid one becomes Refund due**.
- Any booking that **could not** be cancelled is **reported**, not hidden.

**A doctor adding a day off:** the system **refuses** while that date still has scheduled bookings, saying they must be cancelled first. This protects patients from a surprise.

---

## 13. All scenarios in one list

### Booking scenarios

| # | Scenario | Result |
|---|---|---|
| 1 | Patient books, cash chamber | Pending, payment Due (cash) |
| 2 | Patient books, advance-or-cash chamber | Pending; can pay at the chamber or Pay now |
| 3 | Patient books, advance-only chamber | Pending, held 15 minutes; confirmed on payment |
| 4 | Staff, doctor or Admin books for a patient | Confirmed, payment Due (cash) |
| 5 | Booking a free visit | Payment Paid at once |
| 6 | Patient is not on the doctor's list | Refused |
| 7 | Doctor on a day off | Refused |
| 8 | Chamber closed that weekday | Refused |
| 9 | Date in the past or too far ahead | Refused |
| 10 | Chosen serial already taken | Refused ("Slot already booked") |
| 11 | Chosen serial already started today | Refused |
| 12 | No serial chosen | Lowest free serial that has not started |
| 13 | Turn is full | Refused |
| 14 | Patient already has a place in that turn that day | Refused |
| 15 | Report show with no earlier completed consultation | Refused |
| 16 | Report show after the time frame ended (charged chamber) | Refused |
| 17 | Report show in a free-report chamber | Allowed, fee 0, Paid |
| 18 | Separate report list is full | Refused |
| 19 | Returning within a follow-up time frame | Follow-up fee |
| 20 | Returning after all time frames | Standard fee |
| 21 | Two people book the same serial together | First wins |
| 22 | Doctor is suspended or pending approval | Refused |
| 23 | Patient is switched off | Refused |

### Payment scenarios

| # | Scenario | Result |
|---|---|---|
| 24 | Cash paid at the chamber | Marked Paid by doctor, staff or Admin |
| 25 | Cash marked by mistake | Take back to Due (reason needed) |
| 26 | Patient tries to mark their own cash paid | Not allowed |
| 27 | Pay now at a cash-only chamber | Not available |
| 28 | Pay now success | Paid; held advance booking is Confirmed |
| 29 | Pay now failed | Stays Due; try again |
| 30 | Pay now after the visit started | Not allowed |
| 31 | Pay now when already Paid | Not allowed |
| 32 | Try to change an online payment by hand | Refused |
| 33 | Same gateway message arrives twice | Counted once |
| 34 | Gateway amount does not match | Recorded as failed |
| 35 | Same transaction number used again | Rejected |
| 36 | Advance hold runs out | Booking cancelled by the system |
| 37 | Paid, then cancelled | Refund due |
| 38 | Paid online just after cancellation | Refund due |
| 39 | Online providers not connected (live system) | Pay now unavailable; cash works |

### Change and ending scenarios

| # | Scenario | Result |
|---|---|---|
| 40 | Move to a new date, same chamber, same fee | Allowed |
| 41 | Move to another chamber with a different fee, unpaid | Allowed, payment follows the fee |
| 42 | Move to a different fee when Paid | Refused |
| 43 | Move after the visit started | Refused |
| 44 | Move to the same place | Refused |
| 45 | Patient cancels own booking before it starts | Cancelled |
| 46 | Cancel a visit that has started | Refused |
| 47 | Doctor, staff or Admin cancels | Cancelled |
| 48 | Patient does not come | No-show (after the slot start) |
| 49 | Start before the booking's date | Refused |
| 50 | Mark arrival on another day | Refused |
| 51 | Doctor wants a day off but has bookings | Refused until they are cancelled |
| 52 | Doctor unwell, many bookings | Admin cancels the whole day |
| 53 | Visit completed | Final; counts toward future follow-up fees |

---

## 14. Who can do what

| Action | Patient | Doctor | Staff | Admin |
|---|:---:|:---:|:---:|:---:|
| See open dates and serials | Yes (own doctor) | Yes (own) | Yes (own doctor's) | Yes (all) |
| See the fee quote | Yes | Yes (linked patients) | Yes | Yes |
| Book | Yes (self) | Yes | Yes | Yes |
| See bookings | Own | Own doctor's | Own doctor's | All |
| Confirm a Pending booking | No | Yes | Yes | Yes |
| Move (reschedule) | No | Yes | Yes | Yes |
| Cancel | Own, before it starts | Yes | Yes | Yes |
| Note arrival | No | Yes | Yes | No* |
| Start, hold, resume, complete | No | Yes | Yes | Yes |
| Mark no-show | No | Yes | Yes | Yes |
| Pay now (online) | Yes | No | No | No |
| Mark cash paid / take back | No | Yes | Yes | Yes |
| Cancel a whole day | No | No | No | Yes |
| Set up payment gateways | No | No | No | Yes |

\* The Admin portal has no arrival-noting action.

Notes:
- **Staff** can only work with their **own doctor's** bookings.
- **Only the doctor or Admin** can complete the prescription; staff cannot.
- An action not allowed for a role simply **does not work** and a clear message appears. A booking that belongs to someone else **reads as not found**.

---

## 15. What the Admin does here

The Admin does **everything staff and doctor can do**, for **every doctor**, plus:

| Admin task | Details |
|---|---|
| **See all bookings** | List with filters, and a dashboard with counts and recent bookings. |
| **Book for a patient** | Any doctor, any patient linked to that doctor. Starts **Confirmed**. |
| **Move or cancel** | Any Pending or Confirmed booking, with a reason. |
| **Cancel a whole day** | With a **preview** first. Paid ones become **Refund due**. |
| **Mark cash paid / take back** | For any booking. Reason required to take back. |
| **See every payment** | Full list with filters (doctor, patient, status, method, gateway, chamber, dates, search by name, mobile, transaction number). |
| **See the technical payment details** | The messages exchanged with the gateway, hidden from others. |
| **Manage payment gateways** | Create, edit, switch on or off, icon, delete. |
| **Read the history and audit log** | Every status change and payment event shows who did it and when. |

What the Admin **cannot** do:
- Change an **online** payment by hand.
- Start a **new** consultation for a patient without the booking steps.
- Mark a **refund as completed** (not available yet).

---

## 16. Common questions

**Why was my booking refused?**
Read the message. It names the exact rule (Part 3).

**The patient says they paid cash, but it shows Due.**
Doctor, staff or Admin must open the booking and choose **Mark as paid**.

**Does payment have to be done before the doctor sees the patient?**
No. The system does not block the visit for an unpaid cash booking. The only exception is an **advance-only** chamber, where the booking is not confirmed until paid.

**Can a patient book twice on the same day?**
In **different turns**, yes. In the **same turn**, no.

**Why did the fee change from the last time?**
The fee depends on the patient's **last completed consultation in that chamber** and the chamber's time frames. Returning within a time frame gives the follow-up fee.

**Why does a free visit say Paid?**
There is nothing to collect, so it is marked Paid at the start.

**A patient did not pay in time at an advance-only chamber.**
After 15 minutes the booking is **cancelled** and the place is freed. The patient can book again.

**A paid booking cannot be moved.**
The new place has a different fee. For cash: take it back to Due, move, mark paid again.

**Who gives the money back for a cancelled paid booking?**
The doctor or clinic, **outside** the system. The system shows **Refund due**. There is no button yet to mark it finished.

**Can a patient move their own booking?**
No. They cancel and book again.

**Can I cancel a visit that has already started?**
No. It can be completed. (A no-show is only for a visit that never started.)

**Does the chamber's payment rule affect bookings made by staff?**
No. Staff, doctor and Admin bookings are always **cash at the chamber** and **Confirmed**.

**Can a patient pay online with real money today?**
Not yet on a live system. Only test (sandbox) payments exist until a real provider is connected.

---

## 17. Words used in this guide

| Word | Meaning |
|---|---|
| **Booking / Appointment** | A reserved place with a doctor |
| **Chamber** | The place where the doctor sits (own clinic, hospital or online) |
| **Turn** | A block of time on a weekday, for example "Morning 9 to 12" |
| **Slot / Serial** | The patient's place and number in the turn |
| **Consultation** | A normal visit |
| **Report show** | A visit to show test reports after a consultation |
| **New / Follow-up** | A first visit (standard fee) or a returning visit within a time frame (follow-up fee) |
| **Time frame** | The number of days or months after a completed consultation in which a cheaper follow-up fee applies |
| **Advance booking days** | How many days ahead a chamber accepts bookings |
| **Pending** | Waiting for the clinic's confirmation |
| **Confirmed** | Accepted, the place is secured |
| **In progress / On hold** | The consultation is going on / paused |
| **Completed / Cancelled / No-show** | Final endings |
| **Linked** | The patient is on the doctor's list |
| **Payment** | The money record of one booking |
| **Due / Paid / Refund due** | Not received / received / owed back |
| **Pay now** | The patient pays online in the app |
| **Hold** | 15 minutes during which an advance-only place is kept while the patient pays |
| **Gateway** | An online payment option set up by the Admin |
| **Sandbox** | A pretend gateway for testing, with no real money |
| **Transaction number** | The provider's reference for a payment |
| **Proof file** | A photo or document, such as a receipt, attached when marking cash |
| **History** | The diary of everything that happened to a booking or payment |
| **Audit log** | The Admin's record of who changed what |
| **Reschedule** | Moving a booking to another date, turn, serial or chamber |
