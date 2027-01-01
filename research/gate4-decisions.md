Owner ruling 2027-01-01 19:05 IST supersedes every 'stop', 'hold', 'no automatic plan' and 'out of scope' below: nothing blocks the visit, every question is asked, red flags show as flags only, and a plan is always drafted for the doctor to approve or change.

# Gate 4 decisions · draft, not medically reviewed

Date: 2027-01-01 16:19 IST. Source: the owner's Gate 4 ruling, recorded word for word.

## Owner ruling

> Gate 4 approved. On the notes about the 200 to 249 sugar reading, exercise with raised blood pressure and pregnancy readings, take the safer option and mark it pending doctor. Do not write product code yet.

Gate 4 is approved **for demo**. Synthetic patients only. No real patients until the full runbook and doctor review ([demo-rechecks.md](demo-rechecks.md)). No product code yet.

## Safer picks

Each pick adds caution or referral. No new medical number or fact was added; each reuses a sourced row already in the research files. Each is **pending doctor**.

### G4-1 · sugar 200-249 with no symptoms ([11-check-1.md](11-check-1.md) note 1)

11-rules.md, tier 5 (S1) table.

Before:

> S1 | Glucose ≥250 mg/dL with S08 dm = no and no symptom. Unsourced red flag kept on as stop and refer (owner ruling), pending doctor.

After:

> S1 | Glucose ≥200 mg/dL with no symptom, when no tier 1 or 2 rule fired, any S08 dm answer. The referral shows the number to the clinician, with no label. No automatic plan without doctor review. 200 is the 07 U7 level (ICMR/DHR 2022) and 250 the 07 U5 level (CDC 2024); no new number. Gate 4 safer pick G4-1, pending doctor.

Effect: a glucose of 200-249 with no symptom no longer reaches a plan. It stops and refers. This now also covers dm = yes (before, 200-249 with known diabetes and no medicine got a plan).

### G4-2 · exercise with raised BP ([11-check-1.md](11-check-1.md) note 2)

11-rules.md, section D, limit LH.

Before:

> LH | P01 `htn`, `asthma` or `other`; S08 dm = yes; or S10 event with cleared = yes | P4 "See your doctor before starting an exercise programme." All activity lines are shown as "after your doctor's OK". | 05 P4

After:

> LH | P01 `htn`, `asthma` or `other`; S08 dm = yes; S10 event with cleared = yes; or BP-1 fires (raised on both readings today) | P4 "See your doctor before starting an exercise programme." With BP-1 also: "Your blood pressure was raised on both readings today. See a doctor before starting new exercise." All activity lines are shown as "after your doctor's OK". | 05 P4 (names high blood pressure); BP-1 limb is Gate 4 safer pick G4-2, pending doctor

### G4-3 · pregnancy readings ([11-check-1.md](11-check-1.md) note 5)

11-rules.md, tier 3, X1.

Before:

> X1 | S06 = yes. | Out of scope. Refer for pregnancy care. | 07 X1 (00-brief.md). No outside source; pending doctor.

After:

> X1 | S06 = yes. | Out of scope. Refer for pregnancy care. The referral shows both M01 BP readings and any M04 sugar result, as numbers with no label. Adult limits never clear a pregnant person (07 E4). | 07 X1 (00-brief.md). No outside source; pending doctor. Showing the readings is Gate 4 safer pick G4-3, pending doctor.

11-rules.md also gained a short "Gate 4 safer picks" table, and its section E note now says the file was run by script.

## Synthetic patients changed (11-test-patients.csv)

| pid | pick | field | before | after |
|---|---|---|---|---|
| TP25 | G4-2 | expected_plan_id | PL-N-A2-L0-TD-S5 | PL-N-A2-LH-TD-S5 |
| TP25 | G4-2 | rule_ids_fired | …PL-L0… | …PL-LH… |
| TP18 | G4-3 | expected_bands_flags | not run | X1 referral shows readings: BP 114/74, 112/72; sugar none |

Notes on both rows say what changed. No patient has glucose 200-249 with no symptom, so G4-1 changed none. TP15 (215 with thirst) still goes to U7.

## Rerun

A small Python script applied 11-rules.md sections 0, A, B, C and D (with the three picks) to all 30 rows, from the answer columns only. It compared disposition, rules fired, plan id, CBAC and IDRS totals and cut results, DM-S factors, and the X1 readings line.

Result: **30 of 30 match.** The script was deleted after the run.

## Files touched

11-rules.md, 11-test-patients.csv, status.md, demo-rechecks.md, this file.

Not checked: no doctor has seen these picks. No source was reopened; the rows reused were read from 05, 07 and 11 as written. The new X1 output and the BP-1 line text are not yet in 10-questions.csv wording.
