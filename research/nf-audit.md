verdict: pass

# NOT FOUND and never-opened audit

Checked 2027-01-01, 15:20 to about 16:05 IST. Inputs: every 00 to 09 .md and .csv in research/, and every 0x-check-*.md. Superseded `-v1` files repeat the current files and are not listed twice.

Tools:
- Browser: the first two starts failed ("click Allow in the browser's remote debugging prompt"). The owner clicked Allow. After that the real browser opened stroke.org, heart.org (2 pages) and hopkinsmedicine.org, one tab at a time, each closed after. Free memory before each tab: 3.09, 2.95, 2.82 GB.
- py-urllib: Python urllib read into memory, nothing saved to disk. Used for pages that opened fine without a browser (WHO, NIDDK, NatLawReview) and for PDFs (read with pypdf in memory).
- No screenshots, PDFs or temp files saved.

Demo rule: fail only for a wrong number or rule, or a safety gap. None found.

## Table A: rows opened in this audit

| id | file | fact | reason | tool used | now found | exact line or NOT FOUND | URL |
|---|---|---|---|---|---|---|---|
| E3 | 07-red-flags.csv, 07-check-2b.md | Call 911 even if stroke signs go away | NOT FOUND (quote), archive only | browser | yes | "Check the time so you'll know when the first symptoms appeared.Call 911 even if the symptoms go away." | https://www.stroke.org/en/about-stroke/stroke-symptoms |
| E3 year | 07-red-flags.csv | stroke.org page date | NOT FOUND | browser | no | NOT FOUND. No "Last Reviewed" on page; footer only "©2026 American Heart Association, Inc." | https://www.stroke.org/en/about-stroke/stroke-symptoms |
| E6 | 07-red-flags.csv, 07-check-2b.md | BP >180/120 with symptoms: call 911 | archive only, year NOT FOUND | browser | yes | "Call 911 if your blood pressure is higher than 180/120 and you are experiencing symptoms that may include:Chest painShortness of breathBack painNumbnessWeaknessChange in visionDifficulty speaking" | https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/when-to-call-911-for-high-blood-pressure |
| U4 | 07-red-flags.csv, 07-check-2b.md | >180/120, wait 1 min, recheck, contact soon | archive only, year NOT FOUND | browser | yes | "Wait at least 1 minuteTake your blood pressure again If the second reading is just as high, check for these symptoms" ... "you likely have severe hypertension. This usually does not need hospitalization, but you should contact your healthcare professional as soon as possible." Also "If you are not pregnant, severe hypertension is when blood pressure is higher than 180/120 without symptoms of organ damage." | same as E6 |
| E6, U4 year | 07-red-flags.csv | AHA year 2025 | NOT FOUND | browser | yes | "Last Reviewed: Aug 14, 2025" | same as E6 |
| H5 | 07-red-flags.csv, 07-check-2b.md | Cardiac rehab definition | archive only, year NOT FOUND | browser | yes | "Cardiac rehab is a medically supervised program designed to improve your cardiovascular health if you have experienced a heart attack, heart failure, angioplasty or heart surgery." and "Last Reviewed: Apr 24, 2024" | https://www.heart.org/en/health-topics/cardiac-rehab/what-is-cardiac-rehabilitation |
| P12 | 05-dos-donts.csv | Johns Hopkins diabetes article text and year | NOT FOUND | browser | partly | Year found: page data "datePublished": "2025-09-22". Exercise line: "Aim for 30 minutes of aerobic exercise—such as walking, riding an exercise bike, or swimming—at least five days a week". A line on getting clearance before exercise: NOT FOUND. Mayo stays the source for P12. | https://www.hopkinsmedicine.org/health/conditions-and-diseases/diabetes/managing-diabetes-six-healthy-steps-with-the-most-benefit |
| E1, E2 year | 07-red-flags.csv, 07-check-2.md | WHO CVD fact sheet year 2025 | NOT FOUND | py-urllib | yes | Page date "31 July 2025"; page data "datePublished":"2025-07-31" | https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds) |
| E5 year | 07-red-flags.csv, 07-check-2.md | WHO hypertension fact sheet year 2025 | NOT FOUND | py-urllib | yes | Page date "25 September 2025"; page data "datePublished":"2025-09-25" | https://www.who.int/news-room/fact-sheets/detail/hypertension |
| E9, U6a, H2, H3 year | 07-red-flags.csv, 07-check-2.md | NIDDK low blood glucose year 2021 | NOT FOUND | py-urllib | yes | "Last Reviewed July 2021" | https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/low-blood-glucose-hypoglycemia |
| H1 year | 07-red-flags.csv, 07-check-2.md | NIDDK kidney eating page year 2025 | NOT FOUND | py-urllib | yes | "Last Reviewed January 2025" | https://www.niddk.nih.gov/health-information/kidney-disease/chronic-kidney-disease-ckd/eating-nutrition |
| C28 | 09-conflicts.csv | NatLawReview article year | NOT FOUND | py-urllib | yes | Page data "datePublished": "Mon, 2026-08-03". Line: "July 21, 2026, the Central Drugs Standard Control Organisation ( "CDSCO" ), Medical Devices Division, issued a circular releasing the" | https://natlawreview.com/article/code-compliance-decoding-indias-medical-device-software-guidance |
| K | 03-tools.md | WHO copyright policy year | NOT FOUND | py-urllib | no | NOT FOUND. Only footer "2026 WHO". Line still there: "Permission is required for commercial uses and licensing of WHO materials" | https://www.who.int/about/policies/publishing/copyright |
| H | 03-tools.md, 01-conditions.csv, 02-risk-cvd.csv rows 3-7, 09-conflicts.csv C23 | WHO South Asia chart year | NOT FOUND | py-urllib (pypdf) | no | NOT FOUND. No year in the 2 pages of text. File data only: created 2019-09-19 (not a publish date). | https://cdn.who.int/media/docs/default-source/cardiovascular-diseases/south-asia.pdf |
| MPW | 02-risk-cvd.csv rows 15-25, 02-check-cvd-2.md | NHM MPW module year | NOT FOUND | py-urllib (pypdf) | no | NOT FOUND. No date or edition in pages 1-10. Only "2010-2014" on p. 12 (a data period). File data: created 2017-05-31 (not a publish date). | https://nhm.hp.gov.in/storage/app/media/uploaded-files/training-module-for-multi-purpose-workersmpw-on-prevention-screening-control-of-ncds-english.pdf |
| CBAC rights | 03-tools.md line 23 | Permission to reuse CBAC forms | NOT FOUND | py-urllib (pypdf) | no | NOT FOUND. No copyright, permission or reuse line in all 48 pages (form A) or 68 pages (form B). | https://nhm.gov.in/images/pdf/NHM/NHM-Guidelines/Operational_Guidelines_NCDs.pdf and https://cdnbbsr.s3waas.gov.in/s3feecee9f1643651799ede2740927317a/uploads/2025/04/202504201637080627.pdf |

## Table B: listed, already done by an earlier check

| id | file | fact | reason | tool used | now found | exact line or NOT FOUND | URL |
|---|---|---|---|---|---|---|---|
| E4, E7, U1, U2, U3, U7, H4 | 07-check-2.md | Step 7 rows check 2 could not open (PDF) | never opened (check 2) | not reopened | yes (07-check-2b.md) | Lines are in 07-check-2b.md, read from the live PDFs | as in 07-red-flags.csv |
| R18, R01-R07, R09, R10 | 09-conflicts.csv, 09-check-1.md | conflicts resting on the 11 unopened Step 7 rows | never opened | not reopened | yes | Covered by 07-check-2b.md and Table A (E3, E6, U4, H5) | as in 07-red-flags.csv |
| 09-check-1 | 09-check-1.md line 104 | "Not checked: source links were not re-opened" | Not checked | not reopened | yes | Each link was opened by its own step checker (01 to 07) | n/a |
| CVD MPW link | 02-check-cvd-1.md | MoHFW MPW module HTTP 404 | fetch failed | not reopened | yes | Replaced by NHM HP copy, opened in 02-check-cvd-2.md (p. 66) | see MPW row above |
| PMC and PubMed links | 03-check-2.md, 04-check-1.md | links that showed a robot check | fetch failed | not reopened | yes | Read through Europe PMC or PMC open archive copies of the same papers | as in those files |

## Table C: NOT FOUND that is not a missing line on a page

These say a kind of source was not found, or a number is absent from a page a checker already read. No page can be opened to fix them, so they were not reopened. All stay NOT FOUND.

| id | file | fact | reason | tool used | now found |
|---|---|---|---|---|---|
| runbook, brief, scope, S1, X1, X2 | 00-brief.md, 07-red-flags.csv, 08-legal.md | publisher and year of project files | NOT FOUND (own files, no publisher) | none | n/a |
| X2 | 07-red-flags.csv | numeric adult age in brief | NOT FOUND | none | no (S1 handles it) |
| BP age, air pollution | 02-risk-bp.csv rows 4, 12 | Indian source for this factor | NOT FOUND (no source) | none | no |
| C (Kar) coding | 03-tools.md, 09-conflicts.csv C08 | actual waist coding used | NOT FOUND (paper differs inside itself) | none | no |
| D, E, F, G | 03-tools.md | IDRS validation, age extremes, script, licence | NOT FOUND (no source) | none | no |
| J, C23 | 03-tools.md, 09-conflicts.csv | Indian 10-year chart validation | NOT FOUND (no source) | none | no |
| BP device, waist study, 2025 staging | 03-tools.md | age bounds, reuse rights | NOT FOUND (not in abstract) | none | no |
| HbA1c, FBS | 04-cutoffs.csv rows 18, 20 | WHO HbA1c endorsement, specimen | NOT FOUND (not in passage) | none | no |
| 06 gaps | 06-region.md | Assam sodium, counts, ages, Tripura change, portions | NOT FOUND (not in tables) | none | no |
| CDSCO ruling, 2011 expiry, health category, operator details | 08-legal.md | legal gaps | NOT FOUND (no source) | none | no |
| C03, C04, C11, C17, C20, C21, C24, C26 | 09-conflicts.csv | no other source in inputs | NOT FOUND (no source) | none | no |
| E8, R06 | 07-red-flags.csv | Indian 300 mg/dL trigger, how long | NOT FOUND (no source) | none | no |
| H3, H4, H5, R08, R09, R10, R12, R13, R15 | 07-red-flags.csv, 09-conflicts.csv | Indian rule, time window, named HHS row | NOT FOUND (no source) | none | no |

## What changed

1. E3: the exact quote "Call 911 even if the symptoms go away." is on the live stroke.org page. The row's excerpt and link are right as they are. 07-check-2b.md's suggested swap is not needed.
2. E6 and U4: the live page matches every excerpt. The CSV link redirects to the new "when-to-call-911-for-high-blood-pressure" URL. Year 2025 is confirmed ("Last Reviewed: Aug 14, 2025").
3. H5: live page matches. Year 2024 confirmed ("Last Reviewed: Apr 24, 2024").
4. Years now confirmed: WHO CVD 2025, WHO hypertension 2025, NIDDK hypoglycemia 2021, NIDDK kidney 2025, NatLawReview 2026 (3 Aug 2026).
5. P12: Johns Hopkins year is 2025, but it has no "get clearance first" line. Keeping Mayo as the source is right.
6. Still NOT FOUND: WHO chart year, MPW module year, WHO copyright year, stroke.org page year, CBAC reuse permission.
7. No number or rule was wrong. No safety gap found.

Not checked: Table C items were not re-searched. No file other than this one was edited.
