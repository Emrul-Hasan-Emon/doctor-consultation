# Schedule, booking and rescheduling: complete guide

Written in simple English for anyone: administrators, doctors, clinic staff, managers and testers. No technical knowledge is needed.

State on 3 December 2026. More detail: [appointment statuses](appointment-statuses.md) and [fee plans and report shows](fee-plans.md).

## Contents

- [1. The whole picture](#1-the-whole-picture)
- [2. Words we use](#2-words-we-use)
- [3. The people and what they can do](#3-the-people-and-what-they-can-do)
- [4. Getting ready: doctor, patient, chamber](#4-getting-ready-doctor-patient-chamber)
- [5. The weekly schedule](#5-the-weekly-schedule)
- [6. Days off](#6-days-off)
- [7. How serials are worked out](#7-how-serials-are-worked-out)
- [8. Booking](#8-booking)
- [9. The life of an appointment](#9-the-life-of-an-appointment)
- [10. Rescheduling](#10-rescheduling)
- [11. Cancelling, completing, no-show](#11-cancelling-completing-no-show)
- [12. Journeys, role by role](#12-journeys-role-by-role)
- [13. Real-life situations](#13-real-life-situations)
- [14. Messages you may see](#14-messages-you-may-see)
- [15. What the system does not do yet](#15-what-the-system-does-not-do-yet)
- [16. Questions people ask](#16-questions-people-ask)
- [17. Test cases](#17-test-cases)

---

## 1. The whole picture

```mermaid
flowchart TD
    A[Admin adds the doctor and approves them] --> B[Chambers are added: own, hospital or online]
    B --> C[Weekly turns are set for each chamber]
    C --> D[Patient is added and linked to the doctor]
    D --> E[Someone books a date, turn and serial]
    E --> F{Appointment: Confirmed}
    F -->|Reschedule| F
    F -->|Cancel| G[Cancelled: the serial is free again]
    F -->|Start the consultation| H[In progress, can be put on hold]
    H -->|Finish| K[Completed]
    F -->|Patient does not come| I[No show]
    J[Doctor takes a day off] -.cancels that day's bookings after a confirmation.-> G
```

In short:

1. The doctor's **week** is set up once.
2. The system works out the **serials** from that week.
3. A patient is **booked** into one serial.
4. The booking can be **moved** or **cancelled** until the consultation starts.
5. The visit ends as **Completed** or **No show**.

---

## 2. Words we use

| Word | Meaning |
|---|---|
| Chamber | A place where the doctor sees patients. It can be their own room, a room in a hospital, or online. |
| Turn | A block of time on one weekday. Example: Monday 9:00 to 12:00. |
| Serial (also "slot") | One patient's place inside a turn. Serial 1 is first. |
| Max patients | The most serials a turn may have. |
| Report show list | A turn's second set of serials, where a chamber [keeps report shows apart](fee-plans.md#separate-report-show-serials). |
| Slot minutes | How long one patient gets. |
| Advance booking days | How far ahead a chamber can be booked. Normally 30 days. |
| Off date (day off) | One calendar day when the doctor sees nobody, anywhere. |
| Day off in the week | A weekday on which one chamber is always closed. |
| Appointment | A booking: one patient, one doctor, one date, one serial. |
| Linked patient | A patient who is on a doctor's list. Only linked patients can be booked. |
| Reschedule | Move an appointment to another time without cancelling it. |
| Visit type | **Consultation** or **Report show**. Every booking has one. |

The week starts on **Saturday** and ends on **Friday**. All dates and times are **Bangladesh time**.

---

## 3. The people and what they can do

| Role | Who they are | Where they work |
|---|---|---|
| **Admin** | The company's own team. Manages every doctor. | Admin portal (`/admin`) |
| **Doctor** | Manages only their own chambers, patients and appointments. | Doctor portal (`/doctor`) |
| **Doctor staff** | An assistant of one doctor. Works for that doctor only. | Doctor portal, choosing **I am staff** |
| **Patient** | The person visiting. | **No screen yet.** Others book for them. |

### Who can do what

| Action | Admin | Doctor | Staff | Patient |
|---|---|---|---|---|
| Add or approve a doctor | Yes | No | No | No |
| Add, change or delete chambers | Yes, any doctor | Own | Own doctor's | No |
| Set weekly turns | Yes | Own | Own doctor's | No |
| Add or remove an off date | Yes | Own | Own doctor's | No |
| See the day's schedule of all doctors | Yes | No | No | No |
| Add a new patient | Yes | Yes, onto own list | Yes, onto the doctor's list | No |
| Link an existing patient to a doctor | Yes | No | No | No |
| Book | Yes | Own patients | Own doctor's patients | No |
| Choose the serial while booking | Yes | No | No | No |
| Reschedule (and choose the serial) | Yes | Own | Own doctor's | No |
| Cancel | Yes | Own | Own doctor's | No |
| Confirm, start, hold, resume, complete, no show | Yes | Own | Own doctor's | No |
| Complete a prescription | No | Yes | **No** | No |
| Add or remove staff | Yes | Own | No | No |

A doctor or staff member can never see another doctor's appointments, chambers or patients. The system answers "not found".

### Doctor status

| Status | Can sign in | Can be booked |
|---|---|---|
| Approved and active | Yes | **Yes** |
| Pending | Yes, to set things up | No |
| Rejected, suspended or deactivated | No (their staff too) | No |

---

## 4. Getting ready: doctor, patient, chamber

Before the first booking, all four must be true:

1. The doctor is **approved and active**.
2. The doctor has at least one **active chamber** with turns.
3. The patient is **active**.
4. The patient is **linked** to that doctor.

### Chambers

| Type | Needs |
|---|---|
| Own chamber | Division, district and address |
| Hospital chamber | An active hospital, plus division, district and address |
| Online | No place. Each doctor can have **only one** |

Each chamber has its own:

- **Fee** (starts from the doctor's usual fee, can be changed)
- **Follow-up time frames and report show fees**, charged at booking (see [fee plans](fee-plans.md))
- **Advance booking days** (1 to 365; 30 if not set)
- **Active** switch

A chamber cannot be changed from online to a place, or from a place to online.

**Switching off or deleting a chamber** is refused while it has appointments from today onward that are not finished. Reschedule or cancel them first.

### Patients

- A mobile number can be registered once.
- If a doctor adds a number that already exists, the system says to ask the administrator to link that patient.
- A patient may be linked to several doctors. The last link cannot be removed.

---

## 5. The weekly schedule

For each chamber you set what happens on each weekday: **closed**, or one or more **turns**.

| A turn has | Rule |
|---|---|
| Start and end | End must be after start, on the same day (no night shift across midnight) |
| Max patients | At least 1, and no more than fit in the time |
| Slot minutes | 1 to 240. Starts from the doctor's usual visit length |

**Example of "fit":** 9:00 to 10:00 with 15 minutes each fits 4 patients. Asking for 5 is refused.

### No overlapping

A doctor cannot be in two places at once.

| Situation | Allowed? |
|---|---|
| Two turns of one chamber overlap | No |
| Own chamber 9:00 to 11:00 and hospital 10:00 to 12:00, same weekday | No |
| A chamber and online at the same time | No |
| One ends at 11:00, the next starts at 11:00 | Yes |
| Same hours on different weekdays | Yes |
| Two **different** doctors at the same hours | Yes |
| A switched-off chamber has the same hours | Yes, until you switch it on again (then it is checked) |

If two people save clashing hours at the same moment, only one is saved.

### Changing hours when people are already booked

"Booked" here means an appointment today or later that is not finished (pending, confirmed, in progress or on hold).

| Change to a booked turn | Allowed? |
|---|---|
| Move it to another weekday | No |
| Change its start, end or slot minutes | No |
| Remove it, switch it off, or close that weekday | No |
| Lower max patients below the highest booked serial | No |
| Lower report show places below the highest booked report serial | No |
| Raise max patients (if it still fits) | Yes |
| Add another turn | Yes |

To change booked hours, see [situation 6](#situation-6-the-doctors-hours-change-for-good).

Appointments keep their own copy of date, time and fee. Later changes to a chamber do not silently change an existing booking.

---

## 6. Days off

There are two kinds. Do not mix them up.

| | Weekly closed day | Off date |
|---|---|---|
| Meaning | "This chamber is closed every Friday" | "I am away on 16 December" |
| Applies to | One chamber | **All** chambers and online |
| Where | Chamber's weekly schedule | Schedule page, **Off dates** |

### Adding an off date

1. Press **Add off date**.
2. Choose the date (today or later) and, if you like, a reason.
3. If people are booked that day, the system tells you how many. Nothing changes yet.
4. Tick **Cancel existing appointments on that day** only if you really mean it, then add again.

What then happens:

- Every appointment of that day that has not started (pending or confirmed) is **cancelled**, with the reason "Doctor unavailable".
- The history records who did it.
- The day cannot be booked or rescheduled into.

> **Move first, then close the day.** If you want patients to keep a booking, **reschedule** them before adding the off date. After cancelling, they must be booked again by hand.

**Removing an off date** makes the day open again. Cancelled appointments are **not** brought back.

---

## 7. How serials are worked out

Serials are not typed in. The system calculates them from the turn.

Turn: **9:00 to 10:00, max 3 patients, 15 minutes each**

| Serial | From | To |
|---|---|---|
| 1 | 9:00 | 9:15 |
| 2 | 9:15 | 9:30 |
| 3 | 9:30 | 9:45 |

The number of serials is the **smaller** of "max patients" and "how many fit". Here 4 would fit, but the maximum is 3.

Each serial on a date is in one of three states:

| State | Meaning |
|---|---|
| Free | Can be booked |
| Booked | Someone has it |
| Past | Its time has gone, or the date is closed |

A **cancelled** appointment frees its serial.

A chamber can number report shows apart from consultations: see [separate report show serials](fee-plans.md#separate-report-show-serials).

---

## 8. Booking

```mermaid
sequenceDiagram
    participant P as Person booking
    participant S as System
    P->>S: Choose patient and chamber
    S-->>P: Dates and turns with free places
    P->>S: Choose date and turn (admin also chooses serial)
    S->>S: Check every rule again, while holding the turn
    alt all rules pass
        S-->>P: Booked: serial and time
    else a rule fails
        S-->>P: Message saying why
    end
```

### Admin: step by step

1. **Appointments → Book appointment**.
2. Choose the **doctor**.
3. Choose the **patient** (only that doctor's patients are listed).
4. Choose **In chamber** or **Online**, then the chamber.
5. Choose the **visit type**: consultation or report show. Each shows its fee ([fee plans](fee-plans.md)).
6. Choose a **date**. Closed dates say why.
7. Choose a **turn**.
8. Choose a **slot** (the first free one is already selected).
9. Check the fee in the summary, then press **Confirm booking**.

**Shortcut:** **Schedules** shows every doctor's day. Press **View slots**, then a free slot, and the booking form opens already filled.

### Doctor or staff: step by step

1. **Appointments → Book appointment** (or the same button on a patient's page).
2. Choose the **patient**. Not on the list? Add them under **Patients** first.
3. Choose the **chamber**.
4. Choose the **visit type**: consultation or report show.
5. Choose a **date**, then a **turn**. The fee shows beside the button.
6. Press **Book appointment**. The **first free serial** is given.

The screens show about the next 30 days.

### Every rule checked when booking

| Rule | If broken |
|---|---|
| Date is today or later | Refused |
| Date is inside the advance booking days | Refused |
| Doctor has no off date that day | Refused |
| Doctor is approved and active | Refused |
| Chamber is active and open that weekday | Refused |
| Turn is active and belongs to that weekday and chamber | Refused |
| Patient is active and linked to the doctor | Refused |
| Patient has no other live booking in **this turn on this date** | Refused |
| A report show: the patient has a completed consultation in the chamber, within the time the [fee plan](fee-plans.md) allows | Refused |
| The serial exists and is free | Refused |
| Today: the serial's time is still ahead | Refused |

If two people book the last place at the same moment, **one gets it** and the other is told it is gone.

The same patient **can** have bookings in two different turns, on different dates, or with different doctors.

### What a booking remembers

Date, serial, start and end time, length, **visit type**, **fee**, patient name and mobile, chamber, and who booked it. A visit priced by a time frame, and every report show, is marked **Follow-up**; a standard fee visit is marked **New**.

---

## 9. The life of an appointment

```mermaid
stateDiagram-v2
    [*] --> Confirmed: booked by admin, doctor or staff
    Confirmed --> Confirmed: rescheduled
    Confirmed --> Cancelled: cancelled, or doctor's off date
    Confirmed --> InProgress: start
    InProgress --> OnHold: hold
    OnHold --> InProgress: resume
    InProgress --> Completed: finish
    OnHold --> Completed: finish
    Confirmed --> NoShow: patient did not come
    Completed --> [*]
    Cancelled --> [*]
    NoShow --> [*]
```

| Status | Meaning | Can it change? |
|---|---|---|
| Pending | A patient's request, not yet confirmed (patients cannot book yet) | Yes |
| Confirmed | Waiting for the visit | Yes |
| In progress | The consultation has started | Yes |
| On hold | The consultation is paused | Yes |
| Completed | The consultation is finished | No |
| Cancelled | Will not happen | No |
| No show | The patient did not come | No |

Nothing closes by itself. A past appointment stays **Confirmed** until someone marks it.

Every change is written in the appointment's **history**, with who did it and when.

---

## 10. Rescheduling

Rescheduling **moves the same appointment**. It does not cancel and book again.

### What can change, and what cannot

| Can change | Cannot change |
|---|---|
| Date | Patient |
| Turn | Doctor |
| Serial | Appointment number |
| Chamber (of the same doctor, including online) | Who first booked it |

### Step by step (admin, doctor or staff)

1. Open the appointment.
2. Press **Reschedule**. The top line shows the present date, time and serial.
3. Keep the chamber or choose another.
4. Choose the **new date**, then the **turn**.
5. Choose the **serial** (the first free one is selected).
6. Write a reason if you wish (up to 200 letters).
7. Press **Reschedule**.

```mermaid
flowchart TD
    A[Open an appointment that has not started] --> B[Press Reschedule]
    B --> C[Pick chamber, date, turn, serial]
    C --> D{Do the booking rules pass?}
    D -->|No| E[Message shown, nothing changes]
    D -->|Yes| F[Same appointment moved]
    F --> G[Old serial is free again]
    F --> H[History says: Rescheduled, moved from old date and time]
```

### What happens to everything else

| Thing | After rescheduling |
|---|---|
| Status | Unchanged |
| Old serial | Free at once |
| Fee | Follows the [moving rules](fee-plans.md#moving-an-appointment). The window says whether it stays or changes before you move |
| A prescription already started | Stays with the appointment |
| History | "Rescheduled", who, when, old date and time, and your reason |
| Patient | **Not told automatically.** Call them |

### Rules

- Only a **Pending** or **Confirmed** appointment can be moved.
- The visit type cannot be changed by moving.
- The new time must pass **every booking rule** in [section 8](#every-rule-checked-when-booking). The appointment does not block itself.
- You must change something. Choosing the same date, turn and serial is refused.
- If two people move to the same serial at once, one succeeds.
- An appointment whose date has passed but is still Confirmed can be moved to a future time.
- There is no limit on how many times it can be moved.

---

## 11. Cancelling, the consultation, no show

### Cancel

- Only before the consultation starts (Pending or Confirmed). Any date.
- A reason is optional.
- The serial becomes free.
- It cannot be undone. To bring the patient back, book again.

### The consultation

- **Start consultation** is allowed **from the appointment date** (early on the day is fine).
- While running it can be **put on hold** and **resumed**.
- **Mark completed** is offered once it has started.
- Completing a **prescription** (doctor only) starts the consultation if needed and completes it.
- After marking completed by hand, a prescription can still be written.
- Only a completed consultation counts for [follow-up and report show fees](fee-plans.md).

### No show

- Allowed only **after the serial's start time**.
- No prescription can be written for it.

| Case | Cancel | Start | No show | Reschedule | Mark completed |
|---|---|---|---|---|---|
| Future date, Confirmed | Yes | No | No | Yes | No |
| Today, before the serial time | Yes | Yes | No | Yes | No |
| Today after the serial time, or a past date | Yes | Yes | Yes | Yes | No |
| In progress or On hold | No | No | No | No | Yes |
| Completed, Cancelled or No show | No | No | No | No | No |

---

## 12. Journeys, role by role

### 12.1 Admin

**Setting up a new doctor**

1. **Doctors** → add the doctor; set the status to **Approved**.
2. Open the doctor, add **chambers** and their weekly turns.
3. Add the doctor's **staff** if needed.
4. **Patients** → add patients and link them to the doctor.

**A normal day**

1. **Schedules** → see who sits today, how full each turn is, and who is booked.
2. Book patients who phone.
3. Move or cancel bookings on request.
4. Add off dates for a doctor who calls in.

**Finding a booking:** **Appointments**, then filter by date, doctor, status, or patient name or mobile.

### 12.2 Doctor

**First time**

1. Sign in; check **Profile** (visit length and fees).
2. **Chambers** → **Add chamber** or **Add online consultation**.
3. Set the weekly turns and **Save schedule**.
4. **Staff** → add an assistant.

**A normal day**

1. **Dashboard** → "To be seen today" and "Coming up".
2. Open a visit → **Start consultation** → **Write prescription** → **Complete**.
3. Mark **No show** for those who did not come.

**When plans change**

- One patient: open the appointment → **Reschedule**.
- Whole day: reschedule those who can move, then **Schedule** → **Add off date**.

### 12.3 Doctor staff

1. Sign in with **I am staff**.
2. Add new patients, book, reschedule and cancel.
3. Keep chambers, turns and off dates up to date.
4. Prepare prescription drafts. **Only the doctor can complete them.**

Staff cannot manage other staff or change the doctor's profile. If the staff account is switched off, or the doctor is suspended, access stops at once.

### 12.4 Patient

There is no patient screen yet. A patient:

1. Phones or visits.
2. Is added and booked by the admin, doctor or staff.
3. Is told the date, serial and time by that person.
4. Asks the same people to move or cancel.

---

## 13. Real-life situations

### Situation 1: A patient calls to change the date
Open the appointment → **Reschedule** → new date and serial. Tell them the new time.

### Situation 2: The doctor is ill today
- If patients can come another day: reschedule each one first.
- Then add today as an **off date**. Tick the cancel box for anyone left.
- Phone the patients. The system sends nothing.

### Situation 3: The doctor takes a week of leave
Add one off date for **each** day. For each day with bookings, move them first or confirm the cancellation.

### Situation 4: A public holiday for one chamber only
An off date closes **all** chambers. To close one chamber for one date there is no button. Move or cancel those bookings and avoid booking that date there.

### Situation 5: The patient wants the hospital instead of the own chamber
**Reschedule** and change the chamber. The fee is worked out from the hospital chamber's plan; the window shows it before you move. A report show can move there only if the patient has had a consultation there.

### Situation 6: The doctor's hours change for good
Booked turns cannot be edited. So:
1. **Add** the new turn (it must not overlap the old one) and save.
2. **Reschedule** each booked patient into it.
3. **Remove** the old turn and save.

If the new hours overlap the old ones, first move the patients to another day or turn, then change the turn.

### Situation 7: Too many patients want one turn
Raise **max patients** if the time allows, or lower the slot minutes (only when nobody is booked), or add another turn.

### Situation 8: A patient came on the wrong day
Open their appointment → **Reschedule** → today, if a serial with a later time is free.

### Situation 9: A walk-in while the turn is running
Only serials whose time has **not** passed can be given, and the free count shows only those. When none is left, today is not offered (the daily schedule says "Time passed"). Add a later turn if the doctor will keep seeing patients.

### Situation 10: The patient missed the visit and calls next day
If it is still Confirmed, **Reschedule** it. If someone already marked No show, book a new appointment.

### Situation 11: Booked the wrong patient
**Cancel** it and book the right one. The patient of an appointment cannot be changed.

### Situation 12: Booked with the wrong doctor
**Cancel** and book with the right doctor. Rescheduling stays with one doctor.

### Situation 13: The chamber is closing
Move or cancel its unfinished appointments, then switch it off or delete it.

### Situation 14: A doctor is suspended while patients are booked
Their appointments **stay as they are**. They cannot be rescheduled, because a suspended doctor cannot be booked. An admin must cancel them and tell the patients.

### Situation 15: A doctor or patient is to be deleted
Refused while they have unfinished appointments from today onward. A doctor also cannot be deleted while some patient has no other doctor.

---

## 14. Messages you may see

| Message (or part of it) | Why | What to do |
|---|---|---|
| Cannot book a date in the past | Old date | Choose today or later |
| Date is beyond the ... advance booking window | Too far ahead | Choose a nearer date, or raise the chamber's advance booking days |
| Doctor is off on this date | Off date | Choose another date |
| Chamber is closed on this day | Weekly closed day or chamber off | Another date or chamber |
| Doctor is not approved and active | Doctor status | Ask the admin |
| Patient is not active / not linked to this doctor | Patient record | Admin activates or links them |
| Patient already has an appointment in this turn on this date | Double booking | Use that appointment, or another turn |
| Slot already booked | Someone took it | Choose another serial |
| No free slot left in this turn | Full | Another turn or date |
| Slot has already started / All free slots of this turn have already started | Too late today | Later turn or another date |
| Choose a different date, turn or serial | Nothing changed | Change something |
| Only an appointment that has not started can be rescheduled | It has started or is closed | Book a new one |
| A consultation that has started cannot be cancelled | It is running | Complete it |
| This appointment is already completed / cancelled / a no-show | It is closed | Book a new one |
| Start the consultation before completing it | Not started | Start it first |
| Cannot start a consultation before its date | Too early | Wait for the date |
| Cannot mark a no-show before the slot starts | Too early | Wait for the time |
| A report show needs a completed consultation in this chamber | No history here | Book a consultation |
| The report show time has passed; book a consultation instead | Past every report time frame | Book a consultation |
| No free report show serial left in this turn | The report list is full | Another turn or date |
| This turn takes no report shows | Its report places are 0 | Another turn |
| ... report show places cannot go below ... | A report serial is booked | Keep the places, or move that booking |
| ... upcoming report show(s) with a separate serial ... | Switching to one shared list | Move or cancel them first |
| Add at least one report show fee with its time frame | Charging without a time frame | Add one, or switch charging off |
| ... scheduled appointment(s) exist on this date | Adding an off date | Move them, or tick the cancel box |
| Doctor is already off on this date | Off date exists | Nothing to do |
| ... overlaps ... | Two places at once | Change the hours |
| ... day, start, end and slot duration cannot change | The turn is booked | See situation 6 |
| Chamber has ... scheduled appointment(s) | Switching off or deleting | Move or cancel them first |
| This doctor already has online consultation | Second online | Use the existing one |

---

## 15. What the system does not do yet

| Missing | Effect today |
|---|---|
| Booking by patients | No patient app or website |
| SMS or reminders | Nobody is told about booking, moving or cancelling |
| Payment | The fee is recorded; paid or unpaid is not tracked |
| Picking a serial when the doctor or staff book | They get the first free one (they can then reschedule to another serial) |
| Adding a patient inside the booking form | Add them under Patients first |
| Closing one chamber for one date | Only a full off date exists |
| Booking several days of leave at once | One off date per day |
| Booking more than about 30 days ahead on screen | The screens show about 30 days, even if the chamber allows more |
| Waiting list | |
| Printed serial slip | |

Also note:

- On the day itself, the admin screen offers **Mark no-show** before the serial time; the system then refuses it.

---

## 16. Questions people ask

**Does rescheduling make a new appointment?**
No. It is the same one with a new time.

**Is the old serial kept for the patient?**
No. It is free at once.

**Does the patient pay a different fee after rescheduling?**
Sometimes. It stays while the time frame that set it still covers the new date; otherwise, and in another chamber, it is worked out again. The window shows the fee before you move. See [moving rules](fee-plans.md#moving-an-appointment).

**Can I undo a reschedule?**
Reschedule again, back to the old time, if it is still free and in the future.

**Can I undo a cancellation?**
No. Book again.

**I removed an off date. Where are my patients?**
Cancelled appointments stay cancelled. Book them again.

**Can staff reschedule?**
Yes, for their own doctor. The history shows it was staff.

**Why can I not change my turn time?**
People are booked in it.

**Why is a date missing from the list?**
It is closed, full, past, or too far ahead.

**Can one patient see two doctors at the same time?**
The system does not check this. Please check yourself.

---

## 17. Test cases

For the full step-by-step list, use [test scenarios](test-scenarios.md). The tables below are the short version.

**Checked** column:
- **Auto** = a computer test checks it each time the tests run (on the server, not by clicking).
- **Once** = tried one time.
- **By hand** = a person needs to check it. Not verified for this document.

Use **test data only**. Write Pass or Fail in your own copy.

**You need:** an admin, a doctor, that doctor's staff, a second doctor, two patients, one own chamber, one hospital chamber and one online.

### A. Chambers and weekly schedule

| ID | Do this | You should see | Checked |
|---|---|---|---|
| A1 | Add own, hospital and online chambers with different fees | All saved, each with its fee | Auto |
| A2 | Add a second online consultation | Refused | Auto |
| A3 | Own chamber without an address; hospital chamber without a hospital | Refused | Auto |
| A4 | Give two chambers overlapping hours on one weekday | Refused, naming the clash | Auto |
| A5 | Hours that only touch; same hours on another weekday | Saved | Auto |
| A6 | Two overlapping turns in one chamber | Refused | Auto |
| A7 | End before start; too many patients for the time | Refused | Auto |
| A8 | Switch on a chamber whose hours now clash | Refused | Auto |
| A9 | Save clashing hours from several windows at once | Only one saved | Auto |
| A10 | Two doctors with the same hours | Both saved | Auto |

### B. Booked turns and days off

| ID | Do this | You should see | Checked |
|---|---|---|---|
| B1 | Change the time of a booked turn, or remove it | Refused | Auto |
| B2 | Lower max patients below a booked serial | Refused | Auto |
| B3 | Add a turn or more places to a booked day | Saved | Auto |
| B4 | Switch off or delete a booked chamber | Refused | Auto |
| B5 | Add an off date on a booked day without ticking cancel | Refused with the number | Auto |
| B6 | Tick cancel and add it | Appointments cancelled; day closed | Auto |
| B7 | Add the same off date twice | Refused | Auto |
| B8 | Add an off date in the past | Refused | Auto |
| B9 | Remove an off date | Day open; old appointments stay cancelled | Auto (day open), by hand (stay cancelled) |

### C. Booking

| ID | Do this | You should see | Checked |
|---|---|---|---|
| C1 | Book two patients in one turn | Different serials, fee from the chamber's plan | Auto |
| C2 | Book the same patient twice in one turn and date | Refused | Auto |
| C3 | Book a cancelled serial again | Allowed | Auto |
| C4 | Book on an off date | Refused | Auto |
| C5 | Book with a pending doctor | Refused | Auto |
| C6 | Many people try for the last places at once | Exactly that many succeed | Auto |
| C7 | Book a past date, or beyond the booking days | Refused | Auto (rules), by hand (screen) |
| C8 | Book today after the serial time | Refused; the time is not counted as free | Auto |
| C9 | Book a patient not linked to the doctor | Refused | Auto |
| C10 | Admin: from Schedules, press a free slot | Booking form filled | By hand |
| C11 | Doctor books from a patient's page | Patient already chosen | By hand |

### D. Rescheduling

| ID | Do this | You should see | Checked |
|---|---|---|---|
| D1 | Move to another date | Same appointment, same fee, history shows it | Auto; once on screen (doctor and admin) |
| D2 | Book the old serial for someone else | Allowed | Auto |
| D3 | Move to another chamber | Fee from that chamber's plan | Auto (server), by hand (message on screen) |
| D4 | Staff moves it | Allowed; history says staff | Auto |
| D5 | Choose the same date, turn and serial | Refused | Auto |
| D6 | Move to a taken serial | Refused | Auto |
| D7 | Move to a past date, too far ahead, or an off date | Refused | Auto |
| D8 | Move where the patient already has a booking in that turn | Refused | Auto |
| D9 | Change only the serial in the same turn | Allowed | Auto |
| D10 | Another doctor tries to move it | Not found | Auto |
| D11 | Move into another doctor's chamber | Not found | Auto |
| D12 | Two appointments moved to one serial at once | One succeeds | Auto |
| D13 | Move an appointment that has a draft prescription | Draft stays with it | Auto |
| D14 | Move a started, cancelled or completed appointment | Refused; no button | Auto (server), by hand (screen) |
| D15 | Move a past appointment that is still Confirmed | Allowed to a future time | By hand |
| D16 | Write a reason | Shown in the history | Auto |

### E. Closing a visit

| ID | Do this | You should see | Checked |
|---|---|---|---|
| E1 | Cancel a confirmed appointment | Cancelled; serial free | Auto |
| E2 | Cancel or mark no-show a completed one | Refused | Auto |
| E3 | Start, hold, resume and complete on the day | Completed, each step in the history | Auto |
| E4 | Start before the date, or complete without starting | Refused | Auto (rule), by hand (screen) |
| E5 | Mark no-show before the serial time | Refused | Auto (rule), by hand (screen) |
| E6 | Mark no-show on a past appointment | No-show | Auto |

### F. Access

| ID | Do this | You should see | Checked |
|---|---|---|---|
| F1 | Doctor opens another doctor's chamber or appointment | Not found | Auto (reschedule), by hand (the rest) |
| F2 | Staff opens the Staff page or changes the profile | Not allowed | Auto |
| F3 | Suspend a doctor | Doctor and staff are signed out | Auto |
| F4 | Delete a doctor with upcoming bookings | Refused | Auto |
| F5 | Delete a patient with upcoming bookings | Refused | By hand |

### G. Two things at the same moment

| ID | Do this | You should see | Checked |
|---|---|---|---|
| G1 | One person presses Book several times | One booking | Auto |
| G2 | Cancel several times, or complete and cancel together | Only one takes effect | Auto |
| G3 | Book while the chamber is deleted or switched off | No booking is left in a removed chamber | Auto |
| G4 | Book while the patient or doctor is deleted | No booking is left for them | Auto |
| G5 | Book while the weekly hours are saved | Both answer properly; nothing breaks | Auto |
| G6 | Book while a day off is added | No booking is left on that day | Auto |
| G7 | Two appointments swap times at once | Both move | Auto |
