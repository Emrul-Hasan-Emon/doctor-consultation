# Chamber Management: A Plain Guide

This guide is for a new doctor, or anyone who is not technical. It explains what a **chamber** is, what you can do with it, and what the Admin can do for you. No computer knowledge is needed.

---

## 1. What is a chamber?

A **chamber** is a place (or a way) where you see patients. The system needs to know about it before a patient can book you.

For each chamber the system keeps:

- **Where it is** (a clinic, a hospital, or online).
- **What days and hours you sit there.**
- **How many patients you see** in each sitting.
- **What you charge.**
- **How patients may pay.**

You can have **more than one chamber**. For example: your own clinic, two hospitals, and one online chamber.

> Think of a chamber like a shop's opening board: where the shop is, which days it opens, at what time, and what the prices are.

---

## 2. The three kinds of chamber

| Kind | What it means | Needs an address? |
|---|---|---|
| **Own chamber** (Self) | Your private clinic or chamber. | Yes: division, district and full address. |
| **Hospital** | You sit at a hospital. You pick the hospital from the list the Admin keeps. | Yes: division, district and full address. |
| **Online** | Video consultation. The patient does not travel. | No. |

Things to know:

- **You can have only one Online chamber.** If you try to add a second, the system refuses.
- A chamber **cannot be changed** from Online to a physical place, or the other way round. If you got it wrong, make a new one.
- A **Hospital** chamber must use a hospital that is on the list and is active. If your hospital is missing, ask the Admin to add it.
- An **Own chamber** must not have a hospital chosen.

---

## 3. What information a chamber holds

### Basic information

- **Name** (English and Bangla): optional, e.g. "Dhanmondi Clinic".
- **Description** (English and Bangla): optional note for patients.
- **Address**: where to go. Not needed for Online.
- **Advance booking days**: how far ahead patients may book. The default is **30 days**. You can set anything from 1 to 365.
- **Active / Inactive**: only an Active chamber can be booked.

### Weekly schedule (days and turns)

Your week runs **Saturday to Friday**. For every day you either:

- mark it **Off** (you do not sit that day), or
- add one or more **turns**.

A **turn** is one sitting, for example *Sunday 5:00 PM to 8:00 PM*. A turn has:

- **Start time** and **end time**.
- **Minutes per patient** (slot length). If you leave it empty, your usual consultation time from your profile is used.
- **Maximum patients**: how many patients you see in that turn.
- **Report show places**: see section 5.

Each patient gets a **serial number** (slot). Serial 1 starts at the turn's start time, serial 2 starts one slot later, and so on.

Example: a turn from 5:00 PM to 8:00 PM with 15 minutes per patient has room for **12** patients. Serial 1 is at 5:00, serial 2 at 5:15, serial 12 at 7:45.

### Rules the system checks for your schedule

If something is wrong, the system shows a message and does not save. The rules are:

1. The **end time must be after the start time**.
2. The turn must be **long enough for at least one patient**.
3. **Maximum patients must fit** in the turn. (You cannot put 20 patients into a turn that has room for 12.)
4. **Turns on the same day must not overlap.** One turn may end exactly when the next begins.
5. A day marked **Off** cannot have turns.
6. **You cannot be in two places at once.** Your turns in *all* your chambers, including Online, must not overlap on the same day. One may end exactly when another starts.

### Days when you cannot attend

For a holiday or leave on one particular date, use **Schedule** (days off). That is separate from the weekly pattern here.

---

## 4. Fees and payment

### The standard fee

The **standard fee** is the normal consultation fee in taka (BDT). It can be **0** (free). If you do not enter one when creating the chamber, the fee from your own profile is used.

### Follow-up fee (time frames)

You can charge a **different fee when a patient comes back soon**. This is a *time frame rule*:

> "Within **15 days** after the patient's last completed consultation in this chamber, the fee is **200**."

Things to know:

- The time frame is counted from the patient's **last completed consultation in this same chamber**.
- You choose **days** (up to 365) or **months** (up to 36).
- You can add several rules, such as "within 7 days: free" and "within 1 month: 300".
- If more than one rule covers the patient, the rule that **ends first** applies. If two end on the same day, the **cheaper** one applies.
- When no time frame covers the visit, the **standard fee** applies.
- The same time frame cannot be listed twice. A fee cannot be negative.

### Report show

A **report show** is when a patient returns to show you test reports after a consultation.

- By default a report show is **free**.
- To charge for it, switch on **Charge for report shows** and add at least one report show fee with a time frame (for example "within 14 days: 100").
- If you switch the charge **off**, the report fees are dropped.
- A patient can book a report show only if they have a **completed consultation in this chamber**. If the report show time has passed, the patient must book a normal consultation.

### Report serial: shared or separate

- **Shared**: report shows and normal patients stand in **one list**.
- **Separate**: report shows have **their own list**, with their own number of places for each turn.
  - Leave the places empty: the same as the maximum patients.
  - Enter **0**: no report shows in that turn.

You cannot go from *Separate* back to *Shared* while upcoming report shows still hold a separate serial. Move or cancel them first.

### How patients may pay

| Choice | Meaning |
|---|---|
| **Cash only** | The patient pays at the chamber. |
| **Cash or pay in advance** (default) | The patient may pay at the chamber or online in advance. |
| **Advance only** | The patient must pay online before the booking is confirmed. |

Payments themselves are handled on the appointment (open it from the Payments list).

---

## 5. What you can do, step by step

All of this is in **Chambers** in the doctor web or in the doctor app (More → Chambers).

### Add a chamber

1. Choose **Add chamber**.
2. Pick the **kind**: Own, Hospital or Online.
3. For Hospital, choose the hospital. For Own or Hospital, choose division, district and write the address.
4. Enter the fee and payment choice. Add follow-up fees if you want.
5. Add the weekly schedule (you can also do it afterwards).
6. Save.

### Change a chamber

Open the chamber and edit. You can change the basic information, the fees and the schedule separately.

### Change the schedule

The whole week is saved together. The system is careful when patients are already booked:

- A turn that has **booked appointments** cannot have its **day, start time, end time or slot length** changed.
- It cannot be **switched off or removed**, and its day cannot be marked Off.
- **Maximum patients cannot go below the highest serial already booked.**
- A turn that had patients before but has none upcoming is kept as an inactive turn, so history stays correct. A turn that never had any patient is removed completely.

If you must change a booked turn, first cancel or move the appointments.

### Switch a chamber off (Inactive)

Use this when you stop sitting there for a while. You **cannot switch a chamber off while it has upcoming appointments**. The system tells you how many and asks you to cancel them first. (Otherwise the hours would stop blocking other chambers and you could be double-booked.)

### Delete a chamber

The same rule: **you cannot delete a chamber that has upcoming appointments** (from today onward). Cancel them first. A deleted chamber is hidden but its history is kept.

### See the history

Every chamber has a **history** list. It shows each change: created, updated, schedule changed or deleted, newest first. Use it to find out who changed what and when.

---

## 6. Who can manage a chamber?

| Person | Can they manage chambers? |
|---|---|
| **You (the doctor)** | Yes, your own chambers. |
| **Your staff** | Yes. They can add, change, switch off and delete your chambers, so give staff access only to people you trust. |
| **Admin** | Yes, for any doctor (see section 7). |
| **Patients** | They only **see** your chambers (place, hours, fee) when booking. They cannot change anything. |

---

## 7. What the Admin can do

The Admin is the person who runs the whole system. Regarding chambers, the Admin can:

- **See every chamber** of every doctor, and search and filter the list.
- **Open any chamber** with its weekly schedule.
- **Add a chamber for any doctor** (the Admin picks the doctor). The doctor must be active.
- **Edit the basic information, fees and payment choice** of any chamber.
- **Replace the weekly schedule** of any chamber.
- **Delete** a chamber (the same rule applies: no upcoming appointments).
- **See the full history** of changes of any chamber.
- **Maintain the hospital list** that Hospital chambers use. If a hospital is not listed, ask the Admin.

The same safety rules apply to the Admin as to you: one Online chamber per doctor, no overlapping turns, no switching off or deleting with upcoming appointments.

Everything the Admin does for you is recorded as being **done on your behalf**, so you can always see it in your history.

**When to contact the Admin:**

- Your hospital is not on the list.
- You cannot save a change and do not understand why.
- You need a chamber set up for you.

---

## 8. Common questions

**Why can't I save my schedule?**
Read the message. Usually the turn is too short for the number of patients, two turns overlap, or the time clashes with another of your chambers.

**Why can't I switch off or delete my chamber?**
Patients are booked from today onward. Cancel or move those appointments first.

**Why can't I add an Online chamber?**
You already have one. You can have only one.

**Can I make a visit free?**
Yes. Set the fee, or a follow-up fee, to **0**.

**A patient says the fee is wrong.**
Check the follow-up time frames. The patient's last completed visit *in that chamber* decides which fee applies.

**I changed the fee. Do existing bookings change?**
The new fee is for new bookings. If a booking you already have needs a different amount, ask the Admin.

**What does "Active" mean?**
Active chambers can be booked. Inactive ones are hidden from booking.

---

## 9. Words used in this guide

| Word | Meaning |
|---|---|
| **Chamber** | A place or online room where you see patients. |
| **Turn** | One sitting, e.g. Sunday 5 PM to 8 PM. |
| **Slot / serial** | A patient's place within a turn. |
| **Follow-up fee** | A reduced fee for a patient who returns within a time frame. |
| **Report show** | A visit to show test reports after a consultation. |
| **Advance payment** | Paying online before the visit. |
| **Active** | Switched on and bookable. |
| **Admin** | The person who manages the whole system. |
