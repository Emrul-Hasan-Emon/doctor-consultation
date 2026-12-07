# Booking and scheduling: test scenarios anyone can run

Written in simple English. You do not need to know programming.

How the features work is explained in the [booking guide](schedule-and-booking-guide.md).

## How to use this document

1. Do the [preparation](#preparation) once.
2. Go through the tables. Each row is one test.
3. Do what **Do this** says. Compare with **You should see**.
4. Write **Pass** or **Fail** in the **Result** column of your own copy.
5. For every Fail, note what you did, what you saw, the date and time, and take a screenshot.

**Computer** column:
- **Yes** = an automatic test also checks the rule on the server. It does **not** check the screen, so testing by hand is still useful.
- **No** = only a person checks it.

> Use **made-up data only**. Never test on real patients.

## Contents

- [Preparation](#preparation)
- [A. Signing in](#a-signing-in)
- [B. Chambers](#b-chambers)
- [C. Weekly turns](#c-weekly-turns)
- [D. Changing a schedule that has bookings](#d-changing-a-schedule-that-has-bookings)
- [E. Days off](#e-days-off)
- [F. Patients](#f-patients)
- [G. Booking by the admin](#g-booking-by-the-admin)
- [H. Booking by the doctor and staff](#h-booking-by-the-doctor-and-staff)
- [I. Booking window and closed dates](#i-booking-window-and-closed-dates)
- [J. Booking for today](#j-booking-for-today)
- [K. Serials and full turns](#k-serials-and-full-turns)
- [L. Rescheduling](#l-rescheduling)
- [M. Cancel, the consultation and no-show](#m-cancel-the-consultation-and-no-show)
- [N. Prescription and the visit](#n-prescription-and-the-visit)
- [O. Lists, search and dashboard](#o-lists-search-and-dashboard)
- [P. Doctor or patient changes after booking](#p-doctor-or-patient-changes-after-booking)
- [Q. Deleting](#q-deleting)
- [R. Who is allowed to see and do what](#r-who-is-allowed-to-see-and-do-what)
- [S. Two people at the same moment](#s-two-people-at-the-same-moment)
- [T. Screen behaviour](#t-screen-behaviour)
- [V. Fee plans and report shows](#v-fee-plans-and-report-shows)
- [W. Separate report show serials](#w-separate-report-show-serials)
- [U. Checks only a developer can run](#u-checks-only-a-developer-can-run)
- [Known limits: do not report these](#known-limits-do-not-report-these)
- [Summary sheet](#summary-sheet)

---

## Preparation

### Start the system (ask a developer)

The server (`backend`, port 3001) and the website (`web`, port 3000) must be running.

| Screen | Address |
|---|---|
| Admin | `http://localhost:3000/admin` |
| Doctor and staff | `http://localhost:3000/doctor` |

The first admin account is set by the developer (see `backend/.env.example`).

### Create this test data (as admin)

| Name here | What to create |
|---|---|
| **Doctor 1** | Status **Approved**, fee 500, visit length 15 minutes |
| **Doctor 2** | Status **Approved** |
| **Doctor P** | Status **Pending** |
| **Staff 1** | Staff of Doctor 1 |
| **Patient A, B, C, D, E** | Linked to Doctor 1 |
| **Patient X** | Linked to Doctor 2 only |
| **Hospital H** | Any active hospital |

### Create these chambers for Doctor 1

| Name here | Type | Every day | Max | Minutes | Fee |
|---|---|---|---|---|---|
| **Own** | Own chamber | 09:00 to 10:00 | 4 | 15 | 500 |
| **Hosp** | Hospital H | 14:00 to 15:00 | 4 | 15 | 900 |
| **Online** | Online | 20:00 to 21:00 | 3 | 20 | 600 |

### Tips

- **"Tomorrow"** means any date after today. Use a different date for different tests so they do not disturb each other.
- To test **today**, create an extra chamber with a turn that has partly passed (for example starting one hour ago and ending in two hours).
- To test a **past** appointment, book it for today and come back tomorrow.
- For "two people" tests use two browsers, or one normal and one private window.

---

## A. Signing in

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| A1 | Admin signs in with the right password | Admin dashboard | Yes | |
| A2 | Doctor signs in choosing **I am a doctor** | Doctor dashboard | Yes | |
| A3 | Staff signs in choosing **I am staff** | Doctor portal, without the Staff menu | Yes | |
| A4 | Staff signs in choosing **I am a doctor**, and the opposite | Refused | Yes | |
| A5 | Wrong password | Refused with a message | No | |
| A6 | Wrong password many times | The account is blocked for a while | No | |
| A7 | Open a portal page without signing in | Sent to the sign-in page | No | |
| A8 | Doctor P (pending) signs in | Can sign in | No | |
| A9 | Suspend a doctor, then sign in as them | Refused | Yes | |

---

## B. Chambers

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| B1 | Add own, hospital and online chambers with different fees | Each saved with its own fee | Yes | |
| B2 | Add a chamber without writing a fee | It takes the doctor's usual fee | No | |
| B3 | Own chamber without division, district or address | Refused | Yes | |
| B4 | Hospital chamber without a hospital | Refused | Yes | |
| B5 | Add a second online consultation | Refused: already has one | Yes | |
| B6 | Delete the online consultation, add it again | Allowed | Yes | |
| B7 | Switch a chamber without bookings off | Saved; it cannot be booked | Yes | |
| B8 | Delete a chamber without bookings | Removed | Yes | |
| B9 | Doctor adds, edits and deletes own chamber | Works | Yes | |
| B10 | Staff does the same | Works | Yes | |
| B11 | Admin does the same for any doctor | Works | Yes | |

---

## C. Weekly turns

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| C1 | Add a turn and press **Save schedule** | Saved and shown | Yes | |
| C2 | Use **Copy to other days** | The chosen days get the same turns | No | |
| C3 | Switch a weekday to **Off** | No turns that day; not bookable | Yes | |
| C4 | A weekday open with no turns | Nothing to book that day | No | |
| C5 | End time before start time | Refused | Yes | |
| C6 | Start and end the same | Refused | Yes | |
| C7 | Max patients more than fit (09:00 to 10:00, 15 min, max 5) | Refused: they do not fit | Yes | |
| C8 | Max patients 0 | Refused | No | |
| C9 | Two turns of one chamber that overlap | Refused | Yes | |
| C10 | Another chamber with **exactly** the same hours | Refused: overlaps | Yes | |
| C11 | Hours that overlap partly (08:00 to 09:30 against 09:00 to 10:00) | Refused | Yes | |
| C12 | Hours inside another turn, or surrounding it | Refused | Yes | |
| C13 | Online hours over a chamber's hours | Refused | Yes | |
| C14 | One turn ends at 10:00, another starts at 10:00 | Allowed | Yes | |
| C15 | Same hours on a different weekday | Allowed | Yes | |
| C16 | Doctor 2 uses the same hours as Doctor 1 | Allowed | Yes | |
| C17 | A switched-off chamber with clashing hours, then switch it on | Allowed while off; refused when switching on | Yes | |

---

## D. Changing a schedule that has bookings

First book Patient A in **Own** for a coming date.

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| D1 | Change the start time of that turn | Refused | Yes | |
| D2 | Change the end time | Refused | Yes | |
| D3 | Change the minutes per patient | Refused | No | |
| D4 | Move the turn to another weekday | Refused | Yes | |
| D5 | Remove the turn | Refused | Yes | |
| D6 | Switch that weekday off | Refused | Yes | |
| D7 | Lower max patients below the booked serial | Refused | Yes | |
| D8 | Raise max patients (if they fit) | Saved | Yes | |
| D9 | Add another turn the same day | Saved | Yes | |
| D10 | Switch the chamber off | Refused: has appointments | Yes | |
| D11 | Delete the chamber | Refused: has appointments | Yes | |
| D12 | Cancel the booking, then remove the turn | Allowed; the old appointment still shows its time | Yes | |
| D13 | Change the chamber's fee | The existing booking keeps the old fee; new ones get the new fee | Yes | |

---

## E. Days off

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| E1 | Add an off date without bookings | Added; that date cannot be booked | Yes | |
| E2 | Add it with a reason | Reason shown in the list | No | |
| E3 | Add the same date again | Refused: already off | Yes | |
| E4 | Choose a past date | Refused | Yes | |
| E5 | Add an off date on a booked date | Message with the number of appointments; nothing cancelled yet | Yes | |
| E6 | Then press Cancel (close the window) | Appointments unchanged | No | |
| E7 | Tick **Cancel existing appointments on that day** and add | Appointments not yet started are cancelled with "Doctor unavailable" | Yes | |
| E8 | Bookings in **two chambers** that day | Both cancelled | Yes | |
| E9 | A booking on the next day | Not touched | Yes | |
| E10 | An already cancelled appointment that day | Keeps its own reason | Yes | |
| E11 | Try to book or reschedule into the off date | Date not offered / "Doctor off" | Yes | |
| E12 | Remove the off date | Date bookable again | Yes | |
| E13 | Look at the cancelled appointments after removing | Still cancelled | No | |
| E14 | Open one cancelled appointment | History shows who added the day off | Yes | |

---

## F. Patients

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| F1 | Doctor adds a new patient | On the doctor's list | No | |
| F2 | Doctor adds a mobile already on their list | "This patient is already on your list" | No | |
| F3 | Doctor adds a mobile registered to another doctor's patient | Asked to contact the administrator | No | |
| F4 | Wrong mobile number format | Refused | No | |
| F5 | Admin links an existing patient to Doctor 1 | Patient appears for Doctor 1 | Yes | |
| F6 | Admin removes one of a patient's two doctors | Removed | Yes | |
| F7 | Admin removes the only doctor | Refused | No | |

---

## G. Booking by the admin

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| G1 | Appointments → Book: doctor, patient, chamber, visit type, date, turn, slot, **Confirm booking** | Appointment page, status **Confirmed** | Yes | |
| G2 | Look at the fee of a first visit | The chamber's consultation fee | Yes | |
| G3 | Choose the third serial | Booked as serial 3 with its time | Yes | |
| G4 | Do not choose a serial | The first free one is selected | Yes | |
| G5 | Look at the patient list | Only patients linked to that doctor | No | |
| G6 | Change the doctor halfway | Later choices are cleared | No | |
| G7 | Switch between **In chamber** and **Online** | Only that kind of chamber is listed | No | |
| G8 | Press **Confirm booking** before finishing | Button cannot be pressed | No | |
| G9 | **Schedules** → View slots → press a free slot | Booking form already filled | No | |
| G10 | Book Patient A twice in the same turn and date | "Patient already has an appointment in this turn on this date" | Yes | |
| G11 | Same patient, same date, **another turn** | Allowed | No | |
| G12 | Two bookings in one turn by two patients | Different serials | Yes | |
| G13 | History of the new appointment | "Booked by Admin" | No | |
| G14 | Try to pick a date before choosing the visit type | The date step is locked | No | |

---

## H. Booking by the doctor and staff

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| H1 | Doctor books: patient, chamber, visit type, date, turn | Booked with the first free serial; the fee was shown before | Yes | |
| H2 | Staff books | Booked; history says staff | Yes | |
| H3 | Open a patient and press **Book appointment** | Patient already chosen | No | |
| H4 | Look at the patient list | Only own patients | Yes | |
| H5 | Look at the chambers | Only own chambers | Yes | |
| H6 | Look at the dates | Only dates with a free place | No | |
| H7 | Book the same patient twice in one turn | Refused with a message | Yes | |
| H8 | A day with only one open turn | The turn is chosen for you | No | |

---

## I. Booking window and closed dates

Create a chamber that allows booking **3 days** ahead.

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| I1 | Book 3 days ahead | Allowed | Yes | |
| I2 | Look 4 days ahead | Not offered / "Too far ahead" | Yes | |
| I3 | Look at yesterday | Not offered | Yes | |
| I4 | A weekday marked Off | "Chamber closed", or not offered | Yes | |
| I5 | A switched-off chamber | Not listed, or all dates closed | Yes | |
| I6 | A weekday with no turns | "No turns", or not offered | No | |
| I7 | A pending doctor (Doctor P) | Cannot be booked | Yes | |
| I8 | A chamber allowing 60 days | Screens still show about 30 days (known limit) | No | |
| I9 | Book on the last day of a month and the first of the next | Both correct | No | |
| I10 | Just after midnight (Bangladesh time), look at "today" | Shows the new date | Yes | |

---

## J. Booking for today

Use a turn that has partly passed.

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| J1 | Admin opens today's slots | Passed ones greyed as past | Yes | |
| J2 | Try to choose a passed slot | Cannot be chosen | Yes | |
| J3 | Book without choosing | The first slot whose time is still ahead | Yes | |
| J4 | Count the "free" places | Only the ones still ahead | Yes | |
| J5 | A turn that has completely ended | Doctor: today not listed. Admin: **None left** | Yes (server), No (words) | |
| J6 | **Schedules** for today, ended turn with empty places | **Time passed**, not "9 left" | No | |
| J7 | **Schedules** for today, turn where all places are taken | **Full** | No | |
| J8 | Leave the booking page open until the slot time passes, then confirm | Refused: already started | No | |

---

## K. Serials and full turns

Create a chamber: 09:00 to 12:00, max 3, 20 minutes.

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| K1 | Book three patients | Serials 1, 2, 3 at 9:00, 9:20, 9:40 | Yes | |
| K2 | Try a fourth | No free place | Yes | |
| K3 | Look at the date list | That date is full | Yes | |
| K4 | Cancel serial 2 and book again | The new booking gets serial 2 | Yes | |
| K5 | Max patients 1 | Only one booking per date | No | |
| K6 | Same turn on the next week's date | Starts again from serial 1 | No | |

---

## L. Rescheduling

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| L1 | Open a confirmed appointment | A **Reschedule** button | No | |
| L2 | Press it | Present date, time and serial at the top | No | |
| L3 | Move to another date | Same appointment number, new date, still Confirmed | Yes | |
| L4 | Look at the history | "Rescheduled" with the old date and time | Yes | |
| L5 | Write a reason | Shown in the history | Yes | |
| L6 | Move within the same turn to another serial | Allowed | Yes | |
| L7 | Move to another turn the same day | Allowed | No | |
| L8 | Move from Own to Hosp | The window says the fee changes from 500 to 900, then it does | Yes (fee), No (message) | |
| L9 | Change Own's fee, then move within Own | The window says the fee stays | Yes (fee) | |
| L10 | Move to Online | Allowed, online fee | Yes | |
| L11 | Book the old serial for another patient | Allowed | Yes | |
| L12 | Press **Keep the time** | Nothing changes | No | |
| L13 | Choose the same date, turn and serial | "Choose a different date, turn or serial", or that serial is not offered | Yes | |
| L14 | A serial someone else has | Not offered; refused | Yes | |
| L15 | A full turn | Cannot be chosen | Yes | |
| L16 | A past date, or beyond the window | Not offered | Yes | |
| L17 | An off date | Not offered | Yes | |
| L18 | A turn where the patient already has a booking | Refused | Yes | |
| L19 | Move several times | Each move is in the history | Yes | |
| L20 | Staff moves it | Works; history says staff | Yes | |
| L21 | Admin moves a doctor's booking | Works; history says admin | Yes | |
| L22 | A started, cancelled, completed or no-show appointment | No Reschedule button | Yes (server) | |
| L23 | A past appointment still Confirmed | Can be moved to a coming date | No | |
| L24 | Two appointments exchange their dates | Both work | Yes | |

---

## M. Cancel, the consultation and no-show

Statuses are explained in [appointment statuses](appointment-statuses.md).

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| M1 | Cancel with a reason | Cancelled; reason and who cancelled are shown | Yes | |
| M2 | Cancel without a reason | Cancelled | Yes | |
| M3 | A very long reason | The box stops at 255 letters | Yes (server) | |
| M4 | Close the cancel window without confirming | Unchanged | No | |
| M5 | A cancelled appointment | No more action buttons | Yes (server) | |
| M6 | Admin: a coming appointment | **Start consultation** and **Mark no-show** cannot be pressed | Yes (server) | |
| M7 | Doctor: a coming appointment | Those buttons are not shown | No | |
| M8 | Today, even before the serial time: **Start consultation** | Status **In progress** | Yes | |
| M9 | **Put on hold**, then **Resume** | **On hold**, then **In progress** again; both in the history | Yes | |
| M10 | **Mark completed** while in progress, and on another while on hold | Completed | Yes | |
| M11 | A confirmed appointment that has not started | No **Mark completed** button | Yes (server) | |
| M12 | A started consultation | No **Cancel** or **Reschedule** | Yes (server) | |
| M13 | Today, before the serial time: no-show | Refused or not shown | Yes (server) | |
| M14 | After the serial time: no-show | Status **No show** | Yes | |
| M15 | A completed appointment: try to cancel or mark no-show | Not possible | Yes | |
| M16 | A past appointment nobody marked | Still **Confirmed** | No | |
| M17 | Choose "no" in a confirmation window | Nothing changes | No | |

---

## N. Prescription and the visit

Only the parts that touch booking.

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| N1 | Today's visit: write and **Complete** the prescription | Visit becomes Completed | Yes | |
| N2 | Coming visit: try to complete | Not possible before the date | Yes | |
| N3 | Staff tries to complete | Not possible | Yes | |
| N4 | Cancelled visit | No writing button | Yes (server) | |
| N5 | No-show visit | No writing button | Yes (server) | |
| N6 | Visit completed by hand (start, then mark completed) | A prescription can still be written | Yes | |
| N7 | Start a draft, then reschedule the visit | The draft is still there | Yes | |

---

## O. Lists, search and dashboard

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| O1 | Admin: Today, Tomorrow and This week buttons | Only those dates | No | |
| O2 | Filter by From and To | Only that range | Yes | |
| O3 | Filter by doctor | Only that doctor | Yes | |
| O4 | Filter by status | Only that status | Yes | |
| O5 | Search by patient name or mobile | Matching appointments | Yes (server) | |
| O6 | Search `%` or odd characters | No error | Yes | |
| O7 | **Clear filters** | Everything again | No | |
| O8 | More than 20 appointments | Page buttons work | Yes (server) | |
| O9 | Doctor: Today, Upcoming, Past, All | Correct appointments in each | No | |
| O10 | Doctor dashboard | Today's list and "Coming up" match | Yes (numbers) | |
| O11 | Book, cancel or move, then go back to the list | The list is already updated | No | |
| O12 | Admin **Schedules**: choose a date and a doctor | Turns with booked counts | No | |
| O13 | Admin **Schedules** on an off date | The doctor shows as off | No | |

---

## P. Doctor or patient changes after booking

Book first, then make the change.

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| P1 | Suspend the doctor | The appointment stays; new booking refused | Yes | |
| P2 | Try to reschedule it | Refused: doctor not approved | Yes | |
| P3 | Cancel it | Allowed | Yes | |
| P4 | Make the patient inactive | New booking and reschedule refused | Yes | |
| P5 | Remove the patient's link to that doctor | New booking and reschedule refused; cancel allowed | Yes | |
| P6 | Switch off a staff member who is signed in | Their next action signs them out | Yes | |
| P7 | Suspend the doctor while staff are signed in | Staff are signed out | Yes | |

---

## Q. Deleting

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| Q1 | Delete a doctor with upcoming bookings | Refused | Yes | |
| Q2 | Cancel them, then delete | Allowed; old appointments remain readable | Yes | |
| Q3 | Delete a doctor who is a patient's only doctor | Refused | Yes | |
| Q4 | Delete a patient with upcoming bookings | Refused | No | |
| Q5 | Delete a hospital used by a chamber | Refused | Yes | |
| Q6 | Delete a chamber with only past or cancelled bookings | Allowed; old appointments still show it | No | |

---

## R. Who is allowed to see and do what

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| R1 | Doctor 2 types the address of Doctor 1's appointment | Not found | Yes | |
| R2 | Doctor 2's list, search and dashboard | Nothing of Doctor 1 | Yes | |
| R3 | Doctor 2 tries to open Doctor 1's chamber | Not found | Yes (server) | |
| R4 | Staff 1 looks at appointments | Only Doctor 1's | Yes | |
| R5 | Staff opens the Staff page | Not allowed | Yes | |
| R6 | Doctor opens an `/admin` page | Asked to sign in as admin | Yes (server) | |
| R7 | Sign out, then press the browser's Back button | No private information usable | No | |
| R8 | Sign out and sign in as another person | Nothing from the first person is visible | No | |

---

## S. Two people at the same moment

Use two browsers. Prepare both screens, then press the buttons one right after the other.

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| S1 | Both choose the same serial and confirm | One succeeds; the other sees "already booked" and a fresh list | Yes | |
| S2 | Both book the last place | One succeeds | Yes | |
| S3 | Press **Book** twice quickly | One booking | Yes | |
| S4 | Both cancel the same appointment | Cancelled once | Yes | |
| S5 | One completes while the other cancels | Only one happens | Yes | |
| S6 | One reschedules while the other cancels | The appointment ends Cancelled, or the cancel is refused clearly | Yes | |
| S7 | Both move different appointments into one serial | One succeeds | Yes | |
| S8 | One books while the other deletes the chamber | No booking is left in a deleted chamber | Yes | |
| S9 | One books while the other switches the chamber off | No booking in a switched-off chamber | Yes | |
| S10 | One books while the other deletes the patient or doctor | No booking left for a deleted person | Yes | |
| S11 | One books while the other saves the weekly hours | Both get a clear answer; no "server error" | Yes | |
| S12 | One books while the other adds a day off | No booking left on that day | Yes | |
| S13 | Two people save clashing hours | One is refused | Yes | |

---

## T. Screen behaviour

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| T1 | Use a narrow window or a phone | Buttons and lists remain usable | No | |
| T2 | Refresh the page on each booking screen | No error | No | |
| T3 | Use the keyboard only (Tab, Enter, Esc) | Everything reachable; Esc closes windows | No | |
| T4 | Switch off the network and press Book | A message; nothing half saved | No | |
| T5 | Leave the screen open for an hour, then act | Still signed in, or sent to sign-in cleanly | No | |
| T6 | Type Bangla in names and reasons | Saved and shown correctly | No | |
| T7 | Check dates and times | Bangladesh dates; times like 9:00 AM | No | |

---

## V. Fee plans and report shows

Rules: [fee plans and report shows](fee-plans.md).

Make one more chamber for Doctor 1, **Plan**: own chamber, every day 16:00 to 18:00, max 8, 15 minutes, fee **800**.

| In the chamber form | Enter |
|---|---|
| Follow-up consultation fees | **400** within **10 days**; **600** within **20 days** |
| Charge for report show | Ticked: **0** within **3 days**; **200** within **7 days** |

Then give Patient A a **completed consultation** today: book A today, press **Start consultation**, then **Mark completed**. (If 18:00 has passed, first give the chamber hours that are still ahead.) Below, "+5" means a date five days after that consultation.

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| V1 | Save the plan and open the chamber again | The same time frames are shown | Yes (server) | |
| V2 | Tick **Charge for report show** with no report time frame and save | Refused: add at least one | Yes | |
| V3 | Enter the same time frame twice | Refused | Yes | |
| V4 | Book Patient B (never seen here) in **Plan**: look at **Visit type** | Consultation ৳800; **Report show** cannot be chosen and says why | Yes (server) | |
| V5 | Choose Patient A | The date of the last completed consultation is shown | No | |
| V6 | A, report show, +2 | Free | Yes (rule) | |
| V7 | A, report show, +5 | ৳200 | Yes (rule) | |
| V8 | A, report show, +10 | Message that the report show time has passed; cannot confirm | Yes (rule) | |
| V9 | A, consultation, +10 (last day of the first frame) | ৳400 | Yes (rule) | |
| V10 | A, consultation, +11 | ৳600 | Yes (rule) | |
| V11 | A, consultation, +21 | ৳800 | Yes (rule) | |
| V12 | Confirm one report show and one follow-up, and open them | Visit type and fee as shown before; category **Follow-up** | Yes | |
| V13 | Look at the appointment list (admin) | The report show is marked **Report show** | No | |
| V14 | A patient whose only visit here is cancelled, no-show or not completed | Standard fee; report show not possible | Yes | |
| V15 | Patient A in another chamber of Doctor 1 | That chamber\x27s standard fee; no report show | Yes | |
| V16 | Complete a follow-up for A on a later day, then look at the fees | The days count again from that visit | Yes | |
| V17 | Untick **Charge for report show**, save, book a report show for A | Free on any date offered | Yes | |
| V18 | Change the chamber\x27s fees | Booked appointments keep their fee; new ones use the new plan | Yes | |
| V19 | Reschedule a ৳400 follow-up to another date inside 10 days | "The fee stays ৳400" | Yes (fee) | |
| V20 | Reschedule it to +15 | "The fee changes from ৳400 to ৳600" | Yes (fee) | |
| V21 | With charging on, reschedule a report show to +10 | Message that the time has passed; cannot move | Yes (rule) | |
| V22 | The doctor, then staff, book the same cases | The same fees | Yes (doctor) | |

---

## W. Separate report show serials

Use **Plan** from group V with charging **unticked**, and patients who each have a completed consultation there.

| ID | Do this | You should see | Computer | Result |
|---|---|---|---|---|
| W1 | Set **Report show serials** to a separate list, **Save changes**; set **Report places** 2 on today\x27s and coming days, **Save schedule** | Saved; the field is shown only for a separate list | Yes (server) | |
| W2 | Report places more than fit in the turn | Refused | Yes | |
| W3 | Book one consultation and one report show on the same date | Consultation **serial 1** and **report serial 1**, both at the turn\x27s start | Yes | |
| W4 | Book a second and a third report show | The second gets report serial 2; the third finds no report place, while consultations stay open | Yes | |
| W5 | Report places 0 | The turn shows **No report shows** | Yes (rule) | |
| W6 | Report places left blank | As many as max patients | Yes | |
| W7 | Admin **Schedules** on that date, then **View slots** | "Report shows" counted apart; buttons switch between the two lists | Yes (counts) | |
| W8 | In **Report show list**, press **Book** on a free serial | The booking form has report show already chosen | No | |
| W9 | The same patient: consultation and report show in one turn and date | The second is refused | Yes | |
| W10 | Cancel report serial 1 and book another report show | It gets report serial 1 | Yes | |
| W11 | Lower report places below a booked report serial | Refused | Yes | |
| W12 | Change back to one list while report shows are coming | Refused | Yes | |
| W13 | Cancel or move them, then change back | Allowed; both types share one list | Yes | |
| W14 | Reschedule a report show | Serials offered from the report list | Yes (server) | |
| W15 | Two people take the last report place at once | One succeeds | Yes | |

---

## U. Checks only a developer can run

These send requests that the screens cannot create. A developer runs:

```powershell
cd backend; npm run test:flows
```

It uses a temporary database and does not touch your data. Chrome or Edge must be installed, because the PDF tests use it.

| ID | What is checked |
|---|---|
| U1 | Missing, unknown or wrong values in booking and rescheduling are refused |
| U2 | Impossible dates (30 February) and huge numbers are refused, not "server error" |
| U3 | A doctor's request cannot name another doctor |
| U4 | Requests without sign-in, or by the wrong kind of account, are refused |
| U5 | The date range for availability is limited to 31 days |
| U6 | After all tests: no serial held twice in a list, only report shows hold a report serial, no patient twice in a turn, no open booking on a day off, history matches status |

---

## Known limits: do not report these

These are how the system works today. Report them only if you want them changed.

- A serial whose time has passed cannot be booked, even for a walk-in.
- Doctor and staff cannot choose the serial when booking (they can reschedule to another).
- No SMS or reminder is sent.
- Payment is not recorded.
- Patients cannot book for themselves.
- The screens show about 30 days ahead.
- Nothing on screen creates a **Pending** appointment, because patients cannot book yet.
- One chamber cannot be closed for a single date.
- One off date at a time.

---

## Summary sheet

| Group | Tests | Passed | Failed | Tester | Date |
|---|---|---|---|---|---|
| A Signing in | 9 | | | | |
| B Chambers | 11 | | | | |
| C Weekly turns | 17 | | | | |
| D Booked schedules | 13 | | | | |
| E Days off | 14 | | | | |
| F Patients | 7 | | | | |
| G Admin booking | 14 | | | | |
| H Doctor and staff booking | 8 | | | | |
| I Window and closed dates | 10 | | | | |
| J Today | 8 | | | | |
| K Serials | 6 | | | | |
| L Rescheduling | 24 | | | | |
| M Closing a visit | 17 | | | | |
| N Prescription | 7 | | | | |
| O Lists | 13 | | | | |
| P Changes after booking | 7 | | | | |
| Q Deleting | 6 | | | | |
| R Access | 8 | | | | |
| S Same moment | 13 | | | | |
| T Screens | 7 | | | | |
| V Fee plans | 22 | | | | |
| W Report show serials | 15 | | | | |
| **Total** | **256** | | | | |

Section U (6 checks) is run by a developer and is not counted here.
