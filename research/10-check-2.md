verdict: pass

# Step 10 check 2 · fresh independent recheck of 10-questions.csv

Checker: fresh session, wrote none of Steps 0-10. Date: 2027-01-01. Demo scope: type 2 diabetes risk and high blood pressure only. Demo rule applied: fail only for a safety gap, or a number or medical rule that is wrong or has no source.

Originals read in memory this session (nothing saved):

- CBAC: NCDC/MoHFW medical officer module 2017, Annexure I Part A, PDF p. 57 (printed p. 39), [PDF](https://cdnbbsr.s3waas.gov.in/s3feecee9f1643651799ede2740927317a/uploads/2025/04/202504201637080627.pdf#page=57). Text extracted with pypdf from the live file.
- IDRS: Mohan et al., JAPI 2005;53:759-763, p. 760 numbered questions 1-4 and Table 1, [archive PDF](https://web.archive.org/web/20120531150753/http://www.japi.org/september2005/O-759.pdf). Text extracted with pypdf from the archived file.

## Row table

| qid | wording ok | source ok | note |
|---|---|---|---|
| S01 | yes | yes | Covers every E1, E2, E3 trigger and the E4, E5, E6 symptom lists, plus "start and then go away" for E3. See N1, N2, N3. |
| S02 | yes | yes | Covers every E7, E8, E8a, U7 sign listed in 07, plus ketones, and the sick-now field for U5. See N3. |
| S03 | yes | yes | Covers every U6a symptom and every E9 trigger (cannot self-treat, fainted, seizure, glucagon). See N3. |
| S04 | yes | yes | Matches CBAC item 1 word for word, space before the bracket included. Bands 30-39 0, 40-49 1, ≥ 50 2 match. IDRS Q1 "What is your age?" matches p. 760. |
| S05 | n/a (not a tool item) | yes | Needed for waist bands, HDL band, S06 routing, P1. |
| S06 | n/a | yes | X1. Asked unless Male, so Other and prefer-not-to-say are asked. |
| S07 | n/a | yes | H1 "Kidney disease". See N4. |
| S08 | n/a | yes | H2, H3, U5, E8 status, IDRS exclusion of known diabetes (p. 760: "143 subjects with known diabetes ... were excluded"). |
| S09 | n/a | yes | H4 "current or past ... at any weight" kept. |
| S10 | n/a | yes | H5 events and clearance; unclear date counts as recent (R10). |
| M01 | n/a | yes | U1-U4 numbers (>180 / >110, equality referral, AHA 180/120 comparison) match 07 and 09 R01-R05. C16 ≥140 or ≥90 on repeat matches Gate 3. |
| M02 | n/a | yes | BMI ≥23 and ≥27.5 match 02-risk-diabetes.csv rows 4-5 excerpts. No obesity label (C01). |
| M03 | yes | yes | Matches CBAC item 4 "Measurement of waist (in cm)" and its three bands. IDRS waist bands 10 / 20 match Table 1. |
| M04 | n/a | yes | 300, 250, 200, 70, 55 mg/dL match E8, U5, U7, U6, E10. TG >250 and HDL <40 / <50 match 02-risk-diabetes.csv rows 16-17. See N5. |
| T01 | yes | yes | Matches CBAC item 2, punctuation "Gutka; or khaini ?" included. See N6. |
| T02 | yes | yes | Matches CBAC item 3 and its points. |
| T03 | yes | yes | Matches CBAC item 5 and Form B points (less than 150 gives 1, at least 150 gives 0). Form B is the Gate 3 pick (C07). |
| T04 | yes | yes | Matches CBAC item 6 with the printed "and"; No 0, Yes 2. |
| T05 | yes | yes | Matches IDRS Q2 in full. Either parent 10, both 20 match Table 1. |
| T06 | yes | yes | Matches IDRS Q3. Combined activity points 0 / 20 / 30 match Table 1. |
| T07 | yes | yes | Matches IDRS Q4 "How physically demanding is your work [occupation]?". The paper prints no answer options; strenuous / sedentary come from Table 1, as the row says. |
| P01 | n/a | yes | ICMR 2018 factors (hypertension, dyslipidaemia, gestational diabetes, baby >3.5 kg, PCOS, acanthosis nigricans) and BP factors are present in 02 files. |
| P02 | n/a | yes | C17 treatment, BP-raising medicines, P9. |
| P03 | n/a | yes | 02-risk-bp diet rows, B1, B2, D1, D2. No salt number used (C20 pending). |
| P04 | n/a | yes | P6, P7. |
| P05 | n/a | yes | P2, P10, B3, B4, D5; C21, C22. |
| P06 | n/a | yes | P4, P5, P12; chest discomfort routes back to S01 and S1. |
| P07 | n/a | yes | P8, P9, P11. |

Coverage checks:

- Every 07-red-flags.csv row has a catching question: E1-E3 S01; E4-E6 S01 + M01; E7, E8, E8a S02 (+ M04, S08); E9 S03; E10 M04; U1-U4 M01; U5 S08 + M04 or S08 + S02 sick now; U6a S03; U6 M04; U7 S02 + M04; X1 S06; X2 S04; H1 S07; H2, H3 S08; H4 S09; H5 S10; S1 every Not sure, M04 unclear units or conflicting values, P02 unclear medicines. Scope is a policy row and needs no question.
- No trigger is narrowed. R05 (no minimum BP for emergency symptoms) is kept: E1-E3 stand alone at any BP.
- Diabetes rules get all inputs: IDRS 2005 (S04, T05, T06, T07, M03 + S05, S08 exclusion), CBAC Form B (S04, T01, T02, M03 + S05, T03, T04), ICMR screening factors (M02, M03, M01, M04, P01, P02, S10, T04, T05).
- BP rules get all inputs: M01, S01, S04 and the risk factors in COV-BP.
- All 11 personalisation inputs named in runbook Step 5 are asked: age S04, sex S05, weight M02, waist M03, conditions P01, medicines S08 + P02, veg or non-veg P04, local foods P04, current activity T03 + P05, joint or heart limits P06 + S10, work and sleep P07.
- Every question serves a condition or changes the plan.

## Gaps

None. No safety gap, and no wrong or unsourced number or medical rule.

## G1-G3 from 10-check-1.md closed

Read only after the table above was written.

| gap | closed | evidence in 10-questions.csv |
|---|---|---|
| G1 U5 illness in diabetes | yes | S02 has a separate field "Are you sick now, for example fever, infection, flu or diarrhoea?" (Yes / No / Not sure). S02 and COV-RF route Yes or Not sure with S08 diabetes Yes or Not sure to U5, no reading needed. |
| G2 E5 severe headache | yes | S01 has a separate "Severe headache." tick beside the E2 line "Very bad headache with no known cause". S01 reuse column: "the separate Severe headache tick plus M01 gives E5". |
| G3 nausea and vomiting | yes | S02 now lists "Feeling sick or vomiting." (E7, E8a) and "Cannot keep food or drink down." (E8) as two items. |

Check-1 side notes also done: T07 marks its answer choices as "from Table 1, not printed as answer options"; P05 names 05-dos-donts.csv beside its H ids.

## Notes

None of these fails the demo. Carry them into Step 11 or a later edit.

- N1. S01 says weakness or numbness "mostly on one side". 07 E2 says "especially on one side". Both describe, neither requires one side, so I read it as no narrowing. Safer wording: "often on one side" or "especially on one side".
- N2. S01 says "Loss of balance". The WHO excerpt in E2 says "loss of balance or coordination". The E2 trigger column says only "balance", so this matches the trigger. Adding "or coordination" would match the source line too.
- N3. Time windows: S01 "in the last few hours", S02 "in the last day or two", S03 "Right now". The 07 triggers say "new" or give no window. Step 11 rules should treat symptoms the person reports from earlier the same day as positive, and the doctor should confirm the windows.
- N4. S07 asks only about kidney disease a doctor has told them about. H1 says "Kidney disease". Self-report is the only route a question set has, so this is a note.
- N5. E8 needs a glucose that "stays at" 300 mg/dL or above. M04 takes one number with a date. How long "stays" means is NOT FOUND and is with the doctor (R06). Step 11 should route a single ≥300 to U5 at minimum, as E8 says.
- N6. T01 splits the printed CBAC row "Used to consume in the past / Sometimes now" into two choices. Both still score 1, so the score is unchanged.
- N7. S1 lists "missing safety answers". The CSV routes every Not sure to S1 but does not say a blank answer does too. Step 11 should state that a skipped S01-S10, M01 or M04 answer goes to S1.
- N8. S06 is skipped when S05 is Male (check-1 note, still open). Low risk for the demo.
- N9. 03-tools.md and 09-conflicts.csv C06 and C09 still cite the ResearchGate IDRS link. 10-questions.csv uses the archive URL, which I opened. Fix those two files outside Step 10.
- N10. CBAC prioritises "A score above 4" (p. 57). 10-questions.csv does not restate it; Step 11 should take it from p. 57.
- Not checked: I did not reopen the ICMR 2018 and 2022 PDFs, the CDC, NIDDK, WHO, AHA or NICE pages. Their numbers and lines were checked only against 02-risk-diabetes.csv, 07-red-flags.csv and 09-conflicts.csv. No browser was used.
