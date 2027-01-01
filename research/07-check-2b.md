verdict: pass

# Step 7 check 2b: the 11 rows check 2 could not open

Checked 2027-01-01 by a fresh checker who wrote none of this work. Inputs: 07-red-flags.csv and the "Verification gaps" list in 07-check-2.md.

How I read the pages:
- PDFs (NHM 2016, ICMR 2022, NICE NG246): downloaded into memory with Python urllib and read with pypdf. Nothing saved to disk.
- heart.org and stroke.org: still HTTP 403 to web_fetch, Python and curl today. I read the same publisher's pages through Internet Archive (web.archive.org) copies instead. Each archive snapshot date is given below.
- Browser: free memory was 1.84 GB at start (no browser). It later reached 3.19 GB, but the browser tool failed to start (DevTools 403), so no tab was opened.

Demo rule: fail only if a number or medical rule is wrong or truly has no source, or a safety gap appears. None found. 10 of 11 rows are confirmed word for word. E3's exact quote is NOT FOUND, but the same rule is backed by another stroke.org line (see E3).

## Rows

| row | URL opened | line found | exact line seen | note |
|---|---|---|---|---|
| E3 | https://web.archive.org/web/20260101020250/https://www.stroke.org/en/about-stroke/stroke-symptoms and https://web.archive.org/web/20261224002429/https://www.stroke.org/en/about-stroke/types-of-stroke/tia-transient-ischemic-attack | no (exact quote NOT FOUND) | Symptoms page: "Call 911 if these warning signs of stroke are present". TIA page: "Stroke symptoms that disappear in under an hour need emergency assessment to help prevent a full-blown stroke." and "Get help immediately if you think you could be having a TIA." | Live stroke.org still 403. The quoted "Call 911 even if the symptoms go away." is not in either archive copy. A web search snippet of the TIA page shows "get help immediately, even if symptoms go away", but I did not see it on an opened page. The rule (emergency even if symptoms passed) is backed by the TIA line above, same publisher. Fix: swap the excerpt and link to the TIA page line. Not a fail. |
| E4 | https://nhm.gov.in/images/pdf/guidelines/nrhm-guidelines/stg/Hypertension_Background_Document.pdf | yes | p. 12 §1.6.6: "Hypertensive emergencies are potentially life-threatening situations where hypertension (usually severe and > 180 mm systolic and >120 mm diastolic ... resulting in cardiovascular, neurologic, renal and visual dysfunction ... acute coronary syndrome (chest pain), acute left ventricular dysfunction (shortness of breath), and hypertensive encephalopathy (altered sensorium), stroke (focal weakness) ... except in children and pregnant women where hypertensive emergencies can occur with lower elevations of BP." | All 7 excerpts found. Publisher "Ministry of Health & Family Welfare, Government of India", dated "March 2016" on p. 1. Page and section match. |
| E6 | https://web.archive.org/web/2026/https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/when-to-call-911-for-high-blood-pressure | yes | "Call 911 if your blood pressure is higher than 180/120 and you are experiencing symptoms that may include: Chest pain / Shortness of breath / Back pain / Numbness / Weakness / Change in vision / Difficulty speaking" | Page moved. The archive shows the old link gave HTTP 301 on Feb 02, 2026 to the new URL: https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings/when-to-call-911-for-high-blood-pressure. Update the link. Numbers and symptoms match. Year 2025 NOT FOUND in the fetched text. |
| E7 | https://www.icmr.gov.in/icmrobject/uploads/STWs/1733214641_endocrinology.pdf | yes | p. 10, DKA STW: "KEEP A LOW THRESHOLD FOR TIMELY DIAGNOSIS AND MANAGEMENT OF DKA" and "WHEN TO SUSPECT DKA ... Pain abdomen / Recurrent vomiting / Rapid/labored breathing / Altered sensorium" | All 5 excerpts found. Publisher "Department of Health Research, Ministry of Health and Family Welfare, Government of India". Pages dated "July/ 2022". |
| U1 | NHM 2016 PDF (link above) | yes | p. 12 §1.6.5: "Persons with BP of >180 mm Hg systolic and/or greater than 110 mm diastolic if documented by a non-physician staff, should be immediately referred to the primary health centre or community health centre" | Number, unit and rule match. |
| U2 | NHM 2016 PDF | yes | p. 13 §2.4: "Grade 3 Hypertension : systolic 180 or above and/or diastolic 110 or above" and "Hypertensive urgency: Severe asymptomatic hypertension ( usually Systolic > 180 mm , Diastolic >120 mm)" | Both excerpts match. The row's note on the 110 vs 120 diastolic split is correct. |
| U3 | NHM 2016 PDF | yes | p. 25 §4.11.1: "severe hypertension (SBP > 180 mm, DBP> 110 mm) is not associated with any signs of acute or ongoing organ damage ... target organ damage should be excluded before hypertensive urgency is diagnosed." | Both excerpts match. Page and section match. |
| U4 | Same AHA archive URL as E6 | yes | "Severe Hypertension / If your blood pressure is higher than 180/120: / Wait at least 1 minute / Take your blood pressure again / If the second reading is just as high ... you should contact your healthcare professional as soon as possible." | All 5 excerpts match. Page also says "If you are not pregnant, severe hypertension is when blood pressure is higher than 180/120 without symptoms of organ damage", which matches the row's "Nonpregnant adult". Same moved link as E6. |
| U7 | ICMR 2022 PDF (link above) | yes | p. 9, Type 2 DM STW, "IN AN ADULT WITH ILLNESS": "Osmotic symptoms (polyuria, polydipsia, polyphagia, nocturia)" / "Unexplained weight loss"; diagnosis box: "Diabetes symptoms + random plasma glucose ≥ 200 mg/dl" | All 3 excerpts found. p. 8 also says "random glucose ≥ 200 mg% with symptoms". |
| H4 | https://www.nice.org.uk/guidance/ng246/resources/visual-summary-principles-of-care-pdf-13620109789 | yes | Section 3: "Be aware of my weight history ... and previous experiences of related problems (such as eating disorders)." Section 5: "Understand that I might be affected by an eating disorder at any weight" | Both found. Footer: "© NICE 2025 ... Last updated January 2025." Year matches. |
| H5 | https://web.archive.org/web/2025/https://www.heart.org/en/health-topics/cardiac-rehab/what-is-cardiac-rehabilitation | yes | "Cardiac rehab is a medically supervised program designed to improve your cardiovascular health if you have experienced a heart attack, heart failure, angioplasty or heart surgery." | Both excerpts found, read from an archive copy (live page 403). Year 2024 NOT FOUND in the fetched text. |

Count: 11 rows. 10 confirmed word for word. 1 (E3) exact quote NOT FOUND, rule backed by another line from the same publisher. 0 wrong numbers or rules.

## Safety

No safety gap. The asymptomatic severe BP rows U1 to U4 are now confirmed, so a person with very high BP and no symptoms does reach a doctor through sourced rows.

## Notes (fix later, not fails)

1. E6 and U4: change the link to the moved AHA URL given in the E6 row.
2. E3: change the excerpt to "Stroke symptoms that disappear in under an hour need emergency assessment to help prevent a full-blown stroke." and the link to the stroke.org TIA page. Or reopen the live page in a browser to look for the original line.
3. E6, U4 and H5: publisher years (2025, 2025, 2024) are NOT FOUND in the fetched text.
4. heart.org and stroke.org were read through Internet Archive copies, not live pages. Live still returns 403.
