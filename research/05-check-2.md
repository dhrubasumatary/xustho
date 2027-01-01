# Step 5 independent check 2 — PASS

All 37 rows of [the revised CSV](05-dos-donts.csv) passed the [Step 5 test](runbook.md). All 51 excerpts matched their cited pages or sections after whitespace normalization. I found no outstanding material gaps.

I opened all seven cited sources and checked the publisher, date and surrounding text. I used pypdf on the original Indian PDFs and read the four web articles directly. Row IDs below refer to the CSV, which preserves the exact excerpts and locators.

| Source | Rows verified |
|---|---|
| [ICMR–NIN, revised 2024](https://nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf) | D1–D2, D4–D5, C1–C2, O1–O4, P1–P4, P6–P7, H1, H3–H4, H7–H8 |
| [ICMR, 2018](https://www.icmr.gov.in/icmrobject/custom_data/pdf/resource-guidelines/ICMR_GuidelinesType2diabetes2018_0.pdf) | D3 |
| [Ministry of Health & Family Welfare, March 2016](https://nhm.gov.in/images/pdf/guidelines/nrhm-guidelines/stg/Hypertension_Background_Document.pdf) | B1–B4, P10–P11, H2, H5 |
| [Mayo Clinic, January 21, 2026](https://www.mayoclinic.org/diseases-conditions/heart-disease/in-depth/heart-disease-prevention/art-20046502) | C3–C4, H6 |
| [Mayo Clinic, April 3, 2026](https://www.mayoclinic.org/diseases-conditions/arthritis/in-depth/arthritis/art-20047971) | P5 |
| [CDC, May 2024](https://www.cdc.gov/diabetes/articles/diabetes-shift-work.html) | P8–P9 |
| [Mayo Clinic, January 22, 2026](https://www.mayoclinic.org/diseases-conditions/diabetes/diagnosis-treatment/drc-20371451) | P12 |

**P6 resolves the first review finding.** The general grain and pulse guidance matches page 29. The optional fish and egg examples retain Figure 9.1’s population of normally nourished sedentary men on page 80, with acceptability and availability preserved.

The 17 suggestions cover diet and activity do’s and don’ts across all four [approved risk areas](01-conditions.csv). All eight diet suggestions use Indian sources. No Western diet adaptation was present. The 12 review rows cover age, sex, weight, waist, conditions, medicines, dietary preferences, local availability, current activity, joint and heart limits, work hours and sleep timing. P8 applies a diabetes shift-work scheduling prompt across conditions. P9 and P12 remain clinician review inputs. The [Hopkins starting article](https://www.hopkinsmedicine.org/health/conditions-and-diseases/diabetes/managing-diabetes-six-healthy-steps-with-the-most-benefit) was inaccessible in my check and supplies no evidence to P12.

Keep all eight HOLD rows for Gate 3, including both salt limits, the exercise alternatives and the Asian BMI definition. Retain H3’s source age range of over 19 through 60 when comparing targets. This check covers research for [nonpregnant adults](00-brief.md) only. Step 7 and clinician review still apply before drafting plans.
