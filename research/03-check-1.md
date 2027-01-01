# Step 3 · Independent check 1 · FAIL

Checked [03-tools.md](03-tools.md) against the [runbook](runbook.md), [brief](00-brief.md) and [condition map](01-conditions.csv). All four approved conditions are covered. Five corrections are needed.

## Link count

Opened all 19 linked targets, two local and 17 external. Fourteen external targets returned usable content directly or through the web reader. The two PubMed pages returned browser checks and ScienceDirect denied access. Verified those three articles through matching Europe PMC records. Add these working alternatives alongside the original links.

| Source in 03-tools.md | Verified alternative |
|---|---|
| G, Singh et al., Bioinformation, 2025 | [PMID 40978643, abstract](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:40978643&resultType=core&format=json) |
| I, WHO CVD Risk Chart Working Group, Lancet Global Health, 2019 | [PMC7025029, full text, matching publisher identifier S2214-109X(19)30318-3](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC7025029/fullTextXML) |
| Misra et al., International Journal of Obesity, 2006 | [PMID 16189502, abstract](https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:16189502&resultType=core&format=json) |

## Corrections for the worker

1. **CBAC study C has conflicting waist rules within the paper.** [Kar et al., Indian Journal of Medical Research, 2026, Table I, p. 4](https://ijmr.org.in/content/175/2026/0/1/pdf/IJMR_78_2026.pdf#page=4) lists “90 cm or less (Male)” and “80 cm or less (Female)” for zero and “>100 cm (Male)” and “>90 cm (F)” for two. The [Methods, p. 3](https://ijmr.org.in/content/175/2026/0/1/pdf/IJMR_78_2026.pdf#page=3) assign one and two respectively at those exact lower and upper boundaries. Report both. The actual coding used for performance estimates remains unresolved. Keep the hold on transferring validation to either printed form.
2. **Correct the year for B.** The [National Centre for Disease Control, MoHFW training module, cover, PDF p. 1](https://cdnbbsr.s3waas.gov.in/s3feecee9f1643651799ede2740927317a/uploads/2025/04/202504201637080627.pdf#page=1) explicitly prints “2017”. Replace the missing-year statement.
3. **Repair two exact quotations.** The [Kar abstract, 2026, p. 1](https://ijmr.org.in/content/175/2026/0/1/pdf/IJMR_78_2026.pdf#page=1) uses “yrs” in the age phrase. [Rishi Valley, Oxford University Press, 2024 issue, results before Table 2](https://academic.oup.com/eurjpc/article/31/6/723/7501581) uses “both the laboratory-based and non–laboratory-based WHO-RS tools”. The draft drops “based” from the first term. Shorten the extracts if needed.
4. **Separate IDRS respondents from the development group.** [Mohan et al., JAPI, 2005, p. 760, Results](https://www.researchgate.net/publication/7434301_A_simplified_Indian_Diabetes_Risk_Score_for_screening_for_undiagnosed_diabetic_subjects) reports “143 subjects with known diabetes” were excluded from development. Distinguish this exclusion from the 2,350 respondents. Keep the same-data validation warning. Do not infer a separate validation denominator.
5. **Complete the original wording handoff.** The scoring summaries leave several CBAC and original IDRS prompts available only through broad source links. Give each prompt a precise source reference by form, page and question number, including CBAC A item 6 on PDF p. 40 and IDRS D questions 1 and 4 on printed p. 760. Use original-source pointers for wording beyond quotation limits. Keep the missing F interview script explicit and exclude that variant from question deployment pending verification. Mark which claims are paraphrases and link individual scoring rows to their exact original table rows or numbered lines.

## Findings that can stand

The A and B totals, priority threshold and reversed activity points match the originals. D's points and threshold performance match Tables 1 and 2. E's sampling-frame discrepancy is real. F's four activity levels and article licence are correctly distinguished from D. G reports a distribution. H's country, age limits, lookup bands and BMI overlap match the chart. I supports model inputs, endpoint and cohort counts. J is a five-year Indian evaluation. The ten-year Indian validation gap is flagged. K supports the commercial permission warning. The BP guideline, device comparison, waist study and obesity consensus support measurement review within the limits stated. No blanket software permission or clinical clearance is established by this check.
