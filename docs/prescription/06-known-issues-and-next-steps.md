# Prescription: known issues, missing features and next steps

State on 1 December 2026.

## Faults found while writing these documents and tests

All are **fixed**, with automatic tests.

| # | Fault | Fix |
|---|---|---|
| 1 | An impossible date (for example 2026-02-30) in period or delivery date answered 500 | The date must now be a real calendar day; otherwise 400 |
| 2 | A line or medicine name of only spaces was accepted and stored empty | Texts are trimmed before they are checked, for lines, medicines, history, saved lines and the catalog |
| 3 | History entries could still be added to or removed from the draft of a cancelled or missed visit | Refused with 409, like saving and completing |

## Behaviour that may surprise

| Behaviour | Note |
|---|---|
| Two people editing one draft: the last save wins | No warning is shown |
| History entries are saved at once, the rest autosaves | Removing is also immediate |
| `date` of a history entry is the day it was typed | Not the visit date |
| Earlier records include history from unfinished prescriptions | Earlier **prescriptions** listed are completed ones only |
| Doctor's name, degrees and signature on old prescriptions follow the current profile | The stored PDF keeps what it was made with. Consider copying them at completion |
| The PDF always shows the pad, even when "Print the background" is off | That setting is for printing on pre-printed paper |
| Staff share the doctor's saved lists | |

## Not built

| Feature | Needs |
|---|---|
| SMS of the prescription | An SMS company |
| Patient view | Patient sign-in |
| Admin view of prescriptions | A decision on who may read |
| Amending a completed prescription | A policy: new version with the reason, old one kept |
| Nutritionist diet chart and other speciality blocks | Samples from doctors |
| Coded diagnoses (ICD-11) | A decision on the source |
| Default follow-up days filled in automatically | Small change |
| Follow-up fee for return visits | Detecting follow-up visits |
| PDF or SVG pad upload; own fonts | |

## Testing gaps

- Writing and completing are checked on the server by the automatic tests. Nothing checks the screens: autosave, preview and the buttons need a person (see the [test list](03-guide-and-test-cases.md)).
- No physical printer and no real doctor's pad has been tried.
- A5 has not been printed.
- The PDF has been made on a Windows development machine only, not on a Linux server.

## Suggested order

1. Try a real pad on paper.
2. Copy the doctor's header at completion.
3. SMS.
4. Speciality blocks.

## Open decisions

| Question | Why it matters |
|---|---|
| Which SMS company? | |
| May patients see prescriptions in the app, and which ones? | |
| How should a mistake in a completed prescription be corrected? | Legal and clinical safety |
| May a doctor see another doctor's records of the same patient? | Needs the patient's consent rules |
| Where are files stored in production? | |
