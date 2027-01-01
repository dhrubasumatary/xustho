verdict: pass

# Step 9 check 1 (independent)

Checked 2027-01-01 by a fresh checker who wrote none of Step 9. Demo rule applied: fail only for a safety gap, or a number or medical rule that is wrong or has no source.

Files read: runbook.md, 09-conflicts.csv (49 rows), 09-step7-added.md, 02-risk-diabetes.csv, 02-risk-bp.csv, 02-risk-cvd.csv, 02-risk-obesity.csv, 03-tools.md, 04-cutoffs.csv, 05-dos-donts.csv, 06-region.md, 07-red-flags.csv, 07-check-2.md, 08-legal.md, status.md (grep only). Tools: file reads and one web_fetch. No browser, no sub-agents, no temp files.

Web: one spot fetch of the NHM 2016 hypertension PDF (R01 >180 / >110) failed with "Unsupported content type: application/pdf", the same as 07-check-2.md. No other number looked wrong against its source file, so no other link was opened.

## Rows

| id | matches source | decider ok | note |
|---|---|---|---|
| C01 | yes | yes | 2009 ≥25 and 2025 >23 two stages match 04-cutoffs.csv rows 1–3. WHO ≥25 / ≥30, 2026. Doctor. |
| C02 | yes | yes | ICMR–NIN 2024 p. 81 >27.5 matches 05 H8. Doctor. |
| C03 | yes | yes | Grade I 23–24.9 vs stage >23, Fig. 4 §7.5, matches 04. Doctor. |
| C04 | yes | yes | ICMR 2018 ≥23, ICMR 2022 ≥27.5 or ≥23 plus factors, NHM 2025 >25. All match 02-risk-diabetes and 04. Doctor. |
| C05 | yes | yes | Indian ≥80/≥90 vs ICMR >80/>90; WHO 94/102, 80/88; IDF >90/>80. Match 04. India over WHO, then doctor on equality. |
| C06 | yes | yes | CBAC 80–90 / 90–100 = 1; IDRS 80–89 / 90–99 = 10, ≥90 / ≥100 = 20. Match 03-tools. |
| C07 | yes | yes | Form A vs Form B activity points, pages 39 and 57, match 03-tools. Doctor. |
| C08 | yes | yes | Kar et al. Methods vs Table I boundaries match 03-tools. Doctor. |
| C09 | yes | yes | IDRS ≥60 sens 72.5% spec 60.1%; INDIAB-15 <30 / 30–50 / ≥60. Match 03-tools. Doctor. |
| C10 | yes | yes | ≥20 text vs >20 figure, Diabetologia 2006. Matches 03-tools E. |
| C11 | yes | yes | ICMR >30, ICMR 2022 BMI rule, CBAC from 30, IDRS from ~20. Match 02 and 03. |
| C12 | yes | yes | Four family history wordings match 02-risk-diabetes and 03-tools. |
| C13 | yes | yes | WHO 110–125 / ADA 100–125 / ≥126, ICMR 2018 p. 19; NIDDK 2022. Match 04. |
| C14 | yes | yes | ICMR ≥126 vs NHM >126. Match 04. |
| C15 | yes | yes | ICMR 5.7–6.4 / ≥6.5 vs NHM <6, 5.7–6.4, >6.5. Match 04. |
| C16 | yes | yes | MoHFW 2016 prose vs grade; NHM 2025 ≥140/≥90; WHO 2025. Match 04. |
| C17 | yes | yes | ICMR 2018 ≥130/80 vs ICMR 2022 ≥140/90. Match 02-risk-diabetes. |
| C18 | yes | yes | India >60 vs WHO >65. Match 02-risk-bp. India first. |
| C19 | yes | yes | "all adults over the age of 18", MoHFW 2016 p. 8. Matches 03-tools. |
| C20 | yes | yes | NIN ≤5 g p. 91 vs MoHFW <5 g p. 129, heat note. Match 05 H1, H2, P11. |
| C21 | yes | yes | NIN pp. 87, 88, 89 and MoHFW 150 min p. 121. Match 05 H3–H5, H7. |
| C22 | yes | yes | MoHFW 10-minute bouts vs Mayo 2026. Match 05 H5, H6, C4. India first. |
| C23 | yes | yes | Rishi Valley 2,333, ages 40–74, 5 years, >50% under. WHO 19 cohorts. Match 03-tools J, H, I. |
| C24 | yes | yes | Chart 40–74 vs model 40–80. Match 03-tools and 02-risk-cvd. |
| C25 | yes | yes | 30–35 and ≥35 both hold 35. Match 03-tools H. |
| C26 | yes | yes | Tripura 8.6% vs 9.4%. Match 06-region. |
| C27 | yes | yes | NFHS 9.1 / 14.2 and 12.2 / 14.8; INDIAB 5.4, 38.3 / 30. Match 06-region. |
| C28 | yes | yes | CDSCO 21 July 2026 §§4.9–4.11 vs law firm summary. Match 08-legal. Counsel. |
| C29 | yes | yes | Table 2 B / C / D. Match 08-legal. Counsel. |
| C30 | yes | yes | DPDP §44(2), 13 May 2027. Match 08-legal. Counsel. |
| C31 | yes | yes | CSI LDL <100 / <100 / <70 / <55; MedlinePlus <100, <200. Closed, out of v1 (01-conditions.csv EXCLUDE). |
| R01 | yes | yes | NHM >180 / >110 §1.6.5 (U1) vs AHA and WHO 180/120 (U4, E5). India first. Rests on unopened rows (R18). |
| R02 | yes | yes | ≥180 / ≥110 grade vs > referral (U2). Doctor. |
| R03 | yes | yes | Usually >120 p. 13 vs >110 p. 25 (U2, U3). Doctor. |
| R04 | yes | yes | Refer now vs AHA recheck after 1 minute (U1, U4). India first. |
| R05 | yes | yes | E4 "lower elevations of BP" vs AHA >180/120 (E6) and WHO (E5). See note 2. |
| R06 | yes | yes | ICMR DKA signs, no number (E7); CDC stays ≥300, 2024 (E8). Doctor sets "persistent". |
| R07 | yes | yes | ICMR ≥200 with symptoms (U7) vs CDC ≥250 ketones (U5). Doctor. |
| R08 | yes | yes | CDC <70 and <55, 2024 (U6, E10) vs NIDDK function, 2021 (E9). No Indian source. Doctor. |
| R09 | yes | yes | NICE UK 2025 only (H4). Indian rule NOT FOUND. Doctor. |
| R10 | yes | yes | AHA 2024 (H5). No time window. Doctor. |
| R11 | yes | yes | Matches 07-check-2.md note. Doctor. |
| R12 | yes | yes | NIDDK 2025 CKD nutrition (H1). Doctor. |
| R13 | yes | yes | NIDDK 2021, sulfonylureas, meglitinides (H3). Doctor. |
| R14 | yes | yes | Brief has no number (X2); NHM over 18 (C19). User and doctor. See note 3. |
| R15 | yes | yes | HHS not named. Matches 07-check-2.md. Doctor. |
| R16 | yes | yes | U6a waiting steps. Matches 07-check-2.md. Doctor. |
| R17 | yes | yes | Sleep lows and unawareness. Matches 07-check-2.md. Doctor. |
| R18 | yes | yes | 11 rows E3, E4, E6, E7, U1–U4, U7, H4, H5 match 07-check-2.md. See note 1. |

Count: 49 rows. 49 match their source rows. 49 have a decision or a named decider. 0 numbers found wrong. 0 rows without a source.

## Gaps

Safety gaps: none.

Wrong or unsourced numbers or medical rules: none.

Missing conflicts, checked against every source file:

| conflict area | row | state |
|---|---|---|
| Obesity 2009 ≥25 vs 2025 >23 two stages | C01, C03 | present |
| Third Indian obesity cutoff >27.5 | C02 | present |
| BMI trigger for diabetes screening | C04 | present |
| Waist, equality and WHO | C05, C06 | present |
| Fasting glucose, HbA1c | C13–C15 | present |
| BP 140/90 equality | C16 | present |
| Step 7 BP numbers >180 / >110 / 120, equality, recheck, minimum | R01–R05 | present |
| Step 7 sugar numbers 300, 200, 250, 70, 55 | R06–R08 | present |
| Step 7 holds without Indian source | R09, R10, R12, R13 | present |
| CBAC, IDRS, WHO chart versions and edges | C06–C12, C23–C25 | present |
| Salt, activity, short bouts | C20–C22 | present |
| Region and legal | C26–C30 | present |

No conflict that affects safety or a v1 cutoff is missing. Small ones not in the table are listed in Notes 4 and 5 (note only).

## Notes

1. R18: 07-check-2b.md does not exist in the research folder yet. status.md still says that link check is running. So R01–R07, R09 and R10 rest on 11 Step 7 rows no second checker has opened. This check could not open them either: the NHM 2016 PDF returned "Unsupported content type". Those rows must be confirmed before Gate 3 closes them.
2. R05: 07-red-flags.csv E4 says the NHM "lower elevations of BP" caution specifically covers children and pregnant women. R05 drops that limit. Its choice ("no minimum BP" when emergency symptoms are present) is still safe. E1, E2 and E5 back it for adults. Add the limit to R05's reason.
3. Adult age: ICMR–NIN 2024 p. 87 (05 H3) defines adults for activity as ">19–60 years". R14 and C19 cite only the brief and NHM "over 18". The NIN range is not named as a third view, and no row covers an activity target for people over 60. This is not a safety gap because Step 7 holds and the doctor rule still apply.
4. 06-region.md NFHS-5 reports obesity at BMI ≥30 (WHO cutoff), not an Indian cutoff. C27 does not say so. If NFHS obesity is ever shown as background, it should say it uses ≥30 (C01).
5. C31 names CSI 2024 and MedlinePlus only. 04-cutoffs.csv also has Gupta et al. 2017 survey cutoffs (total ≥200, LDL ≥130 and ≥100). Cholesterol is out of v1, so this is a note only.
6. R01 says refer at >180 or >110. R02 proposes also referring at exactly 180 or 110. The two rows read as one rule only together. Gate 3 should read them side by side.
7. Tie-break: every row with an Indian source against a WHO or US source puts India first (C05, C18, C22, R01, R04, R05). Every row where Indian sources differ goes to the doctor. C28–C30 go to Indian counsel, and C31 is closed by the user at Gate 2. Where no Indian source exists (R06, R08, R09, R12, R13), the doctor decides.
8. 09-step7-added.md matches 09-conflicts.csv: 18 R rows, 49 rows in total, S7 placeholder gone.
9. Everything in 09-conflicts.csv is still pending Gate 3, counsel or the link check. Nothing here is medically reviewed.

Not checked: source links were not re-opened (only one spot fetch, which failed). I checked numbers against the source files, not against the live pages.
