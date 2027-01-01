# Lifestyle Disease System: Research Runbook

Research comes first, about 2 to 4 hours. Agents do the work, a separate checker agent verifies it, and you approve at four gates. The product gets its own plan after research is signed off.

## Start here

Give your agents this whole document, then paste this:

```
You are the orchestrator. Read the whole runbook.
1. Make a to-do list from the status board.
2. Give each step to its own worker agent, with that step and the agent rules.
3. Send every result to a different checker agent in a fresh session.
4. Run steps in parallel only where the board allows it.
5. At each gate, show me what passed, what failed and what I must decide.
   Wait for me to say "approved".
6. After two fails, mark the step BLOCKED and tell me. Never guess.
7. Save everything in /research and keep /research/status.md current.
Do not write any product code.
```

## Status board

- [ ] Step 0. Brief. Then **Gate 1**.
- [ ] Step 1. Condition map. Then **Gate 2**.
- [ ] Step 2. Risk factors (after Gate 2, parallel)
- [ ] Step 3. Screening tools (after Gate 2, parallel)
- [ ] Step 4. Cutoffs (after Gate 2, parallel)
- [ ] Step 5. Diet and activity (after Gate 2, parallel)
- [ ] Step 6. Assam and Northeast layer (parallel, not needed for the demo)
- [ ] Step 7. Red flags and exclusions (after Gate 2, parallel)
- [ ] Step 8. Legal (parallel, full version not needed for the demo)
- [ ] Step 9. Merge and conflicts (after steps 2 to 8; without 6 and 8 for the demo). Then **Gate 3**.
- [ ] Step 10. Question set (after Gate 3)
- [ ] Step 11. Rules and test patients (after step 10). Then **Gate 4**.

## Rules every agent follows

1. Every fact carries a link, the exact supporting line, the publisher and the year.
2. Open the page. A search snippet does not count.
3. If you cannot find it, write NOT FOUND. Never fill a gap from memory.
4. Trust order: Indian government and medical bodies, then WHO, then US sources (Mayo Clinic, Johns Hopkins Medicine, American Diabetes Association, American Heart Association). US sources are strong on lifestyle method; Indian sources win on cutoffs and food. Summarise in your own words and do not copy their text into the product. Use blogs only to find the original.
5. If sources disagree, record both. Do not pick silently.
6. No real patient data anywhere.

## How a step passes

The checker opens every link, confirms the line is there and says what is claimed, then runs the step’s pass test.

- **PASS:** the next step can start.
- **FAIL:** the checker lists the gaps and the worker researches only those again.
- **Second FAIL:** the step is BLOCKED and comes to you. Steps that do not depend on it keep running.

## Step 0. Brief

- **Do:** write one page. The tool helps a doctor or coach. It suggests, they decide, it never diagnoses. Proposed for version 1: adults only, no pregnancy.
- **Hand back:** 00-brief.md
- **Pass:** you agree with every line.
- **Why:** every agent works from the same definition.

## Step 1. Condition map

- **Do:** list the lifestyle diseases. Check at least type 2 diabetes, high blood pressure, heart disease, obesity, high cholesterol, fatty liver, PCOS, thyroid, sleep and stress. Mark each as screened by questions, needing a measurement, or needing a lab test.
- **Hand back:** 01-conditions.csv, with a suggested version 1 list.
- **Pass:** each one is included or excluded with a sourced reason. Some, like thyroid, may not belong.
- **Why:** this decides what everything else covers. At Gate 2, pick the version 1 conditions, ideally with Devottamaxom.

## Step 2. Risk factors

- **Do:** one agent per chosen condition. List its risk factors and whether each is asked or measured.
- **Hand back:** 02-risk-\[condition\].csv
- **Pass:** every factor is sourced, with an Indian source or a clear NOT FOUND.
- **Why:** factors shared between diseases let one question do several jobs.

## Step 3. Screening tools

- **Do:** start with India’s CBAC checklist, the Indian Diabetes Risk Score and the WHO heart risk charts for South Asia (non-lab version). Then look for tools for the other chosen conditions.
- **Hand back:** 03-tools.md with exact questions, scoring, who it was validated on, age range and permission to use.
- **Pass:** wording matches the original and a validation study is linked. A tool not validated in Indians is flagged.
- **Why:** if you reword or drop a question inside a validated tool, its score can no longer be trusted.

## Step 4. Cutoffs

- **Do:** BMI, waist, blood pressure, sugar and cholesterol, Indian against global.
- **Hand back:** 04-cutoffs.csv
- **Pass:** every number has a unit, source and year.
- **Known trap:** Indian sources disagree with each other. The 2009 consensus sets obesity at BMI 25 or more. A [2025 expert consensus](https://www.cmcendovellore.org/pub/2025/revised-definition-of-obesity-in-asian-indians-living-in-india.pdf) sets it above 23, in two stages. Record both and let the doctor pick.

## Step 5. Diet and activity

- **Do:** do’s and don’ts for each chosen condition. Start with the [ICMR-NIN Dietary Guidelines 2024](https://nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf), then Indian specialist guidelines, then Mayo Clinic and Johns Hopkins for exercise and gaps. Also list what should change a plan from person to person: age, sex, weight, waist, conditions, medicines, veg or non-veg, local foods, current activity, joint or heart limits, work and sleep timings.
- **Hand back:** 05-dos-donts.csv
- **Pass:** every line is sourced. Anything adapted from a Western diet is marked as adapted.
- **Why:** this is the only text the product may draft plans from.

## Step 6. Assam and Northeast layer

- **Do:** local foods, salt habits, tobacco, tamul (areca nut), alcohol, and regional disease rates from NFHS and ICMR-INDIAB.
- **Hand back:** 06-region.md
- **Pass:** claims come from data, not assumptions about what people eat. Gaps become questions for the doctor.
- **Why:** geography changes both risk and what advice people can follow.

## Step 7. Red flags and exclusions

- **Do:** find symptoms and readings that stop the flow and say see a doctor now. Check who should not get an automatic plan: pregnancy, children, kidney disease, insulin or other sugar-lowering medicine, eating disorder history, recent heart event.
- **Hand back:** 07-red-flags.csv
- **Pass:** two separate checkers agree. If unsure, the rule is stop and refer.
- **Why:** this is where a wrong answer can hurt someone.

## Step 8. Legal

- **Starting facts:** India’s drug regulator issued [final guidance on medical device software](https://natlawreview.com/article/code-compliance-decoding-indias-medical-device-software-guidance) on 21 July 2026. Predicting or preventing disease counts as a medical purpose, so this tool is likely a medical device. The data protection law has no separate health category, and its main duties start on 13 May 2027. Older 2011 rules apply to health data until then.
- **Do:** read the official documents, estimate the risk class, draft a consent notice and list questions for a lawyer.
- **Hand back:** 08-legal.md
- **Pass:** official government documents are cited, not only law firm summaries.

## Step 9. Merge and conflicts

- **Do:** one table with topic, what India says, what others say, proposed choice and reason.
- **Tie-break:** Indian sources first. Where two Indian sources differ, the doctor decides. The doctor has the last word.
- **Hand back:** 09-conflicts.csv
- **Pass:** every conflict has a decision or a named person to decide it.
- **Gate 3:** you and the doctor review conflicts, cutoffs and red flags. If the doctor is not available before the demo, you approve alone and those items stay marked pending.

## Step 10. Question set

- **Do:** build a grid of questions against conditions. Ask once and reuse the answer across tools. Aim for 20 to 25 questions, but never cut from a validated tool. Add the personalisation inputs from step 5, because screening questions alone cannot personalise a plan.
- **Hand back:** 10-questions.csv
- **Pass:** every question serves a condition or changes the plan, and every condition gets all the inputs it needs.

## Step 11. Rules and test patients

- **Do:** write scoring as plain if-then rules, plan templates, and 20 to 30 made-up patients with expected results, including red flag cases.
- **Hand back:** 11-rules.md and 11-test-patients.csv
- **Pass:** the checker applies the rules to every test patient and gets the expected result. Patients who differ in food or limits get different plans. Once the doctor reviews them, the share of plans approved without edits is the accuracy measure.
- **Gate 4:** you sign off research. Then we write the build plan.

## If time runs out

At hour 4, stop widening. Demo only what passed, for diabetes and blood pressure, with made-up patients, labelled **draft, not medically reviewed**. Doctor review will take longer than these hours, so no real patients yet.

## Later, not in this research

Family members could be linked, so family history carries across. Each adult must consent, and nobody sees another person’s health details without permission. Step 8 should note this so the design can allow for it.

## Starting links

Found by search. Agents must open and verify each one.

- [CBAC checklist, NHM operational guidelines](https://www.nhm.gov.in/images/pdf/NHM/NHM-Guidelines/Operational_Guidelines_NCDs.pdf)
- [Indian Diabetes Risk Score study](https://pmc.ncbi.nlm.nih.gov/articles/PMC12449492/)
- [Mayo Clinic: diabetes diagnosis and treatment](https://www.mayoclinic.org/diseases-conditions/diabetes/diagnosis-treatment/drc-20371451)
- [Mayo Clinic: preventing heart disease](https://www.mayoclinic.org/diseases-conditions/heart-disease/in-depth/heart-disease-prevention/art-20046502)

* [Johns Hopkins Medicine: heart health tips](https://hopkinsmedicine.org/health/wellness-and-prevention/heart-health-tips)
* [Johns Hopkins Medicine: managing diabetes](https://www.hopkinsmedicine.org/health/conditions-and-diseases/diabetes/managing-diabetes-six-healthy-steps-with-the-most-benefit)
