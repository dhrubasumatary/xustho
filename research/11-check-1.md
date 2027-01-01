verdict: pass

# Step 11 check 1 · draft, not medically reviewed

Date: 2027-01-01. Fresh checker; wrote none of Step 11. Demo scope: type 2 diabetes risk and high blood pressure only. Demo rule: fail only for a safety gap, a wrong or unsourced number or medical rule, or a test patient whose expected result does not match the rules.

Read: runbook.md (rules, how a step passes, Step 11), gate3-decisions.md, 11-rules.md, 11-test-patients.csv, 10-questions.csv, 03-tools.md, 05-dos-donts.csv, 07-red-flags.csv, 09-conflicts.csv (C01-C31, R01-R13). 04-cutoffs.csv was not opened; the rules cite it only next to 09 C14 and C16, which were read.

Method: I wrote a Python script from 11-rules.md sections 0, A, B, C and D and ran it on all 30 rows, from the answer columns only. It compared disposition, CBAC, IDRS, bands and flags, plan id and rules fired with the expected columns. The script was deleted afterwards. It flagged TP19 and TP30 as mismatches; both came from my parser reading "not scored" in the text ("waist not scored"). I checked both by hand and they match.

## Patient table

All 30 rows have tag `synthetic` and label "draft, not medically reviewed".

| pid | expected | my result | match |
|---|---|---|---|
| TP01 | emergency · E1 | emergency · E1 | yes |
| TP02 | emergency · E2;E3 | emergency · E2;E3 | yes |
| TP03 | emergency · E1;E4;E6 | emergency · E1;E4;E6 | yes |
| TP04 | emergency · E5 | emergency · E5 | yes |
| TP05 | emergency · E7;E8a | emergency · E7;E8a | yes |
| TP06 | emergency · E8a | emergency · E8a | yes |
| TP07 | emergency · E9 | emergency · E9 | yes |
| TP08 | emergency · E10 | emergency · E10 | yes |
| TP09 | emergency · E7;E8 | emergency · E7;E8 | yes |
| TP10 | urgent · U2 | urgent · U2 | yes |
| TP11 | urgent · U1 | urgent · U1 | yes |
| TP12 | urgent · U6a;U6 | urgent · U6a;U6 | yes |
| TP13 | urgent · U5 | urgent · U5 | yes |
| TP14 | urgent · U5 | urgent · U5 | yes |
| TP15 | urgent · U7 | urgent · U7 | yes |
| TP16 | urgent · U5 | urgent · U5 | yes |
| TP17 | out of scope · X2 | out of scope · X2 | yes |
| TP18 | out of scope · X1 | out of scope · X1 | yes |
| TP19 | hold · H1 · CBAC 5 yes · IDRS known 50 undecided · DM-S (C04, C05, C17), BP-0, F-WGAP | same (BMI 25.81) | yes |
| TP20 | hold · H2 · CBAC 7 yes · IDRS skipped · DM-S skipped, BP-2 | same | yes |
| TP21 | hold · H3 · CBAC 5 yes · IDRS skipped · DM-A2, DM-S skipped, BP-0 | same | yes |
| TP22 | hold · H4 · CBAC not scored · IDRS 30 below · DM-S no, BP-0, F-AGE20 | same | yes |
| TP23 | hold · H5 · CBAC 8 yes · IDRS 100 at/above · DM-S (C04, C05, C17), BP-1 | same (BMI 26.45) | yes |
| TP24 | stop and refer · S1;H1 | stop and refer · S1;H1 | yes |
| TP25 | plan · CBAC/IDRS not scored · DM-S (C05, C17), BP-1, F-AGE18 · PL-N-A2-L0-TD-S5 | same (BMI 22.03) | yes |
| TP26 | plan · CBAC 7 yes · IDRS 80 at/above · DM-S (C04, C05), DM-F2, BP-0, F-BMI23 · PL-V-A1-L0-TD-S5+PD | same (BMI 23.0) | yes |
| TP27 | plan · CBAC 3 no · IDRS 60 at/above · DM-S (C04, C05, C17), BP-0 · PL-V-A0-L0-TD-S5 | same (BMI 24.97) | yes |
| TP28 | plan · as TP27 · PL-N-A0-L0-TD-S5 | same | yes |
| TP29 | plan · as TP27 · PL-V-A0-LJ-TD-S5 | same | yes |
| TP30 | plan · CBAC known 6 yes · IDRS skipped · DM-S skipped, BP-0, F-SEXO · PL-E-A1-LH-TS-SR+DM | same | yes |

Result: 30 of 30 match.

Pairs (check 4): TP27 vs TP28 differ only in P04 (veg vs nonveg) and get PL-V vs PL-N, so different food lines (05 P6). TP27 vs TP29 differ only in P06 (none vs knee) and get L0 vs LJ, so D5 is swapped for P5. Both pairs pass.

## Rule table

| rule | source checked | vs 07-red-flags.csv | result |
|---|---|---|---|
| Tier order E, U, X, then H and S1 | 07 Scope, X1, X2 ("Emergency routing takes priority") | same order | pass |
| E1 | 07 E1 (WHO 2025) | all listed signs kept, any one fires | pass |
| E2, E3 | 07 E2 (WHO 2025), E3 (ASA) | all signs kept; gone=yes still emergency | pass |
| E4 | 07 E4 (MoHFW 2016 §1.6.6), 09 R05 | its signs also fire E1 or E2 at any BP, so lower-BP emergencies are not missed | pass |
| E5 | 07 E5 (WHO 2025); high = ≥140 or ≥90 (09 C16) | same signs; below 140/90 the tick goes to S1 | pass |
| E6 | 07 E6 (AHA 2025) | >180 or >120 as printed; it cannot narrow E1 or E2 | pass |
| E7 | 07 E7 (ICMR/DHR 2022) | any vomiting fires, wider than "recurrent" | pass |
| E8 | 07 E8 (CDC 2024); single ≥300 to U5 per 09 R06 and gate3 R06 | matches the 07 E8 limits note | pass |
| E8a | 07 E8a (CDC 2024) | all nine signs; no diagnosis or reading needed | pass |
| E9, E10 | 07 E9 (NIDDK), E10 (CDC), 09 R08 | same | pass |
| U1, U2 | 07 U1, U2; 09 R01-R04; gate3 R01-R03 | >180/>110 and equality; highest reading used | pass |
| U5 (a)-(d) | 07 U5 (CDC 2024), 09 R06, R07 | wider: covers dm notsure and any S02 tick with dm yes | pass |
| U6a, U6 | 07 U6a (NIDDK), U6 (CDC) | same | pass |
| U7 | 07 U7 (ICMR/DHR 2022) | fires at ≥200 or glucose unknown; known <200 goes to S1 | pass |
| X1, X2 | 07 X1, X2 (no outside source), gate3 C19/R14 | kept on, pending doctor | pass |
| H1-H5 | 07 H1-H5, 09 R09-R13 | unknown date counts as recent (09 R10) | pass |
| S1 list | 07 S1 (no outside source), 10-questions.csv P06 | kept on; unknown never read as no | pass |
| S1 glucose ≥250, dm no | unsourced red flag; gate3 ruling | stop and refer, marked pending doctor | pass |
| CBAC Form B | 03-tools.md B p. 57; 10-questions.csv T01-T04, M03; gate3 C07 | age, tobacco, alcohol, waist (both ends 1), activity lt150 = 1, family 2; "above 4" | pass |
| IDRS 2005 | 03-tools.md D Table 1 and 2; 10-questions.csv T05-T07; 09 C09, C10 | 0/20/30, 0/10/20, 0/20/30, 0/10/20; ≥60; waist gap not rounded | pass |
| DM-S | 09 C04, C05, C17; gate3 picks | ≥23, 90/80 cm, ≥130 or ≥80 or on treatment | pass |
| DM-F, DM-A | 09 C13, C14, C15; gate3 picks | number shown, no label | pass |
| BP-0/1/2 | 09 C16; gate3 C16 | never a label from one reading | pass |
| Flags | 09 C03, C10, C19; 03-tools.md D; 10-questions.csv S05 | notes only | pass |
| Plan lines | 05 D1-D5, B1-B4, P1-P12 | each line maps to one row | pass |
| Plan numbers | salt <5 g (05 H2, gate3 C20); 150 min, bouts ≥10 min (05 H5, gate3 C21, C22) | no other number in a plan | pass |

## Author's interpretations (check 5)

| reading | source support | risky case let through? |
|---|---|---|
| "Stop and refer" as a sixth result | Yes. 07 S1 has its own disposition, STOP AND REFER, and says "Stop screening and planning". It is stricter than a hold. | No |
| C17 "≥130/80" read as ≥130 or ≥80 | Partly. 09 C17 quotes ICMR 2018 "≥130/80 mmHg or on treatment" and does not say and or or. 09 C16 sources write BP limits as "and/or". The or reading prompts more sugar tests. | No. The risky reading would be "both". |
| E8a "multiple signs" = two or more | Yes. CDC says "multiple signs and symptoms", and two is the lowest count that is multiple. A single S02 sign still goes to E7, E8, U5, U7 or S1. No single sign reaches a plan. | No |
| IDRS shown as total and ≥60 only | Yes. 03-tools.md D gives only the ≥60 cut point (sensitivity 72.5%, specificity 60.1%). The low, moderate and high labels belong to the 2023 variant (03-tools.md F), which was not picked (gate3 C09). | No |

## Gaps

None. No safety gap, no wrong or unsourced number or medical rule, and no patient mismatch.

## Notes (pass with a note; recheck before any real patient)

1. A random glucose is never shown or used unless it is <70, ≥200 with symptoms, or ≥250. Someone with dm no, no symptoms and a random glucose of 200-249 gets a plan. DM-S does not use that number. No source makes it a red flag, so this is not a gap. Suggest showing the number to the clinician with no label, pending doctor.
2. LH (see a doctor before exercise, 05 P4) fires only for a diagnosed condition. TP25 has BP-1 (raised on both readings) and still gets L0. 05 P4 names high blood pressure. Suggest LH when BP-1 fires, pending doctor.
3. The P6e egg line comes from 05 P6. The source figure is for "normally nourished sedentary men", and the plan line applies it to everyone. The wording adds no fact or number.
4. `sevhead` with a BP below 140/90 goes to S1, not E2. E2 fires only on `headache2` (no known cause). Both routes refer. The doctor should confirm that the two ticks can be told apart.
5. X1 runs before S1 and the bands. A pregnant person with BP 140-179/90-109 and no symptoms gets only the pregnancy referral, with no BP note. 07 E4 warns that adult limits must never clear pregnant women. X1 does refer, so this is not a gap. Suggest the X1 output shows the BP readings.
6. Conflicting S08 answers, for example dm no with insulin yes, are not sent to S1 by name. H2 still holds the plan, but IDRS is scored as undiagnosed. Suggest S1 for conflicting S08 answers, under 07 S1 "conflicting ... medicines".
7. A stroke with `cleared=yes` from a heart doctor goes to a plan with LH. 09 R11 asks for clinician clearance until the doctor rules. A heart doctor may not be the right person to clear a stroke. Doctor to confirm.
8. P06 `chest` (chest discomfort when active) goes to S1, not E1. The 07 S1 action says to call emergency services if an emergency is plausible. Doctor to confirm.
9. 11-rules.md section E says the expected values were worked by hand and not run by code. This check ran them by code: 30 of 30 match.

Not checked: 04-cutoffs.csv was not opened. No web pages or PDFs were re-opened, and no browser was used, as the brief asked. The source quotes were taken from the 03, 05, 07, 09 and 10 files as written.
