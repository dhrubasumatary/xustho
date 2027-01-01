verdict: pass

# Step 7 check 2 (blind, independent)

Checked 2027-01-01 by a fresh checker. Files read: runbook.md, 00-brief.md, 01-conditions.csv, 07-red-flags.csv. No old check files opened. Tools: web_fetch and one web search only, no browser, no downloads.

**Read this first.** The pass is under the demo rule only. I found no safety gap in coverage, and every number I could open is correct. But 11 of 28 rows could NOT be confirmed: their links would not open with web_fetch (6 PDFs: "unsupported content type"; heart.org and stroke.org: HTTP 403). Those rows are marked NOT FOUND below. They hold every asymptomatic severe blood pressure number (U1 to U4) and the E6 AHA cutoff. This pass should not count as a second checker agreeing on those 11 rows until someone opens those links.

## Rows

| row | link opened | line found | verdict | note |
|---|---|---|---|---|
| Scope | yes (runbook.md) | yes | pass | Both lines are in runbook.md Step 0 and Step 7. |
| E1 | yes | yes | pass | WHO CVD fact sheet. All 6 lines found. Year on page NOT FOUND in fetched text. |
| E2 | yes | yes | pass | WHO CVD fact sheet. All 8 lines found. Year NOT FOUND in fetched text. |
| E3 | no (HTTP 403) | NOT FOUND | not confirmed | stroke.org blocked. E2 still routes to emergency, and WHO gives no "unless resolved" exception. |
| E4 | no (PDF) | NOT FOUND | not confirmed | NHM 2016 PDF. E1, E2 and E5 cover the same symptoms from opened WHO pages. |
| E5 | yes | yes | pass | WHO hypertension fact sheet. "usually 180/120 or higher" and all symptom lines found. The WHO list also names chest pain, difficulty breathing and confusion; E5 omits them, but E1, E2, E4 and E6 carry them. Year NOT FOUND in fetched text. |
| E6 | no (HTTP 403) | NOT FOUND | not confirmed | heart.org blocked. A web search suggests AHA may now use a different URL (when-to-call-911-for-high-blood-pressure); snippet only, not confirmed. |
| E7 | no (PDF) | NOT FOUND | not confirmed | ICMR 2022 PDF. E8 and E8a cover breathing trouble and vomiting from the opened CDC page. |
| E8 | yes | yes | pass | CDC DKA page, dated May 15, 2024. "stays at 300 mg/dL or above", fruity breath, vomiting, trouble breathing, high ketones all found. |
| E8a | yes | yes | pass | Same CDC page. All symptom lines, "first noticeable sign of diabetes" and "multiple signs and symptoms of DKA" found. |
| E9 | yes | yes | pass | NIDDK hypoglycemia page. All 5 lines found. Year 2021 NOT FOUND in fetched text. |
| E10 | yes | yes | pass | CDC low blood sugar page, dated May 14, 2024. "below 55 mg/dL ... severely low" found. Emergency call on value alone is the file's own proposal, labelled so. |
| U1 | no (PDF) | NOT FOUND | not confirmed | NHM 2016 PDF. >180 and/or >110 referral number not confirmed. |
| U2 | no (PDF) | NOT FOUND | not confirmed | Same PDF. Grade 3 and "usually >180 / >120" lines not confirmed. |
| U3 | no (PDF) | NOT FOUND | not confirmed | Same PDF. |
| U4 | no (HTTP 403) | NOT FOUND | not confirmed | heart.org blocked. "Wait at least 1 minute" not confirmed. |
| U5 | yes | yes | pass | CDC DKA page. "250 mg/dL or above ... check your urine for ketones" found. |
| U6a | yes | yes | pass | NIDDK. All Table 1 symptoms and "check your blood glucose level" found. |
| U6 | yes | yes | pass | CDC. "below 70 mg/dL is considered low" and the recheck line found. |
| U7 | no (PDF) | NOT FOUND | not confirmed | ICMR 2022 PDF. ≥200 mg/dl with symptoms not confirmed. |
| X1 | yes (00-brief.md) | yes | pass | Brief line found word for word. |
| X2 | yes (00-brief.md) | yes | pass | Same line. File correctly says a numeric adult age is NOT FOUND and sends uncertain age to S1. |
| H1 | yes | yes | pass | NIDDK CKD nutrition page. Both lines found. Year 2025 NOT FOUND in fetched text. |
| H2 | yes | yes | pass | NIDDK hypoglycemia. Line found. |
| H3 | yes | yes | pass | NIDDK hypoglycemia. Both lines plus sulfonylureas and meglitinides found. |
| H4 | no (PDF) | NOT FOUND | not confirmed | NICE NG246 visual summary PDF. The hold itself is still backed by the runbook, which names eating disorder history as an exclusion. |
| H5 | no (HTTP 403) | NOT FOUND | not confirmed | heart.org blocked. The hold is still backed by the runbook, which names recent heart event as an exclusion. |
| S1 | yes (runbook.md) | yes | pass | "If unsure, the rule is stop and refer." found in Step 7. |

Count: 28 rows. 17 rows confirmed, 11 rows not confirmed (link could not be opened), 0 rows found wrong.

## Gaps

Safety coverage, checked against the runbook Step 7 list:

| need | rows | state |
|---|---|---|
| Chest pain / heart attack signs | E1 | covered, confirmed |
| Stroke signs | E2 (E3 for resolved) | covered, E2 confirmed |
| Very high BP with symptoms | E5 (E4, E6) | covered, E5 confirmed |
| Very high BP, no symptoms | U1 to U4 | covered, NOT confirmed |
| High sugar / ketoacidosis signs | E8, E8a, U5 (E7, U7) | covered, E8, E8a, U5 confirmed |
| Low sugar with a reading | E10, U6 | covered, confirmed |
| Low sugar, severe or no reading | E9, U6a | covered, confirmed |
| Pregnancy | X1 | covered, confirmed (brief) |
| Children | X2 | covered, confirmed (brief) |
| Kidney disease | H1 | covered, confirmed |
| Insulin | H2 | covered, confirmed |
| Other sugar-lowering medicine | H3 | covered, confirmed |
| Eating disorder history | H4 | covered, source NOT confirmed |
| Recent heart event | H5 | covered, source NOT confirmed |
| Unsure means stop and refer | S1 | covered, confirmed |

Safety gaps found: none. No required item is missing a row, and no opened number is wrong.

Verification gaps (not safety gaps, but they block full agreement):

1. U1, U2, U3: the NHM 2016 hypertension PDF would not open with web_fetch. The >180 / >110 referral cutoff and the §2.4 / §4.11.1 lines are NOT FOUND by this check.
2. U4 and E6: heart.org returned HTTP 403. The AHA ">180/120", "Wait at least 1 minute" and hypertensive emergency symptom lines are NOT FOUND by this check. The AHA page may have moved (search snippet only).
3. E7 and U7: the ICMR 2022 endocrinology PDF would not open. The DKA suspicion list and ≥200 mg/dl line are NOT FOUND by this check.
4. E3: stroke.org returned HTTP 403. "Call 911 even if the symptoms go away" NOT FOUND by this check.
5. E4: same NHM PDF as item 1.
6. H4: the NICE NG246 PDF would not open. Lines NOT FOUND by this check.
7. H5: heart.org 403. Lines NOT FOUND by this check.

Why this matters: without U1 to U4, no confirmed row sends a person with very high BP and no symptoms to a doctor. The only confirmed BP level (WHO, about 180/120) applies when symptoms are present.

## Notes

- Fix for the verification gaps: open those 6 links with a tool that reads PDFs and heart.org (one browser tab, or in-memory PDF text). No re-research is needed unless a line is missing.
- Type 2 diabetes: hyperosmolar hyperglycaemic state (very high sugar with confusion and dehydration) is not named. It is routed in practice by E8 (sugar stays at 300 or above), E8a (thirst plus much more urination) and E7 (altered awareness). Naming it would make the doctor review easier.
- E5 drops chest pain, difficulty breathing and confusion from the WHO list it quotes. They are caught by E1, E2, E4 and E6, so this is a note only.
- U6a says check glucose and get urgent help if no reading. It does not say what to do while waiting. That is fine for a referral tool; flag for the doctor.
- Low sugar during sleep and hypoglycaemia unawareness (both on the NIDDK page) are not rows. Insulin and other medicine users are already held by H2 and H3, so no plan goes out to them.
- Known past stroke or long-standing heart disease (not recent) is not its own hold. H5 requires clearance when dates are unclear, and 01-conditions.csv excludes detecting existing heart disease. Doctor to decide.
- Years: CDC pages show May 15, 2024 and May 14, 2024 (match). WHO and NIDDK years in the file were NOT FOUND in the fetched page text; the lines themselves were found.
- Obesity: the file says a BMI or waist emergency cutoff is NOT FOUND. I agree there is none to add.
- All actions are marked draft, not medically reviewed. Doctor review is still needed at Gate 3.
