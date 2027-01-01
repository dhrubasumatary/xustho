verdict: fail

# Step 10 check 1 · 10-questions.csv

Checker: independent, wrote none of this work. Date 2027-01-01. Demo scope: type 2 diabetes risk and high blood pressure. Demo rule: fail only for a safety gap, or a number or medical rule that is wrong or has no source.

The fail comes from safety gaps G1 to G3 below. All of them are wording problems in S02 and S01 that can each be fixed with one change. Every validated tool item matches its original word for word, and no number checked was wrong or unsourced.

## Sources opened

- CBAC: NCDC/MoHFW module 2017, PDF read in memory with Python and pypdf, page index 56 (printed "Annexure I | 39", PDF p. 57 of 68). https://cdnbbsr.s3waas.gov.in/s3feecee9f1643651799ede2740927317a/uploads/2025/04/202504201637080627.pdf#page=57
- IDRS: Mohan V, Deepa R, Deepa M, Somannavar S, Datta M. JAPI 2005;53:759-763. I read the original journal PDF (5 pages) in memory from the Internet Archive copy of japi.org: https://web.archive.org/web/20120531150753/http://www.japi.org/september2005/O-759.pdf (live URL http://www.japi.org/september2005/O-759.pdf now returns HTML, not the PDF). p. 760 is where Methods lists the questions and where Table 1 sits.
- Local: 07-red-flags.csv, 09-conflicts.csv, 05-dos-donts.csv, 02-risk-diabetes.csv, 03-tools.md, 03-tools-v1.md, gate3-decisions.md, runbook.md.

## Row table

| qid | wording ok | source ok | note |
|---|---|---|---|
| S01 | yes, with gap | yes | E1, E2, E3 (went away), E4, E6 covered. **G2:** the E5 trigger is "severe headaches" with high BP, but S01 only offers "Very bad headache with no known cause" (the E2 stroke wording). A severe headache the person puts down to BP or stress would not be ticked. |
| S02 | yes, with gaps | yes | E8a signs, fruity breath, fast breathing, confusion, stomach pain and ketones covered. **G1:** U5 "Diabetes with ... illness" has no question. S02 lists DKA signs only, not being sick (fever, infection, flu, diarrhoea). **G3:** "Feeling sick or vomiting, and cannot keep food or drink down" is one item. This narrows E7 "Recurrent vomiting" and the E8a signs "Nausea and vomiting", since someone who feels sick but keeps fluids down may not tick it. |
| S03 | yes | yes | U6a symptoms match NIDDK Table 1. E9 cannot self-treat, fainted or seizure, glucagon given all covered. It is asked of everyone. |
| S04 | yes, word for word | yes | CBAC p. 57: "What is your age? (in complete years )", with bands 30-39 0, 40-49 1, ≥ 50 2. The IDRS Q1 wording is now found: "What is your age?" (JAPI p. 760). IDRS age bands <35 0, 35-49 20, ≥50 30 match Table 1. X2 age 18 matches the C19/R14 pick. |
| S05 | yes | yes | Needed for waist bands, HDL and pregnancy routing. |
| S06 | yes | yes | X1 covered. Note: S06 is skipped when S05 = Male. A person who answers Male but could be pregnant is not asked. Low risk for the demo, so this is a note only. |
| S07 | yes | yes | H1 covered. |
| S08 | yes | yes | H2, H3, U5, E8 and the IDRS skip are covered. JAPI p. 760 agrees: "143 subjects with known diabetes ... were excluded". |
| S09 | yes | yes | H4 covered ("at any weight" matches NICE). |
| S10 | yes | yes | H5 event list matches AHA. An unclear date counts as recent (R10). |
| M01 | yes | yes | U1-U4, E4-E6, C16, C17 and R01-R05 numbers match gate3-decisions.md and 07-red-flags.csv. |
| M02 | yes | yes | C04 ≥23 and ICMR 2022 ≥27.5 / ≥23 with factors match 09 and 02. |
| M03 | yes, word for word | yes | CBAC p. 57: "Measurement of waist (in cm)". Female <80 / 80-90 / >90 and male <90 / 90-100 / >100 give 0 / 1 / 2, which matches. IDRS Table 1 gives 0 / 10 / 20, which matches. |
| M04 | yes | yes | E8 300, E10 55, U5 250, U6 70, U7 200, TG >250 and HDL <40 / <50 all match 07 and 02. |
| T01 | yes, word for word | yes | "Do you smoke or consume smokeless products such as Gutka; or khaini ?" with rows Never 0 / Used to consume in the past / Sometimes now 1 / Daily 2. Matches p. 57. |
| T02 | yes, word for word | yes | "Do you consume Alcohol daily?" No 0 / Yes 1. Matches. |
| T03 | yes, word for word | yes | "Do you undertake any physical activities for minimum of 150 minutes in a week?" Less than 150 gives 1, at least 150 gives 0. This is the p. 57 form, which 09-conflicts.csv C07 calls Form B, the owner's pick. Matches. |
| T04 | yes, word for word | yes | "Do you have a family history (any one of your parents or siblings) of high blood pressure, diabetes and heart disease?" No 0 / Yes 2. Matches. |
| T05 | yes, word for word | yes | JAPI p. 760 Q2: "Do you have a family history of diabetes? If yes, does your father or mother or both have diabetes?" Table 1 gives no family history 0, either parent 10, both parents 20. Matches. |
| T06 | yes, word for word | yes | JAPI p. 760 Q3: "Do you exercise regularly?" Table 1 gives Exercise [regular] + strenuous work 0, Exercise [regular] or strenuous work 20, No exercise and sedentary work 30. Matches. |
| T07 | NOT FOUND in the file, now FOUND | yes | See the IDRS Q4 finding. The HOLD was correct while the wording was missing. It can now be filled in. |
| P01 | yes | yes | ICMR 2018 factors (baby >3.5 kg, GDM, PCOS, AN, dyslipidaemia) match 02-risk-diabetes.csv. |
| P02 | yes | yes | P9 and C17 treatment are covered. |
| P03 | yes | yes | B1, B2, D1, D2 are covered. The salt limit waits for C20. |
| P04 | yes | yes | P6, P7 covered. |
| P05 | yes | yes | P2, P10, B3, B4, D5, C21, C22 covered. Note: "05-dos-donts.csv ... H3-H7" refers to 05's own salt HOLD rows, which share ids with 07's H1-H5. Name the file beside each H id to avoid mix-ups. |
| P06 | yes | yes | P4, P5, P12 covered. Chest discomfort routes back to S01. |
| P07 | yes | yes | P8, P9, P11 covered. |
| COV rows | yes | yes | COV-RF lists U5 as "S08, S02, M04". That is true only for the glucose limb, and the illness limb is G1. COV-COUNT of 28 is above the 20-25 aim but allowed, because validated items cannot be cut. |

## Gaps

- **G1 · SAFETY GAP · U5 illness in diabetes.** 07-red-flags.csv U5 fires on "Diabetes with blood glucose ≥250 mg/dL or illness" (CDC: "If you have diabetes and you're sick"). No question asks whether the person is sick now. S02 lists DKA signs only. A person with known diabetes, a fever or infection and no reading is not caught. Fix: add one line to S02, for example "Are you sick now, for example fever, infection, flu or diarrhoea?" (Yes / No / Not sure). Route it to U5 when S08 says diabetes is Yes or Not sure.
- **G2 · SAFETY GAP · E5 severe headache with high BP.** S01 only offers "Very bad headache with no known cause". Fix: add a separate tick "Severe headache" to S01, keep the E2 line as it is, and combine the new tick with M01 for E5.
- **G3 · SAFETY GAP · nausea and vomiting for E7 and E8a.** The single S02 item joins feeling sick or vomiting with "and cannot keep food or drink down". Fix: split it into "Feeling sick or vomiting" (E7, E8a) and "Cannot keep food or drink down" (E8).

Every other 07-red-flags.csv row has a question that catches it: E1-E4, E6-E10, U1-U4, U6, U6a, U7, X1, X2, H1-H5 and S1. These cover the emergency signs, ketoacidosis signs, suspected low sugar, pregnancy, age, kidney disease, insulin and other sugar medicine, eating disorder and recent heart event.

## IDRS Q4 finding

**FOUND.** The exact line is from Mohan et al., JAPI 2005;53, p. 760, Methods, in the list "The four questions are:". Question 4 reads:

> 4. How physically demanding is your work [occupation]?

The same page defines the coding this way: "Individuals were coded as 0 if they did leisure time exercise and in addition had physically demanding work in their occupation; individuals who either did exercise or performed physically demanding work were graded as 1 and the rest as 2." Table 1 gives the points: "Exercise [regular] + strenuous work [reference] 0 | Exercise [regular] or strenuous work 20 | No exercise and sedentary work 30".

- URL: https://web.archive.org/web/20120531150753/http://www.japi.org/september2005/O-759.pdf (Internet Archive copy of the journal's own PDF, opened 2027-01-01).
- Printed answer labels for Q4: NOT FOUND. The paper gives no answer options for Q4. Only "strenuous work" and "sedentary work" appear, in Table 1 and the Results. T07 can show the question word for word. Its answer choices (strenuous / sedentary) come from Table 1 and should be marked as "from Table 1, not printed as answer options".
- IDRS Q1 is also found on the same page: "1. What is your age?"

## Notes

- Where to fix: update T07 and the S04 note, and replace the IDRS links in 03-tools.md and 09-conflicts.csv C06 and C09 (ResearchGate, 403) with the archive URL above.
- The CBAC page text shows "≥ 50 years" with a space and "A score above 4 indicates that the person may be at risk". The file does not restate the CBAC threshold. Step 11 should take it from p. 57.
- The ICMR 2018 and 2022 numbers in M02, M04 and P01 were checked only against 02-risk-diabetes.csv and 09-conflicts.csv. I did not reopen the ICMR PDFs.
- Skipped: I did not open any browser, and I did not recheck sources for the non-tool P rows beyond the local CSVs. Risk: G1 to G3 are my reading of the trigger wording, and the doctor may decide differently.
