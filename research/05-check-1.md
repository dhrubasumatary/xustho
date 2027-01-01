# Step 5 independent check 1 — FAIL

I checked [the submitted CSV](05-dos-donts.csv) against [Step 5](runbook.md), the [brief](00-brief.md) and [condition map](01-conditions.csv). I opened all seven distinct sources, including three Indian PDFs over HTTPS with pypdf, three Mayo Clinic articles and one CDC article. All 50 excerpts in 37 rows matched their cited locations after whitespace normalization. Publisher and year matched for all seven sources. One row needs a change to its supporting evidence.

## Required correction

**P6, vegetarian and non-vegetarian choices.** The first excerpt stops before “and low-fat milk for elders.” The second is a footnote to a sample menu for normally nourished sedentary men. These excerpts do not establish the broad adult scope as presented. The [ICMR–National Institute of Nutrition guidelines, revised 2024](https://nin.res.in/dietaryguidelines/pdfjs/locale/DGI_2024.pdf) already give a general instruction on PDF page 29, “Use a combination of whole grains of cereals, pulses and millets.” Cite that for pulses. Identify the fish and egg choices as examples from Figure 9.1 on PDF page 80, preserving the food preference and availability qualification, or provide a general adult citation. No change to the other rows is needed for this check.

## Coverage and limits

- All four selected scopes have both diet and activity do’s and don’ts. The 17 suggestions comprise five for diabetes risk and four each for blood pressure, heart prevention and weight management.
- The 12 review rows cover age, sex, weight, waist, conditions, medicines, vegetarian preference, local foods, current activity, joint and cardiac limits, work hours and sleep timing. P8 is a scheduling prompt based on diabetes shift-work guidance. P9 and P12 concern clinician review for existing diabetes.
- All eight diet suggestions use Indian sources. No Western diet adaptation was identified. US evidence concerns activity and planning.
- Eight rows are held for review. Preserve H3’s explicit source age range of over 19 through 60 when comparing exercise targets. Keep the salt boundaries, exercise alternatives and BMI definitions unresolved for Gate 3. This review does not clear any plan for use.
