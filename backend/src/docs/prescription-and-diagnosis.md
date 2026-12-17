# Prescription and Diagnosis: A Plain Guide

This guide explains **what happens in the consultation room**: how a doctor writes a **prescription**, what goes into it, how it is finished, and what the patient receives. It is written for **non-technical readers**: a new doctor, a staff member, an Admin, or a patient.

No computer knowledge is needed. Words that may be new are explained in the last section.

> In this system the words **prescription** and **diagnosis** mean **the same document**: the paper (and PDF) the doctor writes for a visit. It holds the patient's complaints, the doctor's diagnosis, the medicines, the tests and the advice.
>
> This guide starts where the **Appointment Management** and **Booking Management** guides end: the patient has a booking and has come to see the doctor.

---

## Contents

1. The big picture
2. Who is who
3. Before a prescription can be written
4. What is inside a prescription
5. Step by step: writing a prescription
6. Patient history notes
7. Saved helpers: saved items, saved medicines, the catalog
8. Completing a prescription
9. More than one prescription for a visit
10. The PDF and printing
11. Prescription design (template)
12. What the patient sees
13. Who can do what
14. What the Admin does here
15. All scenarios in one list
16. Common questions
17. Words used in this guide

---

## 1. The big picture

For every visit, the doctor writes a **prescription**. It goes through two stages:

| Stage | Meaning |
|---|---|
| **Draft** | The doctor is still writing. It can be changed as often as needed. |
| **Completed** | The doctor has finished. It is **locked forever** and a **PDF** is made. |

The simple story:

1. The patient's booking is **Confirmed**, and the patient arrives.
2. The doctor opens the prescription. An empty **draft** is made.
3. The doctor writes complaints, diagnosis, medicines, tests, advice and a follow-up date. Notes about the patient's history are added too.
4. The doctor **completes** it.
5. **At that moment the visit is also completed**, a **PDF** is made, and the patient can see the prescription in their app.

---

## 2. Who is who

| Role | What they do with a prescription |
|---|---|
| **Doctor** | Writes it, saves it, **completes** it. Only the doctor (or the Admin) can complete it. |
| **Staff** | Works for **one** doctor. Can **open, write and save** a draft, add history notes, and get the PDF. **Cannot complete** it. |
| **Admin** | Can do everything the doctor can, **for any doctor**, including completing it. |
| **Patient** | Can **only read** their **completed** prescriptions and get the PDF. Cannot change anything. |

---

## 3. Before a prescription can be written

The prescription belongs to a **booking**. The system checks the booking's status:

| Booking status | Can a prescription be written? |
|---|---|
| **Pending** | **No.** "Confirm this appointment before writing its prescription." |
| **Confirmed** | **Yes.** |
| **In progress / On hold** | **Yes.** |
| **Completed** | A **new extra** prescription can be added (see Part 9). Completed ones cannot be changed. |
| **Cancelled / No-show** | **No.** "This appointment was cancelled or missed, so it has no prescription." |

Also:
- A doctor (or staff) can only reach **their own doctor's** bookings. Someone else's booking reads as "not found".
- A visit **still in the future** cannot be completed. The system refuses to complete a prescription for a booking whose date has not come (see Part 8).
- **Payment does not block writing a prescription.** An unpaid cash booking can still be seen. See the Booking Management guide.

---

## 4. What is inside a prescription

### 4.1 Items: four kinds of notes

Each note is one line of text (up to 500 letters). There can be up to **100** items. Each is one of:

| Kind | Example |
|---|---|
| **Chief complaint** | "Fever for three days" |
| **Diagnosis** | "Viral fever" (an optional **code** of up to 50 letters can be added) |
| **Lab test** | "CBC, Dengue NS1" |
| **Advice** | "Drink plenty of water, rest" |

### 4.2 Medicines

Up to **50** medicines. Each line has:

| Field | Meaning |
|---|---|
| **Brand name** | Required. The name written on the prescription. |
| **Generic name** | The medicine's general name (optional). |
| **Manufacturer** | The company (optional). |
| **Strength** | For example "500 mg" (optional). |
| **Dosage** | How much each time (optional). |
| **Dar** | An extra dosage note (optional). |
| **Frequency** | How often, for example "1+0+1" (optional). |
| **Duration** | For how long, for example "7 days" (optional). |
| **Instruction** | For example "after meals" (optional). |
| **Chronic** | A tick for a long-term medicine. |

A medicine may be **picked from the catalog** (the system's medicine list) or **typed by hand**. If a catalog medicine is chosen, the system checks that it **exists**: "Medicine not found in the catalog". The names are **copied** onto the prescription, so later changes to the catalog never change an old prescription.

### 4.3 Follow-up

- **Follow-up in (days)**: from 1 to 365. When the prescription is completed, the system works out the **follow-up date** (the visit date plus those days).
- **Follow-up comment**: a note of up to 2000 letters, for example "Come with the test reports".

### 4.4 Patient details

On the prescription the doctor can correct the patient's printed details for this visit:

| Detail | Rule |
|---|---|
| **Full name** | Required if details are sent |
| **Mobile** | Optional |
| **Gender** | Optional |
| **Age** | 0 to 150 |
| **Weight** | 0 to 500 kg |
| **Height** | 0 to 300 cm |

This changes the details **kept with this booking**. It does not rewrite the patient's profile.

---

## 5. Step by step: writing a prescription

1. **Open the booking** and choose to open the prescription. If none exists yet, an **empty draft** is made. Opening again **never makes a second one**.
2. **Add the history notes** if needed (Part 6). Each history note is saved right away.
3. **Fill in** complaints, diagnosis, tests, advice, medicines, follow-up and patient details.
4. **Save.** Save sends **the whole prescription at once**: what is sent **replaces** what was stored. So a screen must always send the full list (the app and portal do this for you).
5. Save as many times as needed. Nothing is final in a draft.
6. When happy, **complete** it (Part 8).

### Helpful things while writing

- **Earlier history and prescriptions**: the doctor can look at the patient's **earlier history notes** and **up to 10 earlier completed prescriptions** (diagnoses and medicine names) to help the new one.
  - This shows **only what this same doctor** recorded. Information is **not shared between doctors**.
  - Each kind of history shows the latest **20** entries.
- **Saved items** and **saved medicines** speed up typing (Part 7).

---

## 6. Patient history notes

Besides the prescription lines, the doctor can record **history notes** about the patient. They are tied to this visit's prescription, and each note carries today's date. Each is added on its own (one button per kind), and can be **deleted** while the prescription is a draft.

| History kind | What it records |
|---|---|
| **Vitals** | Blood pressure (for example 120/80), pulse rate, temperature, respiratory rate, SpO2 |
| **Past illness** | The illness (required) and a short history; marked as **reported by the patient or the doctor** |
| **Drug history** | The drug and its history; reported by patient or doctor |
| **Family history** | A note about illnesses in the family |
| **Menstrual history** | Last menstrual period, expected delivery date, para, gravida (0 to 30), ALC, married for how long, cycle (regular or irregular) |

Rules:
- At least **one field must be filled**: "Fill in at least one field".
- History can only be added or removed while the prescription is a **draft** and the booking is writable (Part 3).
- Once the prescription is **completed**, history cannot be changed.

---

## 7. Saved helpers

### 7.1 The medicine catalog

A big list of medicines kept by the **Admin**. A doctor types **at least 2 letters** of a brand or generic name to search it. Only **active** medicines appear.

### 7.2 A doctor's saved medicines

A doctor can **save a medicine with its usual way of use** (usual dosage, frequency, duration, instruction), so that next time it fills in by itself. Saving the same medicine again **updates** the saved one. It can be deleted.

### 7.3 A doctor's saved items

A doctor can save their favourite **complaints, diagnoses, tests and advice** lines, to add with one tap. Saving the same text again gives back the one already there. Saved items can be searched and deleted. (Only the doctor's own are shown, up to 200 at a time.)

> The Admin can also look at, add and delete a doctor's saved items and saved medicines, and search the catalog, on that doctor's behalf.

---

## 8. Completing a prescription

Completing is the **most important moment**. It finishes the prescription **and** the visit **together, or neither**.

### Rules

- **Only the doctor or the Admin** can complete. **Staff cannot.**
- The prescription must have **at least one line**: a complaint, diagnosis, medicine, test or advice. Otherwise: "Add a complaint, diagnosis, medicine, test or advice first".
- The booking must still be **writable** (not Pending, Cancelled or No-show).
- It cannot be completed twice: "A completed prescription cannot be changed".

### What happens

1. If the booking was **Confirmed**, it is **started** first (moves to **In progress**). This is refused if the visit is **still in the future** ("Cannot start a consultation before its date").
2. The booking is then moved to **Completed**.
3. The prescription is marked **Completed**, with the time.
4. The **follow-up date** is calculated (visit date plus the follow-up days).
5. The **prescription design** (template) in use at this moment is **fixed to it**, so it always prints the same way later.
6. The event is written in the **audit log** (who completed it).
7. The **PDF** is prepared in the background.

If any step fails, **nothing is changed**.

> A completed consultation also matters for **fees**: it counts as the patient's **last consultation** for follow-up fee and report-show rules in the same chamber. See the Booking Management guide.

---

## 9. More than one prescription for a visit

Sometimes a correction or an addition is needed after the first prescription is completed. The doctor can start **another** prescription for the **same booking**:

- The **last one must be completed first**: "Finish the current prescription first".
- At most **3 prescriptions per visit**: "A visit can have at most 3 prescriptions".
- Each is numbered **1, 2, 3** (its sequence). The patient sees each as its own prescription.
- The booking must not be Cancelled or No-show.
- A completed prescription is **never edited**. A mistake is fixed by writing the next one.

The doctor can list **all** prescriptions of a booking, or open one by its number.

---

## 10. The PDF and printing

- A **PDF** is made automatically **after completion**, in the background. If it fails (rare), the prescription **stays completed** and the next request tries again.
- Only a **completed** prescription has a PDF: "Only a completed prescription has a PDF".
- The PDF is made **once and stored**. The link given to the user is **short-lived** (it expires after a short time) for privacy.
- The **doctor, staff, Admin** and the **patient** (for their own) can each ask for the link.
- If the PDF could not be made: "The PDF could not be made. Try again in a moment."
- The apps also offer **Open PDF** and **Print**.

The PDF includes: the doctor's name and registration number (BMDC), speciality, degrees, **signature** (if uploaded), the patient's details, the lines, the medicines, the follow-up and the chosen **design**.

---

## 11. Prescription design (template)

The look of the printed prescription (layout, optional page background) is set by the **Admin** for a **doctor** or for one of the doctor's **chambers**.

| Rule | Meaning |
|---|---|
| **Chamber design first** | If the chamber has its own design, that is used. |
| **Else the doctor's design** | Otherwise the doctor's own design. |
| **Else the built-in design** | Otherwise a standard layout. |
| **Drafts follow the current design** | While writing, the preview uses today's design. |
| **Completed ones keep their own** | After completion, a prescription always prints with the design it was completed with, even if the design is later changed or removed. |

What the Admin can do with designs: view the design in use, **save a new version**, **remove** it, **copy** another doctor's or chamber's design, and **upload or remove a page background** (kept private). Each save makes a **new version**; the old ones are kept for the prescriptions that used them.

---

## 12. What the patient sees

In the Patient app, under prescriptions:

- **A list** of their **completed** prescriptions, **newest first**. It loads in pages. It can be filtered by **doctor** or by **booking**.
- Each row shows the doctor, the visit date, the completion time and the **follow-up date**.
- Opening one shows the **whole prescription**: complaints, diagnosis, medicines, tests, advice, follow-up and the doctor's details.
- The patient can get the **PDF**.

The patient **never sees drafts**, and cannot see someone else's prescription (it reads as "not found").

---

## 13. Who can do what

| Action | Patient | Doctor | Staff | Admin |
|---|:---:|:---:|:---:|:---:|
| Open the prescription (make the first draft) | No | Yes | Yes | Yes |
| Write and save the draft | No | Yes | Yes | Yes |
| Add or remove history notes | No | Yes | Yes | Yes |
| See earlier history and prescriptions | No | Own patients | Own doctor's | Any |
| Use saved items and saved medicines | No | Yes | Yes | Yes (for a doctor) |
| Search the medicine catalog | No | Yes | Yes | Yes |
| **Complete** the prescription | No | **Yes** | **No** | **Yes** |
| Start another prescription (max 3) | No | Yes | Yes | Yes |
| Get the PDF | Own (completed) | Yes | Yes | Yes |
| Read a completed prescription | Own | Own | Own doctor's | Any |
| Set the prescription design | No | No | No | Yes |
| Manage the medicine catalog | No | No | No | Yes |

Notes:
- **Staff** only reach the bookings of the doctor they work for.
- **Doctors** only reach their own bookings. The Admin can reach any.
- Completion needs **at least one line** (item or medicine) to be saved first.

---

## 14. What the Admin does here

The Admin can do **everything the doctor does** on prescriptions, for **any doctor**, plus the things only the Admin controls:

| Admin task | Details |
|---|---|
| **Write or fix a prescription for a doctor** | Open, save, add history, and **complete** on the doctor's behalf (for example in an emergency). |
| **See every prescription of a booking** | All of them, first to last, and the PDF. |
| **Manage the medicine catalog** | Add, edit, import, switch medicines on or off. The doctor's search shows only **active** ones. |
| **Set the prescription design** | For a doctor or a chamber: save, copy, remove, upload a page background. |
| **Help with saved helpers** | View, add and delete a doctor's saved items and saved medicines. |
| **Read the audit log** | "Prescription completed" is recorded with who did it and when. |

What the Admin **cannot** do:
- **Edit a completed prescription.** Nobody can. A correction is a new prescription (max 3 per visit).
- Write a prescription for a **Cancelled**, **No-show** or **Pending** booking.

---

## 15. All scenarios in one list

| # | Scenario | Result |
|---|---|---|
| 1 | Doctor opens a prescription for a Confirmed booking | An empty draft is made |
| 2 | Doctor opens it again | The same draft (never a second) |
| 3 | Booking is Pending | Refused: confirm it first |
| 4 | Booking is Cancelled or No-show | Refused |
| 5 | Another doctor's booking | Not found |
| 6 | Save with a medicine not in the catalog | Refused |
| 7 | Save with a typed medicine (no catalog id) | Allowed |
| 8 | Save twice | The second replaces the first |
| 9 | Too many lines (over 100 items or 50 medicines) | Refused |
| 10 | Follow-up days outside 1 to 365 | Refused |
| 11 | Add a history note with nothing filled | Refused |
| 12 | Add or remove history after completion | Refused |
| 13 | Complete an empty prescription | Refused |
| 14 | Complete when the visit date is in the future | Refused |
| 15 | Staff tries to complete | Not allowed |
| 16 | Doctor completes a Confirmed visit | Visit starts and completes; PDF is made |
| 17 | Admin completes for a doctor | Allowed, logged |
| 18 | Edit a completed prescription | Refused |
| 19 | Start another prescription before finishing the last | Refused |
| 20 | Start a 4th prescription | Refused (max 3) |
| 21 | Ask for the PDF of a draft | Refused |
| 22 | PDF could not be made | The prescription stays completed; try again |
| 23 | Patient reads a completed prescription | Allowed |
| 24 | Patient tries to read a draft or another patient's | Not found |
| 25 | Design changed after completion | The completed prescription keeps its old design |
| 26 | Patient not paid in cash yet | Does not block the prescription |
| 27 | Another doctor's history for the same patient | Not shown (only own records) |

---

## 16. Common questions

**Is "diagnosis" different from "prescription"?**
No. They are the same document. A "diagnosis" line is just one kind of note inside it.

**Can I change a prescription after completing it?**
No. Start another prescription for the same visit (up to 3 per visit).

**Does completing the prescription also complete the visit?**
Yes. Both happen together. If one fails, neither changes.

**Can staff write the prescription?**
Staff can open, write and save the draft and add history. Only the **doctor** or **Admin** can complete it.

**Do I have to be paid before writing a prescription?**
No. Payment does not block it. Only **Pending** bookings (not yet confirmed) are blocked.

**The visit is tomorrow. Can I complete the prescription today?**
No. A visit cannot be started before its date.

**What if I cannot find a medicine?**
Type the brand name by hand. It does not need to be in the catalog.

**Do my saved medicines show for other doctors?**
No. Saved medicines and saved items are **private** to each doctor.

**Can I see what another doctor prescribed the same patient?**
No. Only this doctor's own history and prescriptions are shown.

**Who sees the PDF?**
The doctor, their staff, the Admin and the patient (own only). The link expires after a short time.

**What does the "follow-up" do?**
It records a date for the patient's next visit, printed on the prescription and shown to the patient. It does **not** book an appointment.

---

## 17. Words used in this guide

| Word | Meaning |
|---|---|
| **Prescription / Diagnosis** | The document written for a visit |
| **Draft** | A prescription still being written |
| **Completed** | A finished prescription, locked |
| **Item** | A complaint, diagnosis, lab test or advice line |
| **Chief complaint** | The patient's main problem |
| **Lab test** | A test the doctor asks for |
| **Medicine line** | One medicine with its dose, frequency and duration |
| **Catalog** | The system's list of medicines, kept by the Admin |
| **Generic name** | The medicine's general name (not the brand) |
| **Chronic** | A long-term medicine |
| **Follow-up** | The date to come back |
| **Vitals** | Body measurements like blood pressure and pulse |
| **History note** | Past illness, drug, family or menstrual history |
| **Saved item / saved medicine** | A doctor's own shortcut to reuse |
| **Template / design** | The look of the printed prescription |
| **Sequence** | The number of the prescription within one visit (1, 2 or 3) |
| **PDF** | The printable file of a completed prescription |
| **BMDC** | The doctor's registration number |
| **Audit log** | The Admin's record of who did what |
