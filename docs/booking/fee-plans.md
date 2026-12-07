# Fee plans and report shows

Written in simple English. Agreed on 2 December 2026. Bookings are charged from the plan, and the admin and doctor screens ask for the type and show the price first.

## What each chamber sets (online is a chamber too)

| Setting | Meaning |
|---|---|
| Standard consultation fee | Used for a first visit, or when no time frame covers the visit. |
| Consultation time frames | Any number. "Within N days or months" of the last consultation, each with its own fee. |
| Charge for report show | Off: a report show is free. On: its fee comes from report time frames, at least one. |
| Report show serial | Shared with consultations, or its own separate serials. |

## Rules

- A patient always takes a serial for a report show, free or not.
- Every booking has a type: **Consultation** or **Report show**. With shared serials the booking asks for it.
- Time frames count from the patient's last **completed consultation in the same chamber**. Follow-up consultations count too, so they restart the time. Other chambers, report shows, cancelled and missed visits never count.
- The time is measured to the **date of the new appointment**. The last day of a time frame is included. One month after 31 January is the last day of February.
- When several time frames cover the date, the one ending first applies. Two ending the same day: the cheaper.
- A report show needs a completed consultation in the chamber.
- If the chamber charges for report shows and every report time frame has passed, a report show cannot be booked. The patient books a consultation.
- If the chamber does not charge, a report show is free at any time after a consultation. A doctor who wants a time limit on free report shows switches charging on and sets the fee to 0.
- The fee is saved on the appointment when booking, with the time frame used and the consultation it was counted from.
- A visit with a time frame, and every report show, is marked **Follow up**; a standard fee visit is marked **New**.

## Separate report show serials

With a **shared** serial, consultations and report shows are numbered in one list. With a **separate** serial, each turn has a second list for report shows:

| | Main list | Report show list |
|---|---|---|
| Who | Consultations | Report shows |
| Serials | 1, 2, 3 ... | 1, 2, 3 ... of its own |
| Times | From the turn's start, one slot length each | The same: report serial 1 starts with the turn too |
| Places | The turn's max patients | The turn's report show places: left empty, as many as max patients; 0, the turn takes no report shows |

- The two lists run side by side, so serial 1 of each shows the same time. The doctor decides whom to see first.
- A patient still holds only one serial per turn and date.
- Report show places cannot drop below a report serial that is booked.
- Switching a chamber from shared to separate leaves booked report shows where they are. Switching back is refused while report serials are upcoming.
- Moving an appointment gives it a serial from the list the new chamber uses for its type.

## Moving an appointment

| Move | Fee |
|---|---|
| Same chamber, and the time frame that set the fee still covers the new date | Stays |
| Same chamber, standard fee before and after | Stays at the booked amount |
| Same chamber, otherwise | Worked out again for the new date. A report show past every time frame cannot move there |
| Another chamber | Worked out again from that chamber's plan and history |

The type (consultation or report show) cannot be changed by moving.

## On the screens

| Screen | What it does |
|---|---|
| Chamber form | **Report show serials**: one list with consultations, or a separate list. With a separate list each turn has **Report places** (blank: as many as max patients; 0: none), saved with the weekly schedule |
| Booking, admin and doctor | Asks **Consultation** or **Report show** after the chamber, with the fee of each for the chosen date. A type that is not possible cannot be chosen or confirmed, and says why |
| Reschedule | Offers serials from the right list and shows whether the fee stays or changes before moving |
| Daily schedule (admin) | Counts report shows apart; **View slots** switches between the two lists |
| Appointment pages and lists | Show the visit type, and "report serial" for a serial in the report list |

## Example

Consultation: 800 standard, 400 within 1 month, 600 within 2 months. Report show: 0 within 3 days, 200 within 7 days. Last consultation on 1 March.

| New booking | Date | Fee |
|---|---|---|
| Report show | 3 March | 0 |
| Report show | 7 March | 200 |
| Report show | 15 March | not allowed |
| Consultation | 20 March | 400 |
| Consultation | 20 April | 600 |
| Consultation | 10 June | 800 |

## Progress

| Step | What | State |
|---|---|---|
| 1 | Tables, columns, the fee rule and plan validation, with tests | Done |
| 2 | Chamber API and chamber form read and write the plan; the old follow-up fee became a "within 1 month" time frame and was removed from chambers | Done |
| 3 | Price quote, and booking uses the plan and saves the visit type | Done |
| 4 | Separate report show serials | Done |
| 5 | Booking screens, admin and doctor; the shared or separate serial setting and report show places on the chamber form | Done |
| 6 | Documents and full tests | Done |

## Technical

- `chamber_fee_rule`: one time frame of one chamber (`kind`, `withinValue`, `withinUnit`, `fee`).
- `chamber.fee` is the standard consultation fee. New: `chamber.chargesReportFee`, `chamber.reportSerialMode`.
- `appointment`: `visitKind`, `feeWindowValue`, `feeWindowUnit`, `referenceAppointmentId`.
- Rule and validation: `backend/src/modules/chamber/utils/fee-plan.ts` (`quoteFee`, `feePlanErrors`).
- Migration: `ChamberFeeRules1796231248744`. It only adds.
- Migration `ChamberFollowupToFeeRules1796232013117` turned each chamber's follow-up fee into a "within 1 month" rule (none for 0 or a fee equal to the standard one) and dropped the column. The doctor's own follow-up fee stays on the doctor profile and only suggests a starting rule.
- `chamber_turn.maxReportPatients` (null: as many as `maxPatients`) and `appointment.reportSerial` (the serial is in the report show list). The double-booking index covers turn, date, list and serial.
- Prices on the screens come from `GET appointment/quote`; the reschedule window uses `GET appointment/:id/reschedule-quote`, which applies the moving rules above and saves nothing.
- Migration `ReportSerialList1796242349200`. Reverting it fails, changing nothing, while both lists hold the same serial of a turn and date.
