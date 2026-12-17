# Payment Management: A Plain Guide

This guide explains how money is handled for appointments. It is written for people who are **not technical**: a new doctor, a staff member, an Admin, or anyone who wants to understand the system.

You do not need to know any computer words to read it. Words that may be new are explained in the last section.

> This guide is about **money only**. For the full story of an appointment (booking, queue, prescription, cancelling), read the **Appointment Management** guide. The two guides are meant to be read together.

---

## 1. The big picture

- Every appointment has **exactly one payment**. It is created at the moment the appointment is booked.
- The payment has an **amount** (the fee), a **status** (Due, Paid or Refund due), a **method** (cash, mobile wallet, bank, card) and a **history** (a diary of everything that happened to it).
- Money can reach the doctor in two ways:
  1. **Cash**: the patient pays at the chamber, and someone **marks it as paid**.
  2. **Online ("Pay now")**: the patient pays through the app, and the system **marks it as paid by itself**.
- The system **does not hold or move real money for you**. It only **records** what happened: who paid, how much, when, and who confirmed it. Sending a refund back to a patient, for example, is done outside the system.

---

## 2. Who is who

| Person | What they do with payments |
|---|---|
| **Patient** | Books an appointment. May pay online with **Pay now**. Can see **their own** payments only. Can **never** mark a cash payment as paid. |
| **Doctor** | Sees the payments of **their own** patients. Marks cash as paid, or takes it back. |
| **Staff** (of the doctor) | Works for one doctor. Can do the same as the doctor: see the doctor's payments, mark cash as paid, take it back. |
| **Admin** | Sees **all** payments in the system. Can mark cash as paid or take it back for any appointment. Also sets up the **payment gateways** (see section 9). |

---

## 3. The fee

- The **fee** is worked out when the appointment is **booked**, from the chamber's fee rules (standard fee, follow-up fee, report-show fee, and so on). The payment amount is the same as that fee.
- A **free visit** (fee of 0 taka) is marked **Paid** straight away. There is nothing to collect, and nobody needs to do anything.
- The fee is saved with the appointment. If the doctor later changes the chamber's fee, **appointments already booked keep their old fee**, unless the appointment is moved (see section 8).

---

## 4. How the patient may pay: the chamber's payment rule

Each chamber chooses **one** payment rule. The doctor (or staff, or Admin) sets it when creating or editing the chamber.

| Rule | What it means |
|---|---|
| **Cash only** | The patient pays at the chamber. **Pay now is not available.** |
| **Cash or pay in advance** | The patient may pay at the chamber, **or** choose **Pay now** in the app. (This is the default.) |
| **Advance only** | The patient **must pay online** to get a confirmed booking. The place is held for a short time. |

Important: the rule only controls what a **patient** can do. When **staff, the doctor or the Admin** book an appointment on behalf of a patient, it is always treated as **cash, to be paid at the chamber**, even in an advance-only chamber.

---

## 5. The three payment statuses

| Status | In simple words | How it gets there |
|---|---|---|
| **Due** | Nothing has been received yet. | When booked (and fee is above 0). Also after a cash payment is taken back. A failed online try also leaves it Due. |
| **Paid** | The money has been received. | Cash marked as paid, or online payment succeeded, or the visit is free. |
| **Refund due** | The patient paid, but the appointment was **cancelled**, so the money is owed back. | When a Paid appointment is cancelled. |

The appointment screens also show this status next to the appointment, so everyone sees at a glance who has paid.

---

## 6. The journeys

### Journey A: Cash at the chamber

1. The appointment is booked. Payment: **Due**, method **Cash**.
2. The patient comes and pays cash to the doctor or staff.
3. The **doctor, staff or Admin** opens the appointment and chooses **Mark as paid**. They may add a **note** and attach a **proof file** (for example a photo of a receipt). Both are optional.
4. The payment becomes **Paid**. The time and the name of the person who marked it are saved.

**If it was marked by mistake:** the same people can choose **Take back to Due**.
- A **reason is required**. A proof file is optional.
- This works **only for cash** payments.
- It does not work on an appointment that is already **Cancelled**.

A patient cannot mark their own payment as paid. Only the doctor, staff or Admin can.

### Journey B: Pay now (online)

This is for chambers that are **Cash or pay in advance** or **Advance only**.

1. The patient opens the appointment and chooses **Pay now**.
2. The patient picks a **payment option** (a payment gateway such as a mobile wallet). Only options the Admin has switched **on** appear in the list.
3. The patient chooses the **way** to pay and gives the details needed:
   - **Mobile wallet** (bKash, Nagad and similar): the wallet name and a valid Bangladeshi mobile number.
   - **Bank**: bank name, account holder name and account number. Branch and routing number are optional.
   - **Card**: all optional (card holder name, last 4 digits, card brand).
4. The system starts the payment and writes it in the history. The payment stays **Due** for now.
5. The payment provider (the gateway) tells the system whether it **succeeded** or **failed**.
   - **Succeeded**: the payment becomes **Paid**.
   - **Failed**: the payment stays **Due**. The patient may **try again** as many times as needed, or pay cash if the chamber allows it.
6. Every try is written in the history, so nothing is lost.

**When can the patient use Pay now?** All of these must be true:
- The appointment is **Pending or Confirmed** (the visit has not started).
- The payment is still **Due**.
- The chamber is **not** cash-only.

**An online payment cannot be changed by hand.** Nobody (not even the Admin) can mark it unpaid or edit it on the appointment screen. This protects the real money trail.

### Journey C: Advance-only chambers

1. The patient books. The appointment is **Pending** and the payment is **Due**. The place is **held for 15 minutes**.
2. The patient pays online within that time. The payment becomes **Paid** and the appointment becomes **Confirmed** by itself.
3. If the patient does **not** pay in time, the system **cancels the booking** and the place goes back to the other patients. The system checks for late payers about **every half minute**.
4. Each new Pay now try gives the patient **another 15 minutes**.

> The 15 minutes and the half-minute check are the normal settings. Whoever runs the server can change them.

### A rare case: paid after the booking was cancelled

Sometimes a patient finishes paying online **just after** the appointment was cancelled. The money has still arrived, so the system marks the payment **Refund due**.

### The same news twice

Gateways sometimes tell the system the same thing twice. The system notices this, **does not count the money twice**, and only writes a note in the history.

---

## 7. When an appointment is cancelled

| Payment was... | What happens |
|---|---|
| **Paid** (and the fee is above 0) | The payment becomes **Refund due**. The history says the payment is to be refunded. |
| **Due, with an advance hold running** | The hold simply ends. The history says it was cancelled before it was paid (or "not paid in time" if it ran out). |
| **Due, no hold (cash)** | Nothing to change. No money was received. |
| **Free visit** | Nothing to change. |

This is the same when a whole day is cancelled in one go (for example, the doctor is unwell). Each booking on that day is cancelled the normal way, so every paid one becomes Refund due.

**About refunds:** the system **records** that a refund is owed. It does **not** send the money. The doctor or the clinic returns it outside the system, for example in cash or by wallet. There is currently **no button to mark a refund as completed**, so Refund due stays as the record.

---

## 8. When an appointment is moved

If an appointment is moved to another day or another chamber, the fee is **worked out again** for the new place:

- **Payment is Due:** it simply follows the new fee.
- **Free visit becomes a paid visit:** the payment goes back to **Due** for the new amount.
- **Due payment, new place is free:** the payment becomes **Paid** with nothing to collect.
- **Payment is Paid and the new fee is different:** the move is **refused**, with a message saying to take the payment back first. For a cash payment: take it back to Due, move the appointment, then mark it paid again. An online payment cannot be taken back by hand.
- **Payment is Paid and the fee stays the same:** the move goes through normally.

---

## 9. Payment gateways: what the Admin sets up

A **payment gateway** is a payment option the patient sees under **Pay now**, for example "bKash" or "Nagad". Only the **Admin** manages them, from the Admin portal.

| What the Admin can do | Details |
|---|---|
| **See the list** | Search by name, or filter by active or inactive. |
| **Create a gateway** | Give a **name** (required, must be **unique**; capital letters are ignored, so "bKash" and "BKASH" count as the same). A short description is optional. Choose active or inactive. |
| **Edit a gateway** | Change the name, the description, or switch it on or off. |
| **Add or replace an icon** | A small picture patients see next to the option. |
| **Remove the icon** | Take the picture away. |
| **Delete a gateway** | Removes it from the list. Past payments keep showing the gateway's name in their history. |

Notes:
- The system makes a short **internal name** (called a slug) from the gateway name, for example "bKash Merchant" becomes "bkash-merchant". If two gateways would get the same one, a number is added.
- **Switching a gateway off** hides it from patients. Nothing already paid changes.
- Every create, change, icon change and delete is written in the **audit log** (who did it and when).

### Test mode (very important to know)

At the moment **no real bank or wallet provider is connected.** Every gateway uses a built-in **test (sandbox) gateway** that takes **no real money**. A tester finishes the payment as **success** or **failed** on purpose.

- Test mode is available while the system is in development or testing.
- In a **live (production)** system, test mode is **switched off by default**, so Pay now will say that the gateway is **not connected yet**. This protects patients from fake payments.
- Real providers will need to be connected by the technical team before Pay now can take real money. Cash payments work normally either way.

---

## 10. The payment history (diary)

Everything that happens to a payment is written in its **history**. Nothing is erased.

| History line | Meaning |
|---|---|
| **Created** | The payment was made with the booking (or a note that a hold ended). |
| **Marked paid** | A person marked cash as received. |
| **Reverted to due** | A person took a cash payment back. The reason is saved. |
| **Gateway initiated** | The patient started an online try. |
| **Gateway paid** | The provider said the money arrived. |
| **Gateway failed** | The try failed, or the amount did not match, or the transaction number had already been used for another payment. |
| **Gateway duplicate** | The provider told us again about something already settled. Ignored. |
| **Refund due** | The appointment was cancelled after payment. |
| **Expired** | An advance booking was not paid in time and was cancelled. |

Each line shows **who** did it, **when**, the **old and new status**, any **note**, and any **proof file**. The **Admin** also sees the technical details exchanged with the gateway, which are hidden from doctors, staff and patients.

### Safety checks on online payments

- The provider's message must carry a **secret signature**. A message that cannot be verified is **rejected**.
- The **amount** the provider reports must match the payment. If not, it is recorded as a **failed** try, and the payment stays Due.
- A **transaction number** can be used for **one payment only**. A second payment with the same number is rejected.

---

## 11. Seeing and searching payments

Every role has a **Payments** list, but each one only sees what it should:

| Role | Sees |
|---|---|
| **Patient** | Only **their own** payments. |
| **Doctor / Staff** | Only the payments of **their own** doctor's patients. |
| **Admin** | **Everything**, and can also filter by a particular doctor or patient. |

Filters available in the list:

- **Search** by patient name, patient mobile number or transaction number (not for patients).
- **Status** (Due, Paid, Refund due) and **method** (cash, mobile wallet, bank, card).
- **Gateway** and **chamber**.
- **Appointment date** from and to.
- **Date paid** from and to (the Bangladesh date).

Each row shows the amount, status, method, gateway, transaction number, date paid, and the appointment details (date, time, serial number, patient, doctor, chamber).

The list is **read only**. Changes are made on the **appointment itself**.

---

## 12. Who can do what: summary

| Action | Patient | Doctor | Staff | Admin |
|---|:---:|:---:|:---:|:---:|
| See own / own doctor's / all payments | Own | Own doctor's | Own doctor's | All |
| Pay now (online) | Yes (own) | No | No | No |
| Mark cash as paid | No | Yes | Yes | Yes |
| Take cash payment back to due | No | Yes | Yes | Yes |
| Change an online payment by hand | No | No | No | No |
| Upload a proof file on mark paid / take back | No | Yes | Yes | Yes |
| See the technical gateway details | No | No | No | Yes |
| Set the chamber's payment rule | No | Yes | Yes | Yes |
| Create / edit / delete payment gateways | No | No | No | Yes |

---

## 13. Common questions

**A patient says "I paid in cash" but the status shows Due. What now?**
Open the appointment and choose **Mark as paid**. Only the doctor, staff or Admin can do this.

**I marked cash as paid by mistake.**
Choose **Take back to Due** and give the reason.

**Can I take back an online payment?**
No. An online payment cannot be changed by hand.

**A patient's online payment failed. Is any money lost?**
No. The payment stays Due and the failed try is written in the history. The patient may try again. If the patient was charged anyway, check with the payment provider using the transaction number.

**The patient did not pay in time at an advance-only chamber.**
The booking is cancelled by the system after 15 minutes and the place is freed for other patients. The patient can book again.

**An appointment was cancelled after payment. Will the patient get the money back?**
The payment becomes **Refund due**, which records that the money is owed. The actual return is done outside the system. At present there is no button to mark the refund as done.

**Why does a free visit say Paid?**
There is nothing to collect, so the system marks it Paid right away.

**A paid appointment cannot be moved to another chamber.**
That is because the fee there is different. For a cash payment, take it back to Due, move the appointment, then mark it paid again.

**Can the Admin see money totals or reports?**
The Payments list shows every payment with filters, so you can see what was paid and when. Reports and totals are outside this guide.

**Can a patient pay online at a cash-only chamber?**
No. The Pay now option is not shown.

---

## 14. Words used in this guide

| Word | Meaning |
|---|---|
| **Payment** | The money record of one appointment. |
| **Fee** | The price of the visit, set by the chamber's rules. |
| **Due** | Not yet received. |
| **Paid** | Received. |
| **Refund due** | Paid, then cancelled: money is owed back. |
| **Pay now** | The patient pays online in the app. |
| **Advance** | Paying online **before** the visit. |
| **Hold** | A short time (15 minutes) during which the place is kept for the patient while they pay. |
| **Gateway** | A payment option such as a mobile wallet, set up by the Admin. |
| **Sandbox** | A pretend gateway used for testing. It takes no real money. |
| **Slug** | A short internal name made from a gateway's name. |
| **Transaction number** | The provider's reference number for a payment. |
| **Proof file** | A photo or document, such as a receipt, attached when marking cash. |
| **History** | The diary of everything that happened to a payment. |
| **Audit log** | The Admin's record of who changed what in the settings. |
