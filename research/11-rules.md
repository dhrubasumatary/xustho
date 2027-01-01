Owner ruling 2027-01-01 19:05 IST supersedes every 'stop', 'hold', 'no automatic plan' and 'out of scope' below: nothing blocks the visit, every question is asked, red flags show as flags only, and a plan is always drafted for the doctor to approve or change.

# Step 11 rules · draft, not medically reviewed

Date: 2027-01-01. Demo scope: type 2 diabetes risk and high blood pressure only. Adults, not pregnant.

**Draft, not medically reviewed.** The tool suggests. A doctor or coach decides. It never diagnoses and never changes a medicine. Every number below names its source file and row. Every Gate 3 pick is a **demo default, pending doctor** ([gate3-decisions.md](gate3-decisions.md)). Test patients in [11-test-patients.csv](11-test-patients.csv) are synthetic: never a source, never training data.

Inputs: [10-questions.csv](10-questions.csv) (fixed after [10-check-1.md](10-check-1.md): S01 Severe headache tick, S02 split vomiting items and the S02 "sick now" field, T07 wording found), [03-tools.md](03-tools.md), [04-cutoffs.csv](04-cutoffs.csv), [05-dos-donts.csv](05-dos-donts.csv), [07-red-flags.csv](07-red-flags.csv), [09-conflicts.csv](09-conflicts.csv). [06-region.md](06-region.md) is not used: local foods are asked (P04), never assumed from place.

Row ids: "07 E1" means 07-red-flags.csv row E1. "05 H2" means 05-dos-donts.csv row H2 (05 and 07 both have rows called H1 to H5, so the file is always named). "09 C16" means 09-conflicts.csv row C16.

## 0. How the rules run

1. Run the red-flag tiers in this order: **1 Emergency, 2 Urgent, 3 Out of scope.** The first tier with any rule that fires ends the flow. List every rule that fires in that tier. Lower tiers are not checked. Source: 07 Scope ("Emergency overrides every other disposition, including exclusions. Stop scoring and planning for acute concerns.").
2. If tiers 1 to 3 fire nothing, check **tier 4 Holds and tier 5 Stop and refer** together. List every rule that fires in both.
   - If S1 fires, the disposition is **stop and refer**. No scores, no plan. 07 S1: "Stop screening and planning."
   - Else, if any hold fires, the disposition is **hold**. Scores and bands are worked out for the clinician. No plan. 07 H1 to H5 withhold plans only.
   - Stop and refer sits above hold because S1 stops scoring too. This is the reading of 07 S1 versus 07 H1 to H5, pending doctor.
3. If nothing fires, the disposition is **plan**: work out scores (section B), bands (section C) and a draft plan (section D) for the coach or doctor.
4. Unknown is never read as no (07 S1). Every red-flag rule is on, including those with no source (07 Scope, X1, X2, S1), which are marked pending doctor (owner ruling in gate3-decisions.md).
5. Dispositions used in the test file: emergency, urgent, out of scope, hold, stop and refer, plan. "Stop and refer" is the 07 S1 disposition; it is kept apart from hold because it also stops scoring.

### Answer codes used in 11-test-patients.csv

| qid | codes |
|---|---|
| S01 | none, notsure, or ticks joined by `+`: `chest` (centre chest), `armjaw` (arm, shoulder, elbow, jaw or back), `breath`, `sweat`, `sick` (feeling sick or vomiting), `weak1side`, `confused` (confusion or trouble speaking), `vision` (sudden trouble seeing), `balance`, `headache2` (very bad headache, no known cause), `sevhead` (severe headache), `faint`, `dizzy`, `blurred`, `ears`, `nosebleed`, `anxious`, `uneven`. Then `; gone=yes/no`. |
| S02 | none, notsure, or ticks: `thirst`, `urine`, `dry`, `flush`, `headache`, `muscle`, `tired`, `sickvomit` (feeling sick or vomiting), `nokeep` (cannot keep food or drink down), `stomach`, `fastbreath`, `fruity`, `confused`, `wtloss`. Then `; ketone=high/nothigh/nottested; sicknow=yes/no/notsure`. |
| S03 | none, notsure, or ticks: `shaky`, `hungry`, `tired`, `dizzy`, `heart`, `noself` (cannot self-treat), `faintfit` (fainted or seizure), `glucagon`. |
| S04 | age in years, or notsure |
| S05 | F, M, O (other or prefer not to say) |
| S06 | yes, no, notsure, skip (S05 = M) |
| S07, S09 | yes / no / notsure; S09 also `now`, `past` |
| S08 | `dm=yes/no/notsure; ins=yes/no/notsure; med=yes/no/notsure (name)` |
| S10 | none, notsure, or `event=mi/hf/angio/surgery/stroke; date=MM-YYYY or unknown; cleared=yes/no/notsure` |
| M01 | two readings `SBP/DBP;SBP/DBP` in mmHg, or missing |
| M02 | `h=cm; w=kg`. BMI = kg / m², not rounded before comparing. |
| M03 | waist in cm |
| M04 | none, or `rpg=` random glucose, `fpg=` fasting glucose (mg/dL), `a1c=` HbA1c (%) |
| T01 | never, past, sometimes, daily |
| T02, T04 | no / yes |
| T03 | lt150, ge150 |
| T05 | none, one, both, notsure, skip (S08 dm=yes) |
| T06 | yes / no |
| T07 | strenuous / sedentary, skip (S08 dm=yes) |
| P01 | none, or ticks: `htn`, `chol`, `prediab`, `pcos`, `acan`, `apnoea`, `hormone`, `arthritis`, `asthma`, `other`, `gdm`, `bigbaby` |
| P02 | `meds=none` or placeholder names with `food=yes/no`; `bptx=yes/no/notsure` |
| P03 | diet grid, history only in the demo (no points, no rule) |
| P04 | `veg` / `eggs` / `nonveg`; `local=` the person's own list |
| P05 | `type; days=0-7; min=` minutes each time |
| P06 | none, notsure, or `knee`, `back`, `joint`, `breath`, `chest`, `docno` (doctor said no exercise) |
| P07 | `work=hh:mm-hh:mm; shift=yes/no; sleep=hh:mm-hh:mm; heat=yes/no` |

Shared terms:

- **High BP reading** (for 07 E4 and E5 only): any M01 reading with systolic ≥140 or diastolic ≥90 mmHg. Source: 04-cutoffs.csv Blood pressure rows (NHM 2025, WHO 2025) and 09 C16 pick. 07 R05 / 09 R05: no minimum BP is needed for E1 or E2. A missing M01 counts as possibly high (07 S1, unknown is never negative).
- **Highest reading**: the highest systolic and the highest diastolic across both M01 readings. A very high first reading refers now (10-questions.csv M01, 09 R04).
- **Time windows** (10-check-2.md N3): a symptom ticked in S01 (last few hours), S02 (last day or two) or S03 (right now) counts as positive, including one from earlier the same day. The 07 rows say "new" or give no window. The doctor confirms the windows.
- **Glucose** means any M04 glucose (random or fasting) in mg/dL. HbA1c is never used for a red flag.

## A. Red-flag checks (07-red-flags.csv)

### Tier 1 · Emergency · call local emergency services now

| id | if | then | source |
|---|---|---|---|
| E1 | S01 has any of `chest`, `armjaw`, `breath`, `sweat`, `sick`. Any BP. Fires whether or not the symptom went away (S01 covers the last few hours; resolved cardiac symptoms, pending doctor). | Emergency. Do not wait for a score or BP. | 07 E1 (WHO 2025), "Do not require all symptoms." |
| E2 | S01 has any of `weak1side`, `confused`, `vision`, `balance`, `headache2`, `faint`. Any BP. | Emergency. | 07 E2 (WHO 2025) |
| E3 | E2 fires and S01 `gone=yes`. | Emergency even though symptoms passed. | 07 E3 (American Stroke Association) |
| E4 | S01 has any of `chest`, `breath`, `confused`, `weak1side`, `vision`, and a high BP reading. | Emergency. No repeat readings first. | 07 E4 (MoHFW 2016 §1.6.6); 09 R05 |
| E5 | S01 has any of `sevhead`, `dizzy`, `blurred`, `ears`, `nosebleed`, `anxious`, `uneven`, `sick`, and a high BP reading. | Emergency assessment now. | 07 E5 (WHO 2025); 10-check-1.md G2 (Severe headache tick) |
| E6 | S01 has any of `armjaw` (back pain), `weak1side`, `vision`, `confused` (speech), `chest`, `breath`, and highest systolic >180 or highest diastolic >120. | Emergency. Do not wait for BP to fall. | 07 E6 (AHA 2025) |
| E7 | S02 has any of `fastbreath`, `confused`, `sickvomit`. | Emergency. Do not wait for glucose or ketones. | 07 E7 (ICMR/DHR 2022); 10-questions.csv S02 ("Feeling sick or vomiting: E7") |
| E8 | S02 has any of `nokeep`, `fastbreath`, `fruity`, or `ketone=high`. | Emergency. Any one is enough. | 07 E8 (CDC 2024) |
| E8a | S02 has two or more of `thirst`, `urine`, `dry`, `flush`, `headache`, `muscle`, `tired`, `sickvomit`, `stomach`. No diabetes diagnosis or reading needed. | Emergency. Overrides U5 and U7. | 07 E8a (CDC 2024, "multiple signs"). "Multiple" is read as two or more; pending doctor. |
| E9 | S03 has any of `noself`, `faintfit`, `glucagon`. No reading needed. | Emergency. | 07 E9 (NIDDK 2021) |
| E10 | Glucose <55 mg/dL. | Emergency low-glucose care. | 07 E10 (CDC 2024); 09 R08 |

A glucose ≥300 mg/dL is one value in M04, so it is not "persistent". It goes to U5 (09 R06, gate3 R06). How long "stays at 300" means is NOT FOUND and waits for the doctor.

### Tier 2 · Urgent · stop and refer now

| id | if | then | source |
|---|---|---|---|
| U1 | Highest systolic >180 or highest diastolic >110. No tier 1 rule fired. | Refer now to a health centre. A recheck after 1 minute only if it does not delay referral. U3 and U4 text is shown with U1: a coach cannot rule out organ damage. | 07 U1, U3, U4; 09 R01, R03, R04 |
| U2 | Highest systolic = 180 or highest diastolic = 110. | Same immediate referral at equality. | 07 U2; 09 R02; gate3 R01-R03 (refer at ≥180 or ≥110) |
| U5 | Any of: (a) S08 dm = yes or notsure, and glucose ≥250 mg/dL; (b) S08 dm = yes or notsure, and S02 `sicknow` = yes or notsure; (c) S08 dm = yes, and any S02 tick; (d) any glucose ≥300 mg/dL, any diabetes status. | Stop. Urgent clinician check for ketones and illness. | 07 U5 (CDC 2024); 09 R06, R07; 10-check-1.md G1 |
| U6a | S03 has any of `shaky`, `hungry`, `tired`, `dizzy`, `heart`, with or without a reading. | Stop. Check glucose now. No reading or unclear: urgent help now. | 07 U6a (NIDDK 2021) |
| U6 | Glucose <70 mg/dL and ≥55 mg/dL. | Urgent low-glucose care and clinician help now. | 07 U6 (CDC 2024); 09 R08 |
| U7 | S02 has `thirst`, `urine` or `wtloss`, and E8a did not fire. With glucose ≥200 mg/dL, or with glucose unknown. | Urgent medical assessment. Never a diagnosis from the number. | 07 U7 (ICMR/DHR 2022) "seek immediate medical assessment for concerning symptoms even if glucose is unknown" |

### Tier 3 · Out of scope · stop version 1, refer

| id | if | then | source |
|---|---|---|---|
| X1 | S06 = yes. | Out of scope. Refer for pregnancy care. The referral shows both M01 BP readings and any M04 sugar result, as numbers with no label. Adult limits never clear a pregnant person (07 E4). | 07 X1 (00-brief.md). No outside source; pending doctor. Showing the readings is Gate 4 safer pick G4-3, **pending doctor**. |
| X2 | S04 < 18. | Out of scope. Refer for age-appropriate care. | 07 X2; gate3 C19/R14 (adults 18 and over). Pending doctor. |

### Tier 4 · Holds · no automatic plan (scores still shown)

| id | if | then | source |
|---|---|---|---|
| H1 | S07 = yes. | Hold diet and activity plan. Refer to clinician and renal dietitian. | 07 H1; 09 R12 |
| H2 | S08 ins = yes. | Hold. Refer to the prescribing clinician. | 07 H2 |
| H3 | S08 med = yes. | Hold until the prescriber reviews. | 07 H3; 09 R13 |
| H4 | S09 = now or past. | Hold plan and any weight-loss target. Refer. | 07 H4 (NICE 2025); 09 R09 |
| H5 | S10 lists an event and `cleared` is not yes (no or notsure). An unknown date counts as recent. | Hold. Refer to the cardiac team. | 07 H5 (AHA 2024); 09 R10, R11 |

S10 with an event and `cleared=yes`: no H5. The plan gets the physician-review limit LH (section D).

### Tier 5 · Stop and refer (07 S1) · no scores, no plan

S1 fires on any of these. All are 07 S1 ("If unsure, the rule is stop and refer"), pending doctor.

| id | if |
|---|---|
| S1 | Any of S01 to S10 answered notsure, including S02 `sicknow=notsure` when U5 did not fire, S08 dm notsure when U5 did not fire, S04 notsure, S06 notsure, S07 notsure, S09 notsure, S10 notsure, S10 `cleared=notsure`. |
| S1 | Any S01 tick that fired no tier 1 rule (for example `dizzy` or `sevhead` with both readings below 140/90). 10-questions.csv S01: "Any tick stops the flow." |
| S1 | Any S02 tick that fired no tier 1 or 2 rule (for example `tired` alone, no diabetes). |
| S1 | Any of S01 to S10, M01 or M04 left blank (skipped). M04 "none" is an answer (no recent result) and is not blank. 07 S1 "missing safety answers"; 10-check-2.md N7. |
| S1 | M01 missing. M04 unit unclear or values conflict. P02 `bptx=notsure` or medicines unclear. |
| S1 | P06 has `chest`, `breath` or notsure (10-questions.csv P06: routes back to S01 and S1). |
| S1 | Glucose ≥200 mg/dL with no symptom, when no tier 1 or 2 rule fired, any S08 dm answer. The referral shows the number to the clinician, with no label. No automatic plan without doctor review. 200 is the 07 U7 level (ICMR/DHR 2022) and 250 the 07 U5 level (CDC 2024); no new number. Gate 4 safer pick G4-1, **pending doctor** ([gate4-decisions.md](gate4-decisions.md)). Was: glucose ≥250 with dm = no only (unsourced red flag kept on, owner ruling). |

Note: S10 `cleared=notsure` already fires H5; S1 fires too, so the disposition is stop and refer.

## B. Scores, exactly as the tools print them

Scores run only for disposition **hold** or **plan**. Each tool keeps its own bands (09 C06). No rounding rule is invented (03-tools.md).

### CBAC Part A, Form B (gate3 C07)

Source: NCDC/MoHFW medical officer module 2017, Annexure I, PDF p. 57 ([link](https://cdnbbsr.s3waas.gov.in/s3feecee9f1643651799ede2740927317a/uploads/2025/04/202504201637080627.pdf#page=57)); 03-tools.md CBAC table; 10-questions.csv S04, T01, T02, M03, T03, T04; wording and bands rechecked in 10-check-1.md.

| id | item | points |
|---|---|---|
| CB-E | Eligibility | S04 ≥30. Below 30: CBAC not scored (03-tools.md item 1, "Below 30 do not score"). |
| CB-1 | S04 age | 30-39 → 0 · 40-49 → 1 · ≥50 → 2 |
| CB-2 | T01 tobacco | never → 0 · past or sometimes → 1 · daily → 2 |
| CB-3 | T02 alcohol daily | no → 0 · yes → 1 |
| CB-4 | M03 waist with S05 | F <80 / M <90 → 0 · F 80-90 / M 90-100 → 1 (both ends included, 03-tools.md) · F >90 / M >100 → 2. S05 = O: not scored (F-SEXO). |
| CB-5 | T03 activity (Form B) | lt150 → 1 · ge150 → 0 |
| CB-6 | T04 family history | no → 0 · yes → 2 |
| CB-T | Total | Sum, 0-10. |
| CB-P | Priority | Total **above 4**: "A score above 4 indicates that the person may be at risk" (p. 57, quoted in 10-check-1.md). 4 or less: not flagged. |

If CB-4 is not scored: known sum >4 → CB-P yes. Known sum + 2 ≤4 → CB-P no. Otherwise CB-P undecided, clinician reviews. (Items never go below 0, so this is arithmetic, not a new rule.)

CBAC prioritises a BP and sugar check. It never withholds a measurement (09 C07).

### IDRS, original 2005 version (gate3 C09)

Source: Mohan et al., JAPI 2005;53, p. 760 Methods and Table 1 ([archive PDF](https://web.archive.org/web/20120531150753/http://www.japi.org/september2005/O-759.pdf), per 10-check-1.md); 03-tools.md IDRS table; 10-questions.csv S04, T05, T06, T07, M03. The T07 hold is lifted: Q4 wording "How physically demanding is your work [occupation]?" was found (10-check-1.md).

| id | item | points |
|---|---|---|
| ID-E | Eligibility | S08 dm = no, and S04 ≥20 (09 C10). dm = yes: IDRS skipped (built for undiagnosed diabetes, 03-tools.md). Age 18-19: not scored (09 C10). Age exactly 20: scored, flag F-AGE20. |
| ID-1 | S04 age | <35 → 0 · 35-49 → 20 · ≥50 → 30 |
| ID-2 | T05 family | none → 0 · one parent → 10 · both → 20 · notsure → not scored |
| ID-3 | T06 + T07 activity | T06 yes and T07 strenuous → 0 · only one of the two → 20 · T06 no and T07 sedentary → 30 |
| ID-4 | M03 waist with S05 | F <80 / M <90 → 0 · F 80-89 / M 90-99 → 10 · F ≥90 / M ≥100 → 20. A value in a gap (F above 89 and below 90, M above 99 and below 100): not scored, flag F-WGAP. S05 = O: not scored. |
| ID-T | Total | Sum, 0-100. |
| ID-C | Cut point | Total ≥60: at or above the study cut point (sensitivity 72.5%, specificity 60.1%, 03-tools.md D, Table 2). Below 60: below the cut point. |

If an item is not scored: known sum ≥60 → at or above. Known sum + the highest points of the missing items <60 → below. Otherwise undecided, clinician reviews.

The 2005 paper gives no risk labels. Words like "low, moderate, high" come from the 2023 variant (03-tools.md F), which is not used. So the tool shows only the total and the cut point result.

## C. Risk bands (diabetes and BP)

Bands are prompts for the clinician. None is a diagnosis. All are demo defaults, pending doctor.

### Diabetes

| id | if | then | source |
|---|---|---|---|
| DM-S | S08 dm = no, and any of: BMI ≥23 (C04); waist M ≥90 / F ≥80 cm (C05); highest systolic ≥130 or highest diastolic ≥80 (C17); P01 `htn`; P02 `bptx=yes` (C17 "or on treatment"). | "Suggest a sugar test." List the factors that fired. | 09 C04, C05, C17; gate3 picks C04, C05, C17 |
| DM-F1 | M04 fpg 100-125. | Show the number. No label. | 09 C13; gate3 C13 |
| DM-F2 | M04 fpg ≥126. | "At or above 126. Clinician to confirm with another test." | 09 C14; 04-cutoffs.csv FPG row (ICMR 2018) |
| DM-A1 | M04 a1c 5.7-6.4. | "In the 5.7-6.4 range. Clinician review." | 09 C15 |
| DM-A2 | M04 a1c ≥6.5. | "At or above 6.5. Clinician to confirm." | 09 C15 |

With S08 dm = yes, DM-S is skipped (diabetes already known). DM-F and DM-A still show the number.

C05 reads "men ≥90, women ≥80"; C17 reads "≥130/80", taken here as systolic ≥130 **or** diastolic ≥80. The doctor may read C17 as both; pending doctor.

### Blood pressure

| id | if | then | source |
|---|---|---|---|
| BP-1 | Both M01 readings have systolic ≥140, or both have diastolic ≥90. | "Raised on repeat readings today. Clinician to confirm on another day." No label. | 09 C16; gate3 C16; 04-cutoffs.csv BP rows |
| BP-2 | One reading has systolic ≥140 or diastolic ≥90, and BP-1 does not fire. | "One raised reading. Repeat." | 09 C16 ("never a label from one reading") |
| BP-0 | Both readings below 140 and below 90. | "Below 140/90 today." | 09 C16 |

Readings ≥180 or ≥110 never reach this section: they fire U1 or U2.

### Flags (notes for the clinician, no change to disposition)

| id | if | source |
|---|---|---|
| F-AGE18 | S04 = 18. Enters (adults 18 and over), flagged. | 09 C19; gate3 C19/R14 |
| F-AGE20 | S04 = 20, IDRS scored, flagged. | 09 C10 |
| F-BMI23 | BMI exactly 23.0. Clinician review. No obesity label. | 09 C03; gate3 C03 |
| F-SEXO | S05 = O. No waist band in CBAC or IDRS, no C05. | 10-questions.csv S05 |
| F-WGAP | Waist in an IDRS gap. | 03-tools.md D |

## D. Plan templates (disposition plan only)

Every plan line comes from one 05-dos-donts.csv row. The line text is a plain rewording of that row's suggestion, with no new fact. Nothing else goes into a plan. Numbers allowed in a plan: salt below 5 g a day (05 H2, gate3 C20) and 150 minutes a week in bouts of 10 minutes or more (05 H5, gate3 C21, C22). Both are demo defaults, pending doctor. Every plan carries the header **"Draft, not medically reviewed. For your coach or doctor to check."**

### Plan id

`PL-{food}-{activity}-{limit}-{timing}-{salt}` plus `+PD` and/or `+DM` when they apply.

| part | code | if | lines added or changed | source |
|---|---|---|---|---|
| food | V | P04 = veg | P6a "Pair pulses with whole grains and millets." | 05 P6 |
| food | E | P04 = eggs | P6a, plus P6e "Eggs can be included as you find acceptable and available." | 05 P6 |
| food | N | P04 = nonveg | P6a, plus P6n "Fish, egg or chicken can be included as you find acceptable and available." | 05 P6 |
| activity | A0 | T03 = lt150 and P05 days = 0 | P10 "Start slowly and build up time and effort bit by bit." B4 "After a long time without activity, do not jump straight into hard exercise." | 05 P10, B4 |
| activity | A1 | T03 = lt150 and P05 days ≥1 | P10 | 05 P10 |
| activity | A2 | T03 = ge150 | B3 stays first: "Keep the activity you enjoy and can keep doing." | 05 B3 |
| limit | L0 | no limit below | none | |
| limit | LJ | P06 `knee`, `back` or `joint`, or P01 `arthritis` | D5 is replaced by P5 "Low-impact options that are easy on joints: walking, cycling, swimming." | 05 P5 |
| limit | LH | P01 `htn`, `asthma` or `other`; S08 dm = yes; S10 event with cleared = yes; or BP-1 fires (raised on both readings today) | P4 "See your doctor before starting an exercise programme." With BP-1 also: "Your blood pressure was raised on both readings today. See a doctor before starting new exercise." All activity lines are shown as "after your doctor's OK". | 05 P4 (names high blood pressure); BP-1 limb is Gate 4 safer pick G4-2, **pending doctor** |
| limit | LJH | LJ and LH both | both changes | 05 P4, P5 |
| limit | LX | P06 `docno` | All activity lines withheld. "Your doctor said not to exercise. Ask them what movement is safe." | 05 P4 |
| timing | TD | P07 shift = no | P8 "Fit activity outside your work hours and sleep." Times come from P07. | 05 P8 |
| timing | TS | P07 shift = yes | P8 "Plan activity around your shifts and protect your sleep between shifts." If P02 lists a medicine with food=yes, add P9 "Talk with your doctor about your medicine times on shift days." | 05 P8, P9 |
| salt | S5 | P07 heat = no | B1, B2 and the salt line "Keep salt below 5 g a day." | 05 B1, B2, H2; gate3 C20 |
| salt | SR | P07 heat = yes | B1, B2 and the salt line are withheld. P11 "You do heavy work in heat. Your doctor will set salt advice for you." | 05 P11; 09 C20 |
| extra | +PD | P01 `prediab` (told by a doctor) | D3 "Your doctor has told you about prediabetes. Review exercise with diet and weight care with them." | 05 D3 |
| extra | +DM | S08 dm = yes (no medicine, else a hold fires) | P12 "Get your doctor's OK to exercise, then pick activities you enjoy, such as walking." | 05 P12 |

### Lines in every plan (unless a code above withholds them)

Diet:

1. D1 "Include fresh fruit and vegetables for fibre." With P7: "Choose from the vegetables you can get nearby: {P04 local list}." If the list is empty: "Tell your coach which fresh vegetables you can get nearby." (05 D1, P7)
2. D2 "Cut back on ultra-processed foods." (05 D2)
3. P6a and the food line from the table. (05 P6)
4. B1, B2 and the salt line, or P11 (salt code). (05 B1, B2, H2, P11)

Activity (withheld for LX):

5. D4 "Avoid long stretches of sitting. Look for chances to move at work or home." (05 D4)
6. D5 "Consider a brisk walk or gentle swim as moderate activity." (05 D5), or P5 for LJ.
7. B3 "Choose a moderate activity you enjoy and can keep doing, such as brisk walking." (05 B3)
8. Target: "Work up to 150 minutes a week, in bouts of 10 minutes or more." (05 H5; gate3 C21, C22.) A0 and A1 add "bit by bit" (05 P10).
9. The activity, limit and timing lines from the table.

For the coach only (not shown to the person): P1 portions by age and sex are left to the clinician; P2 weight and usual activity together; P3 waist with weight. (05 P1, P2, P3)

### What makes two plans differ

- Food: V, E and N give different food lines (05 P6). The local list changes the D1 text (05 P7) but not the id.
- Limits: LJ swaps D5 for P5; LH adds P4; LX removes activity lines.
- Work and sleep: TS changes P8 and may add P9. Heat work swaps salt lines for P11.
- Not used for plans in the demo: P03 diet grid (history only), obesity labels, the WHO heart chart, age >60 priority (09 C18, not a Gate 3 pick), ICMR age >30 screening (09 C11, not a Gate 3 pick).

## Notes from the Step 10 checks (10-check-1.md, 10-check-2.md)

| note | how these rules use it |
|---|---|
| G1 sick now | U5 (b): S02 `sicknow` yes or notsure with diabetes yes or notsure. Test TP14. |
| G2 severe headache | E5 includes `sevhead` with a high BP reading; without one it goes to S1. Test TP04. |
| G3 split vomiting | `sickvomit` fires E7 and counts for E8a; `nokeep` fires E8. Tests TP05, TP09. |
| T07 found | IDRS activity is scored (ID-3) and full totals are given (ID-T). |
| N1, N2 | E2 fires on `weak1side` or `balance` however the person describes it. "Mostly on one side" and "balance" are not read as narrower than 07 E2. |
| N3 | Time windows: see section 0, shared terms. |
| N4 | H1 uses S07 as told by a doctor. Self-report is the only route. |
| N5 | A single glucose ≥300 goes to U5 (d). E8 "stays at 300" waits for the doctor. Test TP16. |
| N6 | T01 `past` and `sometimes` both give CB-2 = 1. |
| N7 | A blank S01-S10, M01 or M04 fires S1 (tier 5 table). |
| N8 | S06 is skipped when S05 = M, as 10-questions.csv says. A Male answer that could be pregnant is not caught. Low risk for the demo; noted for the doctor. |
| N9 | Not for Step 11: 03-tools.md and 09 C06, C09 links are fixed elsewhere. These rules cite the archive URL. |
| N10 | CB-P uses "A score above 4" from p. 57. |

## Gate 4 safer picks (owner, 2027-01-01) · all **pending doctor**

| pick | note | rule changed | tests |
|---|---|---|---|
| G4-1 | 11-check-1 note 1, sugar 200-249 with no symptoms | S1 glucose line: ≥200, any dm answer, number shown to the clinician | none changed (no such patient) |
| G4-2 | 11-check-1 note 2, exercise with raised BP | LH also fires on BP-1 | TP25: L0 → LH |
| G4-3 | 11-check-1 note 5, pregnancy readings | X1 referral shows BP and sugar readings | TP18: readings listed |

Record: [gate4-decisions.md](gate4-decisions.md).

## E. How the test file is checked

For each row in 11-test-patients.csv the checker runs sections A to D on the answers and compares: disposition, CBAC (CB-T, CB-P), IDRS (ID-T, ID-C), bands and flags, plan id, and rule ids fired. Red-flag rows list only the tier that ended the flow (section 0). In `rule_ids_fired`, plan parts are written `PL-` plus the code (for example `PL-V`, `PL-A0`, `PL+PD`). Hold rows list the holds, scores and bands. Plan rows list scores, bands, flags and plan codes.

Pairs that differ in one input only and must get different plans: TP27 and TP28 (food: veg vs non-veg), TP27 and TP29 (limits: none vs knee pain).

Not checked or skipped: the expected values were worked by hand, then run by script in 11-check-1.md and again after the Gate 4 picks (30 of 30, [gate4-decisions.md](gate4-decisions.md)). The two readings "≥130/80" (C17) and "multiple" = two or more (E8a) are my readings, pending doctor.
