# Prescription: complete guide and test cases

Written in simple English for anyone: doctors, clinic staff, managers and testers. No technical knowledge is needed.

## Contents

- [Part 1: What a prescription is here](#part-1-what-a-prescription-is-here)
- [Part 2: Words we use](#part-2-words-we-use)
- [Part 3: How to write a prescription, step by step](#part-3-how-to-write-a-prescription)
- [Part 4: Your saved lists](#part-4-your-saved-lists)
- [Part 5: For the admin](#part-5-for-the-admin)
- [Part 6: Questions people ask](#part-6-questions-people-ask)
- [Part 7: Test cases](#part-7-test-cases)

---

## Part 1: What a prescription is here

A prescription is the paper a doctor gives a patient after seeing them. In this system:

- Every **visit** (appointment) can have **one** prescription.
- It starts as a **draft**. A draft is not finished. You can change it as often as you like.
- When the doctor presses **Complete**, it is finished. **A completed prescription can never be changed.**
- You can open it as a PDF, or print it.

**Who can do what**

| Person | Can write | Can complete |
|---|---|---|
| Doctor | Yes | Yes |
| Doctor's staff (assistant) | Yes | **No** |
| Admin | No | No. The admin manages medicines and designs. |
| Patient | No | No |

A doctor can never see another doctor's prescriptions.

---

## Part 2: Words we use

| Word | Meaning |
|---|---|
| Appointment / visit | The booked time when a patient sees the doctor. |
| Draft | An unfinished prescription. |
| Completed | A finished prescription. It is locked. |
| Chief complaint | Why the patient came. Example: "Fever for 3 days". |
| Vitals | Body measurements: blood pressure, pulse, temperature, breathing rate, oxygen. |
| Past illness | Illness the patient had before. |
| Drug history | Medicines the patient already takes. |
| Family history | Illness in the patient's family. |
| Obstetric and gynae history | Pregnancy and period information. Shown for female patients. |
| Diagnosis | What the doctor thinks the illness is. |
| Investigations | Tests the patient should do. Example: "CBC". |
| Rx | The list of medicines. |
| Advice | Instructions. Example: "Drink plenty of water". |
| Follow-up | When the patient should come again. |
| Brand name | The name on the medicine box. Example: "Napa". |
| Generic name | The medicine inside. Example: "Paracetamol". |
| 1+0+1 | One in the morning, none at noon, one at night. |
| Design / template | How the prescription looks on paper. |
| Pad | The doctor's own printed prescription paper. |

---

## Part 3: How to write a prescription

### Before you start
1. Go to the doctor portal (`/doctor`) and sign in. Choose **I am a doctor** or **I am staff**.
2. The patient must have an appointment. If not, book one under **Appointments**.

### Step 1: Open the visit
1. Click **Appointments**.
2. Click the patient's visit.
3. Click **Write prescription**.
   - If you started it earlier, the button says **Continue prescription**.
   - If it is finished, it says **View prescription**.

There is no button for a visit that was cancelled or missed.

### Step 2: Check the patient's details
At the top you see the patient's name and mobile. You can fill:
- **Gender** (Male, Female, Other)
- **Age (years)**: a whole number from 0 to 150
- **Weight (kg)**: up to 500
- **Height (cm)**: up to 300

A number outside these limits is not kept. These details are saved for **this visit only**.

### Step 3: Fill the five tabs

**Tab 1: Complaints and vitals**
- **Chief complaints**: type a line and press **Enter** or **Add**.
- **Vitals**: type any of the values and press **Add entry**.

**Tab 2: History**
- Past illness, Drug history, Family history: type and press **Add entry**.
- Obstetric and gynae history appears only if Gender is **Female**.

**Tab 3: Diagnosis and tests**
- Add each diagnosis and each test as a separate line.

**Tab 4: Medicines**
- **From the catalog**: type at least 2 letters of the brand or generic name, then pick one.
- **Or type a name**: for a medicine that is not in the catalog.
- For each medicine fill **Frequency** (1+0+1), **Duration** (10 days) and **Instruction** (After meal).
- The bin icon removes a medicine.

**Tab 5: Advice and follow-up**
- Add advice lines.
- **After (days)**: a number from 1 to 365.
- **Note**: anything about the follow-up.

### Step 4: Saving happens by itself
Look near the top:

| Words shown | Meaning |
|---|---|
| All changes saved | Everything is safe. |
| Unsaved changes | You just typed. It will save in about a second. |
| Saving... | Saving now. |
| Not saved | Something went wrong. Read the red message. Do not close the page. |

History entries (vitals and so on) are saved as soon as you press **Add entry**.

### Step 5: Look at it
Press **Preview**. A draft shows the words **"Draft, not valid"** across the page, and has no signature.

### Step 6: Complete (doctor only)
1. Press **Complete**.
2. Read the warning and press **Complete** again.

What happens:
- The prescription is locked.
- The visit is marked completed.
- The follow-up date is worked out.

**Complete** is grey (cannot be pressed) when:
- the visit is on a later date, or
- there is no complaint, diagnosis, test, advice or medicine.

Staff see the words "The doctor completes it" instead of the button.

### Step 7: PDF and print
1. Open the finished prescription.
2. Press **Open PDF** to get the file. It opens in a new tab, where you can save or send it. If your browser blocks the new tab, allow it.
3. To print on paper, press **Print** and choose your printer.
4. Set **paper size** to A4 (or A5 if your design is A5), **scale** to 100%, and **margins** to none or default.

---

## Part 4: Your saved lists

Saving lines you use often saves time.

- **My list**: press the bookmark icon beside a complaint, diagnosis, test or advice. Next time, click it under "My list". The small **×** removes it from your list.
- **My medicines**: press the bookmark icon beside a medicine. It remembers your usual frequency, duration and instruction. Manage them under **Medicines** in the menu.

Your lists belong to the doctor. Staff of that doctor share them.

---

## Part 5: For the admin

### The medicine catalog (menu: Medicines)
- Add medicines one by one, or **import a CSV file** with columns: manufacturer, brandName, genericName, strength, dosage, dar (and optionally isChronic, isActive).
- "dosage" means the form: Tablet, Syrup, Capsule.
- The same medicine is never added twice.
- To stop a medicine being offered, switch it off. Old prescriptions keep it.

> The catalog starts **empty**. Until it is filled, doctors type medicine names by hand.

### Prescription design
Open a doctor and press **Prescription design**. See [how to design a pad](04-design-your-pad.md).

---

## Part 6: Questions people ask

**I completed a prescription with a mistake. How do I correct it?**
You cannot. This protects the medical record. Today there is no "amend" feature. Tell the patient, and write a correct prescription at a new visit.

**Why can't I press Complete?**
The visit is in the future, or the prescription is empty, or you are signed in as staff.

**I added vitals but Complete still says the prescription is empty.**
History alone is not enough. Add a complaint, diagnosis, test, advice or medicine.

**Can the patient get it by SMS?**
Not yet.

**Where is the PDF stored?**
The system keeps one PDF for each finished prescription. Press **Open PDF**. Only the doctor and their staff can get it.

**If the design changes, do old prescriptions change?**
No. They keep the design used when completed. But the doctor's name, degrees and signature always show the current profile.

**Can another doctor see my patient's history with me?**
No.

**My medicine is not in the search.**
Type its name in "Or type a name". Ask the admin to add it.

---

## Part 7: Test cases

### How to read the tables

- **Do this**: the steps.
- **You should see**: the correct result.
- **Checked**:
  - **Auto** = a computer test checks it every time the tests are run.
  - **Once** = checked one time against a copy of the database on 1 December 2026.
  - **By hand** = a person needs to check it. Nobody has verified it for this document.
- Write **Pass** or **Fail** in your own copy.

Results marked Auto or Once were checked on the server, not by clicking the screen.

### What you need for testing
- An admin account, a doctor account, a staff account of that doctor, and a second doctor.
- A patient linked to the doctor.
- One visit **today** (book a time later than now), one on a **future** day, one **cancelled**.
- **Use test data only.** Never test on a real patient's record.

### A. Opening a prescription

| ID | Do this | You should see | Checked |
|---|---|---|---|
| A1 | Open a scheduled visit and press Write prescription | An empty draft opens | Auto |
| A2 | Leave, then open it again | The same draft, with your text | Auto |
| A3 | Open the same visit in two browser tabs at once | One prescription only, no error | Auto (server) |
| A4 | Open a cancelled visit | No writing button. The system refuses | Auto |
| A5 | Open a visit marked as missed | No writing button | Auto (server) |
| A6 | Open a future visit | Draft opens, with a yellow note that it can be completed on the day | Auto (server), by hand (screen) |
| A7 | A second doctor tries to open the first doctor's visit | "Appointment not found" | Auto |
| A8 | Try without signing in | Sent to sign-in | Auto (server), by hand (screen) |
| A9 | Mark a visit completed by hand, then write a prescription | Allowed; it can also be completed | Auto |

### B. Patient details

| ID | Do this | You should see | Checked |
|---|---|---|---|
| B1 | Fill gender, age 42, weight 70.5, height 170 | Saved; shown on preview | By hand |
| B2 | Type age 151 | Not kept | Auto |
| B3 | Type age 4.5 | Not kept: whole numbers only | Auto |
| B4 | Weight 501, or height 301 | Not kept | Auto |
| B5 | Leave all empty | Preview shows only the name and mobile; no empty labels | By hand |
| B6 | Change the details | The patient's profile under Patients does not change | Auto |
| B7 | Choose Female | The History tab shows Obstetric and gynae history | By hand |
| B8 | Change back to Male | That section is hidden | By hand |

### C. Complaints, diagnosis, tests, advice

| ID | Do this | You should see | Checked |
|---|---|---|---|
| C1 | Type a line and press Enter | It is added to the list | By hand |
| C2 | Add the same line again, with different capitals | It is not added twice | By hand |
| C3 | Press Add with an empty box | Nothing happens (button is grey) | By hand |
| C4 | Type only spaces and press Add | Nothing is added; the system also refuses it | Auto (server), by hand (screen) |
| C5 | Type more than 500 letters | The box stops at 500 | Auto (server) |
| C6 | Remove a line | It disappears and the change is saved | By hand |
| C7 | Add more than 100 lines in total | Refused with a message | Auto |
| C8 | Type Bangla text | Saved and printed correctly | By hand |

### D. Medicines

| ID | Do this | You should see | Checked |
|---|---|---|---|
| D1 | Search with 1 letter | No results | Auto |
| D2 | Search 2 or more letters of a brand | Matching medicines | By hand |
| D3 | Search by generic name | Matching brands | Auto |
| D4 | Search for a switched-off medicine | Not shown | Auto |
| D5 | Pick one from the catalog | Added with form, strength and generic name | By hand |
| D6 | Type a name not in the catalog and Add | Added | By hand |
| D7 | Fill frequency, duration, instruction | Saved and shown on preview | By hand |
| D8 | Add 51 medicines | Refused: 50 is the most | Auto |
| D9 | Remove a medicine | The numbering updates | By hand |
| D10 | Admin renames a catalog medicine after it was prescribed | The old prescription keeps the old name | Auto |

### E. History and vitals

| ID | Do this | You should see | Checked |
|---|---|---|---|
| E1 | Add blood pressure 120/80 | Listed at once | Auto |
| E2 | Press Add entry with all boxes empty | Button is grey / "Fill in at least one field" | Auto (server), by hand (screen) |
| E3 | Add past illness, drug, family history | Each listed | Auto |
| E4 | Add period date, cycle, gravida | Listed | Auto |
| E5 | Gravida 31 | Refused | Auto |
| E6 | Remove an entry | It disappears | Auto |
| E7 | Enter an impossible date such as 30 February | Refused with "must be a real date". A date picker normally prevents this | Auto |

### F. Follow-up

| ID | Do this | You should see | Checked |
|---|---|---|---|
| F1 | Enter 7 days | Preview says "After 7 days" | By hand |
| F2 | Enter 0 or 366 | Not kept | Auto |
| F3 | Complete with 7 days | Shows the date 7 days after the visit date | Auto |
| F4 | Write a long note (over 2000 letters) | Stops at 2000 | Auto (server) |

### G. Saving

| ID | Do this | You should see | Checked |
|---|---|---|---|
| G1 | Type and wait 2 seconds | "All changes saved" | By hand |
| G2 | Type and leave the page at once | The change is still there when you return | By hand |
| G3 | Try to close the browser while "Unsaved changes" | The browser warns you | By hand |
| G4 | Disconnect the internet, type | "Not saved" and a message | By hand |
| G5 | Reconnect and type again | It saves | By hand |
| G6 | Write on the same draft from two computers | The last save wins; the other's changes are replaced. Work on one screen at a time | By hand |

### H. Completing

| ID | Do this | You should see | Checked |
|---|---|---|---|
| H1 | Complete an empty prescription | Button grey; server says to add something first | Auto |
| H2 | Only vitals, then complete | Refused | Auto |
| H3 | Complete a future visit | Refused: "before its date". It stays a draft and the visit stays scheduled | Auto |
| H4 | Staff tries to complete | No button; server refuses | Auto |
| H5 | Second doctor tries to complete | Not found | Auto |
| H6 | Doctor completes today's visit | Completed; visit completed | Auto |
| H7 | Press Complete twice quickly | Completed once; no damage | Auto |
| H8 | Cancel the confirmation window | Nothing changes | By hand |
| H9 | Try to change a completed prescription | Refused | Auto |
| H10 | Try to add vitals after completion | Refused | Auto |
| H11 | Try to cancel or mark missed the completed visit | Refused | Auto |
| H12 | Cancel a visit that has a draft, then edit the draft | Refused | Auto |

### I. Earlier records

| ID | Do this | You should see | Checked |
|---|---|---|---|
| I1 | Open a second visit of the same patient | Earlier prescription and history on the side | Auto |
| I2 | Click an earlier date | Opens that prescription in a new tab | By hand |
| I3 | First visit of a new patient | "Nothing recorded before." | Auto (server), by hand (screen) |
| I4 | A patient seen by two doctors | Each doctor sees only their own records | Auto (access refused) |

### J. Saved lists

| ID | Do this | You should see | Checked |
|---|---|---|---|
| J1 | Bookmark a line | "Saved to your list" | By hand |
| J2 | Save the same words twice | One entry only | Auto |
| J3 | Staff saves a line | The doctor sees it too | Auto |
| J4 | Second doctor looks | Does not see it, cannot delete it | Auto |
| J5 | Save a medicine twice with new frequency | One entry, new frequency | Auto |

### K. Preview and printing

| ID | Do this | You should see | Checked |
|---|---|---|---|
| K1 | Preview a draft | "Draft, not valid" across the page; no signature | By hand (seen once on screen) |
| K2 | View a completed one with a signature uploaded | Signature printed | By hand |
| K3 | Add 15 medicines | Continues to page 2; no line is cut in half | Once (screen and PDF) |
| K4 | Press Print | Only the prescription: no menu or buttons | Once (PDF from Edge) |
| K5 | Print on a real printer | Items sit where they should | **By hand — never done** |
| K6 | Use an A5 design | Prints on A5 | By hand |
| K7 | Pre-printed pad with "Print the background" off | Only the text prints, lined up with the paper | By hand |
| K8 | Leave the page open 15 minutes, then print | Images still print; reload if one is missing | By hand |
| K9 | Press Open PDF on a completed prescription | The PDF opens, with the pad and signature | Once (file checked); the new tab by hand |
| K10 | Open the PDF again | The same file | Auto |
| K11 | Another doctor asks for the PDF | Not found | Auto |
| K12 | Make the PDF while the web app is switched off | A message to try again; the prescription stays completed | Auto (server) |

### L. Design (admin)

| ID | Do this | You should see | Checked |
|---|---|---|---|
| L1 | Open Prescription design for a doctor with none | Built-in design | Auto |
| L2 | Upload a JPG, PNG or WebP under 2 MB | Shown as background | Auto |
| L3 | Upload a PDF or a very large image | Refused with a message | By hand |
| L4 | Drag an item, then Undo | It goes back | By hand (done once in a browser) |
| L5 | Drag Vitals out of its column | It gets its own place; sections below move up | By hand (done once) |
| L6 | Change a section's heading, size and colour, save, reload | Kept | Auto (server), done once on screen |
| L7 | Give one chamber its own design | Only that chamber uses it | Auto |
| L8 | Copy another doctor's design without pad images | Layout copied, no image | Auto |
| L9 | Remove the design | Back to the earlier one; old completed prescriptions unchanged | Auto |
| L10 | Change the design after completing a prescription | The old one looks the same; new drafts use the new design | Auto |

### M. Medicine catalog (admin)

| ID | Do this | You should see | Checked |
|---|---|---|---|
| M1 | Add a medicine | Saved | Auto |
| M2 | Add the same one again | "already exists" | Auto |
| M3 | Import a file with a repeated row and a bad row | The good one is added, the repeat skipped, the bad row reported with its number | Auto |
| M4 | Switch a medicine off | Doctors no longer find it | Auto |
| M5 | A doctor tries to add to the catalog | Not allowed | Auto |

### N. Safety and privacy

| ID | Do this | You should see | Checked |
|---|---|---|---|
| N1 | Admin account tries a doctor's prescription | Not allowed | Auto (server) |
| N2 | Switch a staff member off while they are working | Their next action sends them out | Auto |
| N3 | Suspend the doctor | Their staff lose access too | Auto |
| N4 | Sign out on a shared computer, sign in as another | Nothing from the first person is visible | By hand |

### Test summary sheet

| Group | Cases | Passed | Failed | Tester | Date |
|---|---|---|---|---|---|
| A Opening | 9 | | | | |
| B Patient details | 8 | | | | |
| C Lines | 8 | | | | |
| D Medicines | 10 | | | | |
| E History | 7 | | | | |
| F Follow-up | 4 | | | | |
| G Saving | 6 | | | | |
| H Completing | 12 | | | | |
| I Earlier records | 4 | | | | |
| J Saved lists | 5 | | | | |
| K Printing | 12 | | | | |
| L Design | 10 | | | | |
| M Catalog | 5 | | | | |
| N Safety | 4 | | | | |
| **Total** | **104** | | | | |
