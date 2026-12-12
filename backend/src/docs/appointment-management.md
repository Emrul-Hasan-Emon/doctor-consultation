# Appointment Management: A Plain Guide

This guide follows an appointment from the day it is **booked** to the day it is **completed or cancelled**, including **how payment works**. It is written for a non-technical reader. It explains who does what: **Patient, Doctor, Staff and Admin**.

---

## 1. The big picture

An **appointment** is a patient's reserved place with a doctor: a particular day, a particular chamber, and a particular **serial number** (the patient's turn in the line).

The simple story:

1. The patient (or the clinic on the patient's behalf) **books** a place.
2. The clinic **confirms** it.
3. On the day, the patient **arrives**.
4. The doctor **sees** the patient and writes a **prescription**.
5. The visit is **completed**.
6. Along the way, the **fee is paid**.

Other endings: the appointment may be **cancelled**, or the patient may not come (**no-show**).

---

## 2. Who is who

| Role | Who they are | In one line |
|---|---|---|
| **Patient** | A person who wants to see the doctor. | Requests appointments, pays, cancels their own. |
| **Doctor** | The person who gives the consultation. | Sees patients, writes and completes the prescription, can make calls. |
| **Staff** | The doctor's office helper (receptionist, assistant). | Runs the daily flow: books, confirms, notes arrivals, collects cash. |
| **Admin** | The person who runs the whole system. | Can see and fix anything for any doctor. |

A full table of who can do what is in section 9.

---

## 3. Before booking: what must be true

For a patient to get an appointment, all of these must be true:

- **The patient is linked to the doctor.** A patient becomes linked when they enter the doctor's **key** in the app and the doctor (or staff) **accepts** the request, or when the doctor adds the patient directly. Without the link, the system refuses.
- **The doctor is approved and active**, and the **patient is active**.
- **The chamber is active**, and the turn runs on that weekday.
- **The day is open.** The doctor has not marked that date as a day off, and the chamber's weekday is not marked Off.
- **The date is not too far ahead.** Each chamber has an "advance booking days" limit (30 days by default).
- **The place is free and has not already started.** You cannot book a serial that is taken, or one whose time has already begun today.
- **One appointment per patient in a turn on a day.** The same patient cannot hold two places in the same turn on the same date.

If anything is wrong, the system shows a clear message and does not book.

---

## 4. Step 1: Booking

### Who can book, and what happens next

| Who books | Starting status |
|---|---|
| **Patient** (in the app) | **Pending**: a request, waiting for the clinic. |
| **Doctor, Staff or Admin** (for a patient) | **Confirmed** straight away. |

The booker picks the **chamber**, the **date** and the **turn**. They can pick a particular **serial**, or let the system give the **lowest free serial**.

### Two kinds of visit

- **Consultation**: a normal visit.
- **Report show**: the patient comes back to show **test reports** after a consultation. This is only possible if the patient already had a **completed consultation in that chamber**. Depending on the chamber, report shows may stand in the same line as other patients, or in a **separate line** of their own.

### The fee is fixed at booking

When the booking is made, the system works out the fee from the chamber's fee settings (standard fee, or a **follow-up fee** if the patient returns within the chamber's time frame). The patient can see the fee **before** booking.

---

## 5. Step 2: Payment (the money journey)

Each appointment has **one payment**. The payment has a **status**:

| Payment status | Meaning |
|---|---|
| **Due** | Nothing has been received yet. |
| **Paid** | The money has been received. |
| **Refund due** | A paid appointment was cancelled, so the money is owed back. |

A visit with **no fee** (0 taka) is marked **Paid** at once. Nothing is collected.

### How the patient may pay: set by the chamber

Each chamber chooses one of three rules:

| Chamber rule | What it means for the patient |
|---|---|
| **Cash only** | Pay at the chamber. The payment starts as Due. |
| **Cash or pay in advance** | Pay at the chamber, or choose **Pay now** in the app. |
| **Advance only** | The patient **must pay online first**. The booking is held for a short time. |

### Journey A: Pay in cash at the chamber

1. Booking is made. Payment: **Due**, method **Cash**.
2. The patient comes and pays cash.
3. The **doctor, staff or Admin** marks it **Paid** (on the appointment screen).
4. If they marked it by mistake, they can **take it back to Due**. A **reason is required**, and this works for **cash** only.

A patient cannot mark their own cash payment as paid.

### Journey B: Pay now (online)

1. The patient opens the appointment and chooses **Pay now**, then picks a payment option (the options are the online payment methods the Admin has set up).
2. The patient pays through that method.
3. The system hears back from the payment provider. If it succeeded: **Paid**. If it failed: still **Due**, and the patient may try again, or pay cash if the chamber allows it.
4. **An online payment cannot be changed by hand.** It is not possible to switch it back to Due.

Pay now is only possible **before the visit has started**, and not for a cash-only chamber.

### Journey C: Advance-only chambers

1. The patient books. The appointment is **Pending**, the payment is **Due**, and the place is **held for 15 minutes**.
2. The patient pays online within that time. The appointment becomes **Confirmed** by itself.
3. If the patient does **not pay in time**, the system **cancels the booking** and the place goes back to other patients. The system checks this every half minute.

### If the appointment is cancelled

- **Paid**: the payment becomes **Refund due**. The system records that money is owed back. (Moving the money back to the patient happens outside this screen.)
- **Not yet paid, held for advance**: the hold simply ends.

### If the appointment is moved to another time or place

- The fee is **worked out again** for the new date and chamber.
- If the payment is **Due**, it follows the new fee.
- If the payment is **already Paid** and the new fee is different, the move is **refused**. First take the cash payment back to Due, then move it. (An online payment cannot be taken back by hand.)

Everything that happens to a payment is written in its **history**: who did it and when.

---

## 6. Step 3: Confirmation

A **Pending** appointment (a patient's request) waits for the clinic. **Staff, the Doctor or Admin** reviews it and **confirms** it. Then it is **Confirmed**.

The patient may **cancel** their own appointment at any time before it starts.

---

## 7. Step 4: The day of the visit

### Arrival

When the patient reaches the chamber, **staff note the arrival**. This only works **on the day** itself, for an appointment that is **Pending or Confirmed**. It is a note for the queue. It does not change the status. It can be taken back if noted by mistake.

### The queue

The **queue** shows today's patients as a line:

- **Now seeing**: who is with the doctor.
- **Waiting**: patients who have **arrived** come first, in the order they came. Then the rest, by serial.
- **On hold**: patients whose visit was paused.

If the first waiting patient's time began 10 or more minutes ago and nobody is being seen, the queue shows a **"running behind"** message.

### Starting the visit

The visit is **started** (status **In progress**). This cannot be done **before the appointment's date**. A visit that is started can be put **On hold** and then **resumed**.

### No-show

If the patient does not come, staff or the doctor mark **No-show**. This is only possible **after the slot's start time has passed**.

### The prescription

The doctor writes the **prescription** from the appointment:

- The appointment must be **Confirmed** first. A cancelled or missed appointment has no prescription.
- The prescription is first a **draft**, saved as the doctor writes. **Staff can help prepare the draft.**
- **Only the Doctor (or Admin) can complete it.** To complete, there must be at least one complaint, diagnosis, medicine, test or advice.
- Completing the prescription **also completes the visit** in one step. If the visit was not started yet, it is started and completed together.
- A visit can have **up to 3 prescriptions**.
- A **completed** prescription **cannot be changed**. A PDF of it can be opened, shared and printed.

### Online consultations (video or audio call)

- Only for an appointment in an **Online** chamber.
- The **visit must be started** first.
- The **Doctor** starts the call, and the patient answers it in the app. If the call drops, they can reconnect.
- Staff cannot make calls.

---

## 8. Step 5: Endings

### Completed

The visit is finished. The completion time is saved. The prescription is done and the patient can see it in the app.

### Cancelled

A **Pending or Confirmed** appointment can be cancelled. **A visit that has started cannot be cancelled.** The reason is optional but useful.

- The **Patient** can cancel their own.
- **Doctor, Staff and Admin** can cancel any appointment of theirs.
- The place becomes free again.
- Payment follows the rules in section 5.

### No-show

The patient did not come. It is final.

### Moving an appointment (reschedule)

Doctor, Staff or Admin can **move** an appointment that has **not started** to another date, turn, serial or chamber. The system checks the new place with the same rules as booking, and **recalculates the fee**. A patient cannot move their own appointment. They can cancel and book again, or ask the clinic.

### What cannot change any more

Once an appointment is **Completed, Cancelled or No-show**, it is **final**. No further status change is allowed.

---

## 9. Who can do what: summary

| Action | Patient | Doctor | Staff | Admin |
|---|---|---|---|---|
| Request an appointment | Yes | | | |
| Book for a patient (confirmed at once) | | Yes | Yes | Yes |
| Confirm a pending request | | Yes | Yes | Yes |
| Cancel before it starts | Own only | Yes | Yes | Yes |
| Move to another time or place | | Yes | Yes | Yes |
| Note the patient's arrival | | Yes | Yes | |
| Start, hold, resume the visit | | Yes | Yes | Yes |
| Mark no-show | | Yes | Yes | Yes |
| Write the prescription draft | | Yes | Yes | Yes |
| Complete the prescription and the visit | | Yes | **No** | Yes |
| Start a video or audio call | | Yes | **No** | |
| Pay online (Pay now) | Yes | | | |
| Mark cash as paid, or take it back to due | | Yes | Yes | Yes |
| See own appointments and payments | Yes | Yes | Yes | All doctors |

---

## 10. What the Admin does in this area

The Admin has the widest view and the final say:

- **See all appointments** of all doctors, with counts and recent ones on the dashboard.
- **Open any appointment** and read its full **status history** (who changed it, when, and why).
- **Book on behalf of a patient**, **move** an appointment, **cancel** it, or mark it **completed or no-show**.
- **Complete a prescription** for a doctor if needed.
- **See all payments**, filter them (by status, method, gateway, date), and open the appointment to fix one. The Admin can also mark cash as paid or take it back.
- **Set up the online payment methods (gateways)** that patients choose from with Pay now.
- **See all calls**, and end a call that is stuck.

Everything the Admin does is recorded as done **on behalf of** the doctor, so the doctor can see it in their activity.

The Admin is the person to contact when:

- A booking cannot be changed and you do not know why.
- A payment is stuck or wrong.
- An online payment method does not work.
- A call is stuck.

---

## 11. Status guide

| Status | Meaning | Who moves it here |
|---|---|---|
| **Pending** | A patient's request, waiting for the clinic. | Patient books. |
| **Confirmed** | The place is reserved. | Staff, Doctor or Admin confirms; or the patient pays in advance. |
| **In progress** | The visit has started. | Staff, Doctor or Admin starts. |
| **On hold** | The visit is paused. | Staff, Doctor or Admin. |
| **Completed** | The visit is finished. | Staff, Doctor or Admin; or completing the prescription. |
| **Cancelled** | Cancelled before it started. | Patient (own), Staff, Doctor or Admin; or automatically when an advance payment is late. |
| **No-show** | The patient did not come. | Staff, Doctor or Admin, after the slot has started. |

Allowed moves:

- Pending → Confirmed or Cancelled
- Confirmed → In progress, No-show or Cancelled
- In progress ⇄ On hold
- In progress or On hold → Completed

Everything else is not allowed. For example, a Confirmed visit cannot jump straight to Completed (it must be started first), and a started visit cannot be cancelled.

---

## 12. Common questions

**The patient cannot book. Why?**
Most often the patient is not yet linked to the doctor. Check join requests and accept the patient. Other reasons: the chamber is switched off, the doctor is off that day, the date is too far ahead, or the serial is taken.

**Why is the patient's booking still Pending?**
It is waiting for the clinic to confirm. In an advance-only chamber it confirms automatically after payment.

**The booking disappeared.**
In an advance-only chamber, a booking not paid within 15 minutes is cancelled automatically.

**I cannot cancel a visit.**
Once a visit has started it cannot be cancelled. It can be put on hold or completed.

**I cannot mark a no-show.**
It is only possible after the slot's start time has passed.

**I cannot move a paid appointment.**
The new place has a different fee. For a cash payment, take it back to Due, move, then mark it Paid again. An online payment cannot be reversed by hand. Ask the Admin.

**Can staff complete a prescription?**
No. Staff prepare the draft. The doctor completes it.

**The patient cancelled after paying. What now?**
The payment shows **Refund due**. Handle the refund with the patient. The system records that it is owed.

---

## 13. Words used in this guide

| Word | Meaning |
|---|---|
| **Appointment** | A reserved place with a doctor. |
| **Serial** | The patient's number in the line. |
| **Turn** | One sitting of the doctor, e.g. Sunday 5 PM to 8 PM. |
| **Chamber** | The place where (or way in which) the doctor sees patients. |
| **Report show** | A short visit to show test reports. |
| **Advance payment** | Paying online before the visit. |
| **Refund due** | Money owed back after a paid appointment is cancelled. |
| **No-show** | The patient did not come. |
| **Reschedule** | Move an appointment to another time or place. |
| **Admin** | The person who manages the whole system. |
